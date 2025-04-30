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
          <div class="flex-1 flex items-center">
            <input
              type="text"
              v-model="newSession.ue"
              placeholder="Nouvelle session"
              class="border border-gray-300 py-2 px-3 rounded w-full"
              :disabled="adding"
            />
            <div class="ml-2 text-purple-800">
              <span class="inline-block w-6 h-6 text-center leading-6">ⓘ</span>
            </div>
          </div>

          <div class="border-l border-gray-300 pl-4 ml-2">
            <input
              type="text"
              v-model="newSession.month"
              placeholder="juin"
              class="border border-gray-300 py-2 px-3 rounded w-full"
              :disabled="adding"
            />
          </div>

          <button
            @click="addSession"
            :disabled="adding || !newSession.ue || !newSession.month"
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

const newSession = ref({
  ue: '',
  month: 'juin'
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
  if (!newSession.value.ue || !newSession.value.month) {
    showNotification("Veuillez saisir le nom de l'UE et le mois", 'error')
    return
  }

  adding.value = true
  try {
    // 1. Vérifier si le mois existe déjà
    let monthId
    const { data: existingMonth, error: monthError } = await supabase
      .from('session')
      .select('*')
      .eq('label', newSession.value.month)
      .single()

    // 2. Créer le mois s'il n'existe pas
    if (monthError) {
      const { data: newMonth, error: createError } = await supabase
        .from('session')
        .insert([{ label: newSession.value.month }])
        .select()

      if (createError) throw createError
      monthId = newMonth[0].id

      // Ajouter le nouveau mois localement
      months.value.push(newMonth[0])
    } else {
      monthId = existingMonth.id
    }

    // 3. Ajouter la session
    const { data: newCompo, error: compoError } = await supabase
      .from('session_compo')
      .insert([{
        ue: newSession.value.ue,
        session: monthId
      }])
      .select()

    if (compoError) throw compoError

    // 4. Réinitialiser le formulaire
    newSession.value.ue = ''

    // 5. Rediriger vers la page de détails du mois
    router.push(`/sessions/${monthId}`)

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
