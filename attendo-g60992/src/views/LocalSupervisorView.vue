<template>
  <div>
    <!-- Fil d'Ariane -->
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

    <h1 class="text-2xl text-blue-500 my-4">
      Prise de présence du local {{ roomLabel }} par {{ currentSupervisor || 'surveillant non défini' }}
    </h1>

    <!-- Sélection du surveillant -->
    <div class="mb-6 flex items-center">
      <div class="bg-gray-100 px-4 py-2 border border-gray-300 rounded-l">Surveillant</div>

      <div class="flex-1 relative">
        <div @click="toggleSupervisorList" class="border border-gray-300 border-l-0 px-4 py-2 bg-white flex items-center justify-between cursor-pointer">
          <span>{{ currentSupervisor || 'Choisir/modifier le surveillant' }}</span>
          <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </div>

        <div v-if="showSupervisorList" class="absolute z-10 w-full bg-white border border-gray-300 mt-1 max-h-60 overflow-y-auto">
          <div v-for="teacher in teachers" :key="teacher.acro" @click="selectSupervisor(teacher.acro)" class="px-4 py-2 hover:bg-gray-100 cursor-pointer">
            {{ teacher.acro }} - {{ teacher.names }}
          </div>
        </div>
      </div>

      <button @click="assignSupervisor" class="px-4 py-2 bg-white border border-gray-300 border-l-0 rounded-r hover:bg-gray-50">
        Définir le surveillant
      </button>
    </div>

    <!-- Tableau des étudiants -->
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
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">Chargement des étudiants...</td>
          </tr>
          <tr v-else-if="students.length === 0">
            <td colspan="4" class="py-4 px-6 text-center text-gray-500">Aucun étudiant assigné à ce local</td>
          </tr>
          <tr v-for="student in students" :key="student.id"
            @click="student.isPresentElsewhere ? null : togglePresence(student)"
            :class="[
              student.isPresentElsewhere ? 'bg-gray-200 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50 transition-colors',
              student.isPresent ? 'bg-blue-100' : ''
            ]">
            <td class="py-3 px-6">{{ student.student_id }}</td>
            <td class="py-3 px-6">{{ student.group }}</td>
            <td class="py-3 px-6">{{ student.lastname }}</td>
            <td class="py-3 px-6 relative">
              {{ student.firstname }}
              <div v-if="student.isPresentElsewhere" class="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center text-sm text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                </svg>
                <span>Présent en {{ student.otherRoom }}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Statistiques et bouton de retour -->
    <div class="mt-4 bg-white border border-gray-200 rounded p-4">
      <div class="flex justify-between items-center">
        <div>
          <span class="text-gray-700">Présents: </span>
          <span :class="[
            'font-bold',
            presentCount >= roomCapacity ? 'text-red-600' :
            presentCount >= roomCapacity * 0.9 ? 'text-orange-500' : 'text-black'
          ]">{{ presentCount }}</span>
          <span class="text-gray-600"> sur {{ students.length }} inscrits</span>
          <span class="ml-2 text-gray-500">(capacité: {{ roomCapacity }})</span>
        </div>
        <router-link :to="`/sessions/${sessionId}/ue/${ueId}/event/${eventId}`"
          class="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors">
          Retour aux locaux
        </router-link>
      </div>
    </div>

    <!-- Alertes de capacité -->
    <div v-if="presentCount >= roomCapacity * 0.9 && presentCount < roomCapacity" class="mt-2 p-2 bg-orange-100 text-orange-800 rounded-md">
      <div class="flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>
        <span>Attention : la salle approche de sa capacité maximale ({{ presentCount }}/{{ roomCapacity }})</span>
      </div>
    </div>

    <div v-if="presentCount >= roomCapacity" class="mt-2 p-2 bg-red-100 text-red-800 rounded-md">
      <div class="flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
        </svg>
        <span>Capacité maximale atteinte ! ({{ presentCount }}/{{ roomCapacity }})</span>
      </div>
    </div>

    <!-- Notification -->
    <div v-if="notification" :class="[
      'fixed bottom-4 right-4 px-4 py-2 rounded shadow-lg transition-opacity duration-300',
      notification.type === 'success' ? 'bg-green-500 text-white' :
      notification.type === 'error' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
    ]">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/supabase'

const route = useRoute()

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
const roomCapacity = ref(0)

// Computed
const presentCount = computed(() => students.value.filter(student => student.isPresent).length)

// Notifications
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => notification.value = null, 3000)
}

// Gestion des surveillants
function toggleSupervisorList() {
  showSupervisorList.value = !showSupervisorList.value
}

function selectSupervisor(acro) {
  currentSupervisor.value = acro
  showSupervisorList.value = false
}

