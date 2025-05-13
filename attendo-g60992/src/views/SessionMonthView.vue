<template>
  <div>
    <!-- Fil d'Ariane personnalisé -->
    <div class="text-sm text-blue-400 mb-4">
      <router-link to="/" class="hover:underline">Accueil</router-link>
      <span class="mx-2 text-blue-300">></span>
      <router-link to="/sessions" class="hover:underline">sessions</router-link>
      <span class="mx-2 text-blue-300">></span>
      <span class="text-gray-500">session</span>
    </div>

    <!-- Titre et en-tête -->
    <h1 class="text-2xl text-blue-500 my-4">
      Session <span class="text-blue-600">{{ monthName }}</span>
    </h1>

    <!-- Liste des UEs -->
    <div class="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
      <div class="bg-gray-800 text-white py-2 px-4 font-semibold">
        UE
      </div>

      <div v-if="!loading && sessions.length > 0" class="divide-y divide-gray-200">
  <div
    v-for="session in sessions"
    :key="session.id"
    class="p-4 hover:bg-gray-50"
  >
    <router-link
  :to="`/sessions/${monthId}/ue/${session.ue}`"
  class="text-blue-400 hover:text-blue-600"
>
  {{ session.ue }}
</router-link>
  </div>
</div>

      <div v-else-if="!loading" class="p-4 text-center text-gray-500">
        Aucune session pour ce mois
      </div>

      <div v-else class="p-4 text-center text-gray-400">
        Chargement...
      </div>
    </div>

    <!-- Ajout d'une UE -->
    <div class="mb-6">
      <h2 class="text-xl text-gray-700 mb-4">Ajouter une UE dans la session</h2>

      <div class="bg-white rounded-lg shadow-md">
        <div class="flex">
          <div class="py-2 px-4 bg-gray-100 border border-gray-300 flex items-center">
            Ajouter
          </div>

          <select
            v-model="selectedUe"
            class="flex-1 border-t border-b border-gray-300 py-2 px-4 focus:outline-none"
          >
            <option value="" disabled selected>Choisissez d'une ue</option>
            <option v-for="ue in availableUes" :key="ue.id" :value="ue.id">
              {{ ue.label }}
            </option>
          </select>

          <button
            @click="addUeToSession"
            class="py-2 px-4 border border-gray-300 bg-white hover:bg-gray-50"
          >
            Ajouter l'UE
          </button>
        </div>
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

// Utiliser un computed pour s'assurer que le paramètre est toujours à jour
const monthId = computed(() => route.params.id || route.params.month)
const monthName = ref('')
const sessions = ref([])
const loading = ref(true)
const notification = ref(null)

