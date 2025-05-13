<template>
  <div>
    <!-- Fil d'Ariane personnalisé -->
    <div class="text-sm text-blue-400 mb-4">
      <router-link to="/" class="hover:underline">Accueil</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link to="/sessions" class="hover:underline">sessions</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link :to="`/sessions/${sessionId}`" class="hover:underline">session</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link :to="`/sessions/${sessionId}/ue/${ueId}`" class="hover:underline">ue</router-link>
      <span class="mx-2 text-blue-300">></span>
      <span class="text-gray-500">épreuve</span>
    </div>

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Liste des locaux pour {{ eventName }} - {{ ueName }}
    </h1>

    <!-- Liste des locaux -->
<div class="flex flex-wrap gap-4 mb-6">
  <div
    v-for="room in examinationRooms"
    :key="room.id"
    class="border border-gray-300 rounded-lg shadow-sm w-44 h-32 flex flex-col overflow-hidden"
  >
    <div class="flex justify-between items-center p-3">
      <div class="text-xl font-medium">{{ room.room || 'Local' }}</div>
      <div class="rounded-full bg-blue-100 text-blue-800 text-xs px-2 py-1">
        {{ room.occupancy || 0 }}/{{ typeof room.capacity === 'number' ? room.capacity : (room.capacity?.capacity || 0) }}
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

  <!-- Message si aucun local n'est attribué -->
  <div v-if="examinationRooms.length === 0" class="w-full text-center py-6 text-gray-500 italic">
    Aucun local n'est attribué à cette épreuve
  </div>
</div>

    <!-- Ajout d'un local -->
    <div class="mb-6">
      <h2 class="text-xl text-gray-700 mb-4 font-normal">Ajouter un local</h2>

      <div class="flex items-center gap-2">
        <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
          Local
        </div>

        <select
          v-model="selectedRoom"
          class="border border-gray-300 px-4 py-2 w-64 focus:outline-none"
        >
          <option value="" disabled>Choisissez un local</option>
          <option v-for="room in availableRooms" :key="room.label" :value="room.label">
            {{ room.label }} (capacité: {{ room.capacity }})
          </option>
        </select>

        <button
          @click="addRoom"
          class="bg-white border border-gray-300 rounded-r-md px-5 py-2 text-gray-700 hover:bg-gray-50"
          :disabled="!selectedRoom"
        >
          Ajouter
        </button>
      </div>
    </div>

    <!-- Message de notification -->
    <div v-if="notification"
         :class="[
           'fixed bottom-4 right-4 px-4 py-2 rounded shadow-lg transition-opacity duration-300',
           notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
         ]">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/supabase'

const route = useRoute()
const router = useRouter()

// Paramètres de route
const sessionId = computed(() => route.params.sessionId)
const ueId = computed(() => route.params.ueId)
const eventId = computed(() => route.params.eventId)

// État
const ueName = ref('')
const eventName = ref('')
const examinationRooms = ref([])
const availableRooms = ref([])
const selectedRoom = ref('')
const loading = ref(true)
const notification = ref(null)

