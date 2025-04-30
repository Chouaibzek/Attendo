<template>
  <div class="session-month">
    <div class="head">
      <NavBreadcrumb />
      <h1 class="text-3xl text-blue-500 my-4">
        Sessions: {{ monthName }}
      </h1>
    </div>

    <!-- Table des sessions du mois -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <div v-if="loading" class="text-center py-4">
        <p class="text-gray-500">Chargement des sessions...</p>
      </div>
      <div v-else-if="!sessions.length" class="text-center py-4">
        <p class="text-gray-500">Aucune session pour ce mois</p>
      </div>
      <DataTable
        v-else
        :headers="['ID', 'UE']"
        :items="sessions"
        :attributes="['id', 'ue']"
        :show-actions="true"
      >
        <template #actions="{ item }">
          <button @click="deleteSession(item.id)"
                  class="text-red-500 hover:text-red-700">
            Supprimer
          </button>
        </template>
      </DataTable>

      <div class="mt-4">
        <router-link to="/sessions" class="text-blue-500 hover:underline">
          ← Retour à la liste des mois
        </router-link>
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
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import DataTable from '@/components/DataTable.vue'
import { supabase } from '@/supabase'

const route = useRoute()
const router = useRouter()
const monthId = route.params.id
const monthName = ref('')
const sessions = ref([])
const loading = ref(true)
const notification = ref(null)

// Afficher une notification
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// Charger le mois et ses sessions
async function loadMonthSessions() {
  loading.value = true
  try {
    // 1. Obtenir les informations du mois
    const { data: monthData, error: monthError } = await supabase
      .from('session')
      .select('*')
      .eq('id', monthId)
      .single()

    if (monthError) {
      throw monthError
    }

    monthName.value = monthData.label

    // 2. Obtenir les sessions pour ce mois
    const { data: sessionData, error: sessionError } = await supabase
      .from('session_compo')
      .select('*')
      .eq('session', monthId)

    if (sessionError) {
      throw sessionError
    }

    sessions.value = sessionData
  } catch (error) {
    console.error("Erreur chargement sessions:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
    // Rediriger vers la liste des mois en cas d'erreur
    router.push('/sessions')
  } finally {
    loading.value = false
  }
}

// Supprimer une session
async function deleteSession(id) {
  try {
    const { error } = await supabase
      .from('session_compo')
      .delete()
      .eq('id', id)

    if (error) throw error

    // Mise à jour locale pour éviter le rechargement
    sessions.value = sessions.value.filter(session => session.id !== id)

    showNotification("Session supprimée!")
  } catch (error) {
    console.error("Erreur suppression:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  loadMonthSessions()
})
</script>
