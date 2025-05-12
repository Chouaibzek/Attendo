<template>
  <div class="sessions">
    <div class="head">
      <NavBreadcrumb />
      <h1 class="text-3xl text-blue-500 my-4">Sessions</h1>
    </div>

    <!-- Liste des mois -->
    <div class="bg-white rounded-lg shadow-md mb-6">
      <div class="bg-gray-800 text-white py-2 px-4 font-semibold">
        SESSIONS
      </div>

      <div class="divide-y divide-gray-200">
        <div v-for="month in months" :key="month.id" class="p-4 hover:bg-gray-50">
          <router-link :to="`/sessions/${month.id}`" class="text-blue-400 hover:text-blue-600 no-underline">
            {{ month.label }}
          </router-link>
        </div>
      </div>
    </div>

   <!-- Formulaire d'ajout -->
<div class="mb-6">
  <h2 class="text-xl text-gray-700 mb-4">Ajouter une session</h2>

  <div class="bg-gray-100 p-4 rounded-md">
    <div class="flex items-center gap-2">
      <div class="flex items-center">
        <span class="text-gray-700 mr-3">Nouvelle session</span>
        <span class="text-purple-800">ⓘ</span>
      </div>

      <div class="flex-1">
        <input
          type="text"
          v-model="newSession.label"
          placeholder="juin"
          class="border border-gray-300 py-2 px-3 rounded w-full"
          :disabled="adding"
        />
      </div>

      <button
        @click="addSession"
        :disabled="adding || !newSession.label"
        class="bg-white border border-gray-300 rounded px-5 py-2 text-gray-700 hover:bg-gray-50 ml-2"
      >
        {{ adding ? 'Ajout en cours...' : 'Ajouter' }}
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import { supabase } from '@/supabase'

// État
const router = useRouter()
const months = ref([])
const loading = ref(false)
const adding = ref(false)
const notification = ref(null)

// État
const newSession = ref({
  label: ''
})

// Afficher une notification
function showNotification(message, type = 'success') {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// Charger tous les mois
async function loadMonths() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('session')
      .select('*')

    if (error) throw error
    months.value = data || []
  } catch (error) {
    console.error("Erreur chargement mois:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Ajouter une session
async function addSession() {
  if (!newSession.value.label) {
    showNotification("Veuillez saisir le nom de la session", 'error')
    return
  }

  adding.value = true
  try {
    // Vérifier si la session existe déjà
    const { data: existingSession} = await supabase
      .from('session')
      .select('*')
      .eq('label', newSession.value.label)
      .maybeSingle()

    if (existingSession) {
      showNotification("Cette session existe déjà", 'error')
      adding.value = false
      return
    }

    // Ajouter la nouvelle session
    const { data: newSessionData, error: createError } = await supabase
      .from('session')
      .insert([{ label: newSession.value.label }])
      .select()

    if (createError) throw createError

    // Ajouter la session à la liste locale
    months.value.push(newSessionData[0])

    // Réinitialiser le formulaire
    newSession.value.label = ''

    showNotification("Session ajoutée avec succès!")
  } catch (error) {
    console.error("Erreur ajout session:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    adding.value = false
  }
}

// Initialisation
onMounted(async () => {
  await loadMonths()
})
</script>