// Afficher une notification
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// Charger les détails de l'épreuve et ses locaux
async function loadEventDetails() {
  loading.value = true
  try {
    // 1. Vérifier que tous les paramètres requis sont présents
    if (!sessionId.value || !ueId.value || !eventId.value) {
      console.error("Paramètres manquants", { sessionId: sessionId.value, ueId: ueId.value, eventId: eventId.value })
      showNotification("Erreur: paramètres d'URL incomplets", 'error')
      router.push('/sessions')
      return
    }

    // 2. Charger les détails de l'UE pour l'affichage
    ueName.value = ueId.value

    // 3. Charger les détails de l'événement (épreuve)
    const { data: eventData, error: eventError } = await supabase
      .from('event')
      .select('*')
      .eq('id', eventId.value)
      .single()

    if (eventError) {
      console.error("Erreur lors du chargement des détails de l'épreuve:", eventError)
      showNotification(`Erreur: ${eventError.message}`, 'error')
      return
    }

    eventName.value = eventData.label

    // 4. Charger les salles d'examen pour cette épreuve
    await loadExaminationRooms()

    // 5. Charger les salles disponibles (qui ne sont pas déjà attribuées à cette épreuve)
    await loadAvailableRooms()
  } catch (error) {
    console.error("Erreur lors du chargement des détails:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Charger les salles d'examen pour cette épreuve
async function loadExaminationRooms() {
  try {
    // Requête pour récupérer les salles d'examen
    const { data, error } = await supabase
      .from('examination_room')
      .select(`
        id,
        room,
        supervisor
      `)
      .eq('event', eventId.value)

    if (error) {
      console.error("Erreur lors du chargement des salles d'examen:", error)
      throw error
    }

    // Pour chaque salle, récupérer sa capacité
    const processedRooms = []

    for (const examRoom of data) {
      // Récupérer les détails de la salle
      const { data: roomData, error: roomError } = await supabase
        .from('room')
        .select('capacity')
        .eq('label', examRoom.room)
        .single()

      if (roomError) {
        console.warn(`Erreur lors de la récupération des détails du local ${examRoom.room}:`, roomError)
      }

      // Récupérer le nombre d'examens dans cette salle
      const { count, error: countError } = await supabase
        .from('examination')
        .select('id', { count: 'exact' })
        .eq('examination_room', examRoom.id)

      if (countError) {
        console.warn(`Erreur lors du comptage des examens dans la salle ${examRoom.room}:`, countError)
      }

      // Ajouter la salle avec ses informations complètes
      processedRooms.push({
        id: examRoom.id,
        room: examRoom.room,
        supervisor: examRoom.supervisor,
        capacity: roomData?.capacity || 0,
        occupancy: count || 0
      })
    }

    examinationRooms.value = processedRooms
    console.log("Salles d'examen chargées:", examinationRooms.value)
  } catch (error) {
    console.error("Erreur lors du chargement des salles d'examen:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Charger les salles disponibles (non encore attribuées à cette épreuve)
async function loadAvailableRooms() {
  try {
    // 1. Récupérer toutes les salles
    const { data: allRooms, error: roomsError } = await supabase
      .from('room')
      .select('*')
      .order('label')

    if (roomsError) {
      throw roomsError;
    }

    // 2. Récupérer les locaux déjà utilisés dans cette épreuve
    const usedRoomLabelsInThisEvent = examinationRooms.value.map(room => room.room)

    // 3. Récupérer les locaux déjà utilisés par d'autres épreuves dans la même session
    // D'abord, récupérer l'ID de la session_compo pour cette épreuve
    const { data: eventData, error: eventError } = await supabase
      .from('event')
      .select('session_compo')
      .eq('id', eventId.value)
      .single()

    if (eventError) {
      throw eventError;
    }

    // Ensuite, récupérer toutes les épreuves de la même session (même UE)
    const { data: sessionCompoData, error: compoError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId.value)

    if (compoError) {
      throw compoError;
    }

    const sessionCompoIds = sessionCompoData.map(item => item.id)

    // Récupérer toutes les épreuves de cette session (tous les UEs)
    const { data: events, error: eventsError } = await supabase
      .from('event')
      .select('id')
      .in('session_compo', sessionCompoIds)
      .neq('id', eventId.value) // Exclure l'épreuve actuelle

    if (eventsError) {
      throw eventsError;
    }

    const otherEventIds = events.map(event => event.id)

    // Récupérer les locaux utilisés par ces autres épreuves
    const { data: otherRooms, error: otherRoomsError } = await supabase
      .from('examination_room')
      .select('room')
      .in('event', otherEventIds)

    if (otherRoomsError) {
      throw otherRoomsError;
    }

    const usedRoomLabelsInOtherEvents = otherRooms.map(room => room.room)

    // Combiner les deux listes de locaux utilisés
    const allUsedRoomLabels = [...new Set([...usedRoomLabelsInThisEvent, ...usedRoomLabelsInOtherEvents])]

    // 4. Filtrer pour ne garder que les locaux non utilisés
    availableRooms.value = allRooms.filter(room => !allUsedRoomLabels.includes(room.label))
    console.log("Salles disponibles:", availableRooms.value)
  } catch (error) {
    console.error("Erreur lors du chargement des salles disponibles:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}
// Ajouter une salle à l'épreuve
async function addRoom() {
  if (!selectedRoom.value) {
    showNotification("Veuillez sélectionner un local", 'error')
    return
  }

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

    // 3. Mettre à jour l'interface
    examinationRooms.value.push({
      id: data[0].id,
      room: selectedRoom.value,
      supervisor: null,
      capacity: selectedRoomDetails.capacity,
      occupancy: 0
    })

    // 4. Retirer la salle des disponibles
    availableRooms.value = availableRooms.value.filter(room => room.label !== selectedRoom.value)

    // 5. Réinitialiser la sélection
    selectedRoom.value = ''

    showNotification("Local ajouté avec succès")
  } catch (error) {
    console.error("Erreur lors de l'ajout du local:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  console.log("EventRoomsView monté. Paramètres de route:", route.params)

  // Vérifier que les paramètres essentiels sont présents
  if (!eventId.value) {
    console.error("Paramètre eventId manquant")
    showNotification("Erreur: paramètre d'épreuve manquant", 'error')
    router.push(`/sessions/${sessionId.value}/ue/${ueId.value}`)
    return
  }

  loadEventDetails()
})
</script>