async function assignSupervisor() {
  if (!examinationRoomId.value) {
    showNotification("Erreur: ID de salle d'examen manquant", 'error')
    return
  }

  try {
    const { error } = await supabase
      .from('examination_room')
      .update({ supervisor: currentSupervisor.value })
      .eq('id', examinationRoomId.value)

    if (error) throw error
    showNotification("Surveillant assigné avec succès")
  } catch (error) {
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Gestion des présences
async function togglePresence(student) {
  try {
    if (!student.isPresent) {
      // Vérifier présence dans une autre salle
      const { data: existingExam, error: findError } = await supabase
        .from('examination')
        .select('id, examination_room(id, room)')
        .eq('student', student.student_id)
        .eq('examination_room.event', eventId.value)

      if (findError && findError.code !== 'PGRST116') throw findError

      if (existingExam?.length > 0) {
        const otherRoom = existingExam[0].examination_room.room
        if (otherRoom !== roomLabel.value) {
          showNotification(`Cet étudiant est déjà présent dans le local ${otherRoom}`, "error")
          return
        }
      }

      // Vérifier capacité
      if (presentCount.value >= roomCapacity.value) {
        showNotification(`Impossible d'ajouter plus d'étudiants. Capacité maximale (${roomCapacity.value}) atteinte.`, "error")
        return
      }

      // Ajouter présence
      const { data, error } = await supabase
        .from('examination')
        .insert([{
          student: student.student_id,
          examination_room: examinationRoomId.value
        }])
        .select()

      if (error) throw error
      student.isPresent = true
      student.examinationId = data[0].id
      showNotification(`${student.firstname} ${student.lastname} marqué présent`, "success")
    } else {
      // Récupérer ID d'examination si non disponible
      if (!student.examinationId) {
        const { data, error: findError } = await supabase
          .from('examination')
          .select('id')
          .eq('student', student.student_id)
          .eq('examination_room', examinationRoomId.value)
          .single()

        if (findError) throw findError
        student.examinationId = data.id
      }

      // Supprimer présence
      const { error: deleteError } = await supabase
        .from('examination')
        .delete()
        .eq('id', student.examinationId)

      if (deleteError) throw deleteError
      student.isPresent = false
      showNotification(`${student.firstname} ${student.lastname} marqué absent`, "info")
    }
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la présence:", error)
    showNotification(`Erreur: ${error.message}`, "error")
  }
}

// Chargement des données
async function loadRoomDetails() {
  loading.value = true
  try {
    // Charger les infos de la salle d'examen
    const { data: examRoom, error: examRoomError } = await supabase
      .from('examination_room')
      .select('*')
      .eq('id', roomId.value)
      .single()

    if (examRoomError) {
      showNotification(`Erreur: ${examRoomError.message}`, 'error')
      return
    }

    examinationRoomId.value = examRoom.id
    roomLabel.value = examRoom.room
    currentSupervisor.value = examRoom.supervisor

    // Récupérer la capacité de la salle
    const { data: roomData, error: roomError } = await supabase
      .from('room')
      .select('capacity')
      .eq('label', examRoom.room)
      .single()

    if (!roomError && roomData) {
      roomCapacity.value = roomData.capacity
    }

    await Promise.all([loadTeachers(), loadStudents()])
  } catch (error) {
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

async function loadTeachers() {
  try {
    const { data, error } = await supabase
      .from('teacher')
      .select('*')
      .order('acro')

    if (error) throw error
    teachers.value = data || []
  } catch (error) {
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

async function loadStudents() {
  try {
    // 1. Récupérer les étudiants via PAE
    const { data: paeData, error: paeError } = await supabase
      .from('pae')
      .select('student_id, "group"')
      .eq('ue', ueId.value)

    if (paeError) throw paeError
    if (!paeData?.length) {
      students.value = []
      return
    }

    // 2. Récupérer les détails des étudiants
    const studentIds = paeData.map(p => p.student_id)
    const { data: studentData, error: studentError } = await supabase
      .from('student')
      .select('*')
      .in('student_id', studentIds)

    if (studentError) throw studentError

    // 3. Récupérer toutes les salles d'examen pour cet événement
    const { data: examRooms, error: roomsError } = await supabase
      .from('examination_room')
      .select('id, room')
      .eq('event', eventId.value)

    if (roomsError) throw roomsError

    const examRoomIds = examRooms.map(room => room.id)
    const otherExamRoomIds = examRoomIds.filter(id => id !== examinationRoomId.value)

    // 4. Récupérer les examinations pour cette salle
    const { data: thisRoomExams, error: thisRoomError } = await supabase
      .from('examination')
      .select('student, id')
      .eq('examination_room', examinationRoomId.value)

    if (thisRoomError) throw thisRoomError

    // 5. Récupérer les examinations pour les autres salles
    const { data: otherRoomExams, error: otherRoomError } = await supabase
      .from('examination')
      .select('student, examination_room(id, room)')
      .in('examination_room', otherExamRoomIds)

    if (otherRoomError) throw otherRoomError

    // Créer les maps pour optimiser la recherche
    const thisRoomStudents = new Map()
    thisRoomExams?.forEach(exam => {
      thisRoomStudents.set(exam.student, exam.id)
    })

    const otherRoomStudents = new Map()
    otherRoomExams?.forEach(exam => {
      otherRoomStudents.set(exam.student, {
        roomId: exam.examination_room.id,
        roomLabel: exam.examination_room.room
      })
    })

    // 6. Préparer le tableau final d'étudiants
    students.value = studentData.map(student => {
      const paeEntry = paeData.find(p => p.student_id === student.student_id)
      const studentId = student.student_id

      const isPresentHere = thisRoomStudents.has(studentId)
      const examinationId = isPresentHere ? thisRoomStudents.get(studentId) : null

      const isPresentElsewhere = otherRoomStudents.has(studentId)
      const otherRoom = isPresentElsewhere ? otherRoomStudents.get(studentId).roomLabel : null

      return {
        ...student,
        group: paeEntry?.group || 'Non défini',
        isPresent: isPresentHere,
        examinationId,
        isPresentElsewhere,
        otherRoom
      }
    })
  } catch (error) {
    console.error("Erreur lors du chargement des étudiants:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(loadRoomDetails)
</script>
