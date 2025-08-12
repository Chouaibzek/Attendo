<template>
  <div>
    <!-- Fil d'Ariane -->
    <NavBreadcrumb />

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Liste des locaux pour {{ eventName }} - {{ ueName }}
    </h1>

    <!-- Chargement -->
    <LoadingMessage v-if="loading" message="Chargement des locaux..." />

    <!-- Liste des locaux -->
    <div v-else class="flex flex-wrap gap-4 mb-6">
      <div
        v-for="room in examinationRooms"
        :key="room.id"
        class="border border-gray-300 rounded-lg shadow-sm w-44 h-32 flex flex-col overflow-hidden"
      >
        <div class="flex justify-between items-center p-3">
          <div class="text-xl font-medium">{{ room.name || 'Local' }}</div>
          <div class="rounded-full bg-blue-100 text-blue-800 text-xs px-2 py-1">
            {{ room.occupancy || 0 }}/{{ room.capacity || 0 }}
          </div>
        </div>
        <div class="border-t border-gray-200 p-3 mt-auto">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-gray-500 text-sm mr-2">Surveillant</span>
              <span class="font-medium">{{ room.supervisor || 'Non assigné' }}</span>
            </div>
            <!-- Lien vers la page du surveillant -->
            <router-link
              :to="`/sessions/${sessionId}/ue/${ueId}/event/${eventId}/room/${room.id}`"
              class="text-blue-500 hover:text-blue-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </router-link>
          </div>
        </div>
      </div>

      <EmptyState v-if="examinationRooms.length === 0" message="Aucun local assigné à cette épreuve" />
    </div>

    <!-- Formulaire d'ajout de salle -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Ajouter une salle</h2>

      <div class="flex items-center gap-2">
        <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
          Local
        </div>

        <Select
          v-model="selectedRoom"
          :options="roomOptions"
          placeholder="Choisir une salle"
          :disabled="isAdding"
          class="w-64"
        />

        <Button
          @click="handleAddRoom"
          :disabled="!selectedRoom || isAdding"
          :loading="isAdding"
          text="Ajouter"
          variant="add"
          class="rounded-r-md"
        />
      </div>
    </div>

    <!-- Notification -->
    <Notification
      v-if="currentNotification"
      :message="currentNotification.message"
      :type="currentNotification.type"
      @close="currentNotification = null"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import RoomCard from '@/components/RoomCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import Notification from '@/components/Notification.vue'
import Select from '@/components/Select.vue'
import Button from '@/components/Button.vue'
import { getRoomsByEpreuve, getAvailableRooms, addRoomToEpreuve } from '@/service/roomService'
import { supabase } from '@/supabase'

const route = useRoute()
const router = useRouter()

// État local
const loading = ref(false)
const examinationRooms = ref([])
const eventName = ref('')
const ueName = ref('')
const currentNotification = ref(null)
const selectedRoom = ref(null)
const availableRooms = ref([])
const isAdding = ref(false)
const roomOptions = ref([])

// Computed pour les paramètres de route
const sessionId = computed(() => route.params.sessionId)
const ueId = computed(() => route.params.ueId)
const eventId = computed(() => route.params.eventId)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

// Charger les données
async function loadData() {
  loading.value = true
  try {
    // Charger les informations de l'événement
    const { data: eventData, error: eventError } = await supabase
      .from('event')
      .select('label')
      .eq('id', eventId.value)
      .single()

    if (eventError) throw eventError
    eventName.value = eventData.label

    // Définir le nom de l'UE
    ueName.value = ueId.value

    // Charger les salles d'examen via le service
    examinationRooms.value = await getRoomsByEpreuve(eventId.value)

    // Charger les salles disponibles
    await loadAvailableRooms()

  } catch (error) {
    console.error("Erreur de chargement:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Charger les salles disponibles
async function loadAvailableRooms() {
  try {
    const rooms = await getAvailableRooms(eventId.value, examinationRooms.value)
    availableRooms.value = rooms

    // Mettre à jour les options pour le select
    roomOptions.value = rooms.map(room => ({
      label: room.label,
      value: room.label
    }))
  } catch (error) {
    console.error("Erreur lors du chargement des salles disponibles:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Ajouter une salle à l'épreuve
async function handleAddRoom() {
  if (!selectedRoom.value) {
    showNotification('Veuillez sélectionner une salle', 'error')
    return
  }

  isAdding.value = true
  try {
    await addRoomToEpreuve(eventId.value, selectedRoom.value)

    // Recharger les données
    await loadData()

    selectedRoom.value = null
    showNotification('Salle ajoutée avec succès!')

  } catch (error) {
    console.error("Erreur ajout salle:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Initialisation
onMounted(() => {
  loadData()
})
</script>
