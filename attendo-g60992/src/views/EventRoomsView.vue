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
          variant="primary"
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

    // Charger les salles d'examen
    const { data: roomsData, error: roomsError } = await supabase
      .from('examination_room')
      .select(`
        id,
        room,
        supervisor,
        room_info:room (
          label,
          capacity
        ),
        supervisor_info:teacher (
          acro,
          names
        )
      `)
      .eq('event', eventId.value)
      .order('room')

    if (roomsError) {
      console.error("Erreur requête examination_room:", roomsError)
      throw roomsError
    }

    // Transformer les données pour l'affichage
    examinationRooms.value = roomsData?.map(room => ({
      id: room.id,
      name: room.room || 'Local non défini',
      capacity: room.room_info?.capacity || 0,
      occupancy: 0,
      supervisor: room.supervisor_info?.names || room.supervisor || 'Non assigné',
      room: room.room // Garder pour compatibilité
    }))

    // Charger l'occupation des salles
    for (const room of examinationRooms.value) {
      const { count, error: countError } = await supabase
        .from('examination')
        .select('id', { count: 'exact' })
        .eq('examination_room', room.id)

      if (countError) {
        console.warn(`Erreur lors du comptage des examens dans la salle ${room.room}:`, countError)
      }

      room.occupancy = count || 0
    }

    // Charger les salles disponibles avec filtrage intelligent
    await loadAvailableRooms()

  } catch (error) {
    showNotification(`Erreur de chargement: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Fonction pour ajouter une salle
async function handleAddRoom() {
  if (!selectedRoom.value) {
    showNotification("Veuillez sélectionner un local", 'error')
    return
  }

  isAdding.value = true
  try {
    // 1. Récupérer les détails de la salle sélectionnée
    const selectedRoomDetails = availableRooms.value.find(room => room.label === selectedRoom.value)

    if (!selectedRoomDetails) {
      console.error("Détails de la salle introuvables:", selectedRoom.value)
      showNotification("Erreur: détails de la salle introuvables", 'error')
      return
    }

    console.log("Ajout du local:", selectedRoomDetails)

    // 2. Créer une nouvelle entrée dans examination_room
    const { data, error } = await supabase
      .from('examination_room')
      .insert([{
        event: eventId.value,
        room: selectedRoom.value,
        supervisor: null // Sera configuré dans un écran ultérieur
      }])
      .select()

    if (error) {
      console.error("Erreur lors de l'ajout du local:", error)
      throw error
    }

    console.log("Local ajouté avec succès:", data)

    // 3. Réinitialiser la sélection
    selectedRoom.value = ''

    // 4. Recharger les données
    await loadData()

    showNotification("Local ajouté avec succès")
  } catch (error) {
    console.error("Erreur lors de l'ajout du local:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Fonction pour charger les salles disponibles
async function loadAvailableRooms() {
  try {
    // 1. Récupérer toutes les salles
    const { data: allRooms, error: roomsError } = await supabase
      .from('room')
      .select('*')
      .order('label')

    if (roomsError) {
      throw roomsError
    }

    // 2. Récupérer les locaux déjà utilisés dans cette épreuve
    const usedRoomLabelsInThisEvent = examinationRooms.value.map(room => room.room || room.name)

    // 3. Filtrer pour ne garder que les locaux non utilisés
    availableRooms.value = allRooms.filter(room => !usedRoomLabelsInThisEvent.includes(room.label))

    // 4. Mettre à jour les options pour le select
    roomOptions.value = availableRooms.value.map(room => ({ label: room.label, value: room.label }))
  } catch (error) {
    console.error("Erreur lors du chargement des salles disponibles:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  loadData()
})
</script>
