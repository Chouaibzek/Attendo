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
      <router-link :to="`/sessions/${sessionId}/ue/${ueId}/event/${eventId}`" class="hover:underline">épreuve</router-link>
      <span class="mx-2 text-blue-300">></span>
      <span class="text-gray-500">local</span>
    </div>

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Prise de présence du local {{ roomLabel }} par {{ currentSupervisor || 'surveillant non défini' }}
    </h1>

    <!-- Sélection du surveillant -->
    <div class="mb-6 flex items-center">
      <div class="bg-gray-100 px-4 py-2 border border-gray-300 rounded-l">
        Surveillant
      </div>

      <div class="flex-1 relative">
        <div
          @click="toggleSupervisorList"
          class="border border-gray-300 border-l-0 px-4 py-2 bg-white flex items-center justify-between cursor-pointer"
        >
          <span>{{ currentSupervisor || 'Choisir/modifier le surveillant' }}</span>
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </div>

        <div v-if="showSupervisorList" class="absolute z-10 w-full bg-white border border-gray-300 mt-1 max-h-60 overflow-y-auto">
          <div
            v-for="teacher in teachers"
            :key="teacher.acro"
            @click="selectSupervisor(teacher.acro)"
            class="px-4 py-2 hover:bg-gray-100 cursor-pointer"
          >
            {{ teacher.acro }} - {{ teacher.names }}
          </div>
        </div>
      </div>

      <button
        @click="assignSupervisor"
        class="px-4 py-2 bg-white border border-gray-300 border-l-0 rounded-r hover:bg-gray-50"
      >
        Définir le surveillant
      </button>
    </div>

    <!-- Tableau des étudiants (à implémenter plus tard) -->
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white border border-gray-200">
        <thead class="bg-gray-800 text-white">
          <tr>
            <th class="py-3 px-6 text-left">MATRICULE</th>
            <th class="py-3 px-6 text-left">GROUP</th>
            <th class="py-3 px-6 text-left">NOM</th>
            <th class="py-3 px-6 text-left">PRÉNOM</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr v-if="loading">
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">
              Chargement des étudiants...
            </td>
          </tr>
          <tr v-else-if="students.length === 0">
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">
              Aucun étudiant assigné à ce local
            </td>
          </tr>
          <!-- Affichage des étudiants sera implémenté plus tard -->
        </tbody>
      </table>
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
const roomId = computed(() => route.params.roomId)

// État
const roomLabel = ref('')
const examinationRoomId = ref(null)
const currentSupervisor = ref('')
const teachers = ref([])
const students = ref([])
const loading = ref(true)
const notification = ref(null)
const showSupervisorList = ref(false)

// Afficher une notification
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// Toggle l'affichage de la liste des surveillants
function toggleSupervisorList() {
  showSupervisorList.value = !showSupervisorList.value
}

// Sélectionner un surveillant
function selectSupervisor(acro) {
  currentSupervisor.value = acro
  showSupervisorList.value = false
}

// Charger les détails du local et de l'examen
async function loadRoomDetails() {
  loading.value = true
  try {
    // 1. Récupérer les détails de la salle d'examen
    const { data: examRoom, error: examRoomError } = await supabase
      .from('examination_room')
      .select('*')
      .eq('id', roomId.value)
      .single()

    if (examRoomError) {
      console.error("Erreur lors du chargement des détails de la salle d'examen:", examRoomError)
      showNotification(`Erreur: ${examRoomError.message}`, 'error')
      return
    }

    examinationRoomId.value = examRoom.id
    roomLabel.value = examRoom.room
    currentSupervisor.value = examRoom.supervisor

    // 2. Charger la liste des enseignants (surveillants potentiels)
    await loadTeachers()

    // Pour l'instant, nous ne chargeons pas les étudiants
    loading.value = false
  } catch (error) {
    console.error("Erreur lors du chargement des détails:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
    loading.value = false
  }
}

// Charger la liste des enseignants
async function loadTeachers() {
  try {
    const { data, error } = await supabase
      .from('teacher')
      .select('*')
      .order('acro')

    if (error) {
      console.error("Erreur lors du chargement des enseignants:", error)
      throw error
    }

    teachers.value = data || []
  } catch (error) {
    console.error("Erreur lors du chargement des enseignants:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Assigner un surveillant à la salle d'examen
async function assignSupervisor() {
  if (!examinationRoomId.value) {
    showNotification("Erreur: ID de salle d'examen manquant", 'error')
    return
  }

  try {
    // Mettre à jour la salle d'examen avec le nouveau surveillant
    const { error } = await supabase
      .from('examination_room')
      .update({ supervisor: currentSupervisor.value })
      .eq('id', examinationRoomId.value)

    if (error) {
      console.error("Erreur lors de l'assignation du surveillant:", error)
      throw error
    }

    showNotification("Surveillant assigné avec succès")
  } catch (error) {
    console.error("Erreur lors de l'assignation du surveillant:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  console.log("LocalSupervisorView monté. Paramètres de route:", route.params)
  loadRoomDetails()
})
</script>