// Variables pour les UEs
const availableUes = ref([])
const selectedUe = ref('')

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
    console.log("Chargement des sessions pour l'ID:", monthId.value)

    // 1. Obtenir les informations du mois
    const { data: monthData, error: monthError } = await supabase
      .from('session')
      .select('*')
      .eq('id', monthId.value)
      .single()

    if (monthError) {
      console.error("Erreur lors de la récupération des données du mois:", monthError)
      showNotification(`Erreur: ${monthError.message}`, 'error')
      return
    }

    console.log("Données du mois récupérées:", monthData)
    monthName.value = monthData.label

    // 2. Obtenir les session_compo pour ce mois
    const { data: sessionData, error: sessionError } = await supabase
      .from('session_compo')
      .select('id, ue')
      .eq('session', monthId.value)

    if (sessionError) {
      console.error("Erreur lors de la récupération des UEs:", sessionError)
      showNotification(`Erreur: ${sessionError.message}`, 'error')
      return
    }

    console.log("Sessions récupérées:", sessionData)

    // Convertir en format affichable
    sessions.value = sessionData.map(item => ({
      id: item.id,
      ue: item.ue // Directement le nom de l'UE
    }))

    // Charger les UEs disponibles
    await loadAvailableUes()
  } catch (error) {
    console.error("Erreur chargement sessions:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Charger les UEs disponibles (non associées à la session)
async function loadAvailableUes() {
  try {
    // 1. Récupérer toutes les UEs
    const { data: allUes, error: uesError } = await supabase
      .from('ue')
      .select('*')
      .order('ue')  // Tri par nom d'UE

    if (uesError) {
      console.error("Erreur lors de la récupération des UEs:", uesError)
      throw uesError
    }

    // 2. Récupérer les UEs déjà dans cette session
    const { data: sessionUes, error: sessionError } = await supabase
      .from('session_compo')
      .select('ue')
      .eq('session', monthId.value)

    if (sessionError) {
      console.error("Erreur lors de la récupération des UEs de la session:", sessionError)
      throw sessionError
    }

    // 3. Filtrer pour ne garder que les UEs non utilisées
    const usedUeNames = sessionUes.map(item => item.ue)

    // Formater les données pour le select
    availableUes.value = allUes
      .filter(ueRecord => !usedUeNames.includes(ueRecord.ue))
      .map(ueRecord => ({
        id: ueRecord.ue,  // Utiliser le nom comme ID
        label: ueRecord.ue // Utiliser le nom comme label
      }))

    console.log("UEs disponibles:", availableUes.value)
  } catch (error) {
    console.error("Erreur chargement UEs disponibles:", error)
    showNotification(`Erreur chargement UEs: ${error.message}`, 'error')
  }
}

// Ajouter une UE à la session
async function addUeToSession() {
  if (!selectedUe.value) {
    showNotification("Veuillez sélectionner une UE", "error")
    return
  }

  try {
    console.log("Ajout de l'UE:", selectedUe.value, "à la session:", monthId.value)

    // Insérer dans session_compo
    const { data, error } = await supabase
      .from('session_compo')
      .insert([{
        session: monthId.value,
        ue: selectedUe.value  // Le nom de l'UE directement
      }])
      .select()

    if (error) {
      console.error("Erreur lors de l'ajout de l'UE:", error)
      throw error
    }

    console.log("UE ajoutée avec succès:", data)

    // Ajouter à la liste affichée
    sessions.value.push({
      id: data[0].id,
      ue: selectedUe.value  // Le nom sélectionné
    })

    // Retirer des UEs disponibles
    availableUes.value = availableUes.value.filter(ue => ue.id !== selectedUe.value)

    // Réinitialiser la sélection
    selectedUe.value = ''

    showNotification("UE ajoutée avec succès")
  } catch (error) {
    console.error("Erreur ajout UE:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Supprimer une session
async function deleteSession(id) {
  try {
    console.log("Suppression de l'UE avec ID:", id)

    // 1. Récupérer l'UE avant suppression pour pouvoir la remettre dans les disponibles
    const { data: ueData, error: ueError } = await supabase
      .from('session_compo')
      .select('ue')
      .eq('id', id)
      .single()

    if (ueError) {
      console.error("Erreur lors de la récupération des données d'UE:", ueError)
      throw ueError
    }

    console.log("Données UE à supprimer:", ueData)

    // 2. Supprimer l'entrée
    const { error } = await supabase
      .from('session_compo')
      .delete()
      .eq('id', id)

    if (error) {
      console.error("Erreur lors de la suppression:", error)
      throw error
    }

    // 3. Mise à jour locale pour éviter le rechargement
    sessions.value = sessions.value.filter(session => session.id !== id)

    // 4. Ajouter l'UE supprimée aux UEs disponibles
    if (ueData && ueData.ue) {
      availableUes.value.push({
        id: ueData.ue,
        label: ueData.ue
      })
      // Trier pour garder l'ordre alphabétique
      availableUes.value.sort((a, b) => a.label.localeCompare(b.label))
      console.log("UE ajoutée aux disponibles:", ueData.ue)
    }

    showNotification("UE retirée de la session!")
  } catch (error) {
    console.error("Erreur suppression:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  console.log("Composant monté. Paramètres de route:", route.params)
  loadMonthSessions()
})
</script>
