<template>
  <div>
    <!-- Fil d'Ariane -->
    <NavBreadcrumb />

    <!-- Titre -->
    <h1 class="text-2xl text-blue-500 my-4">
      Liste des épreuves de {{ ueName }} (session : {{ sessionName }})
    </h1>

    <!-- Chargement -->
    <LoadingMessage v-if="loading" message="Chargement des épreuves..." />

    <!-- Liste des épreuves -->
    <div v-else class="flex flex-wrap gap-4 mb-6">
      <EpreuveCard
        v-for="epreuve in epreuves"
        :key="epreuve.id"
        :label="epreuve.label"
        :to="`/sessions/${sessionId}/ue/${ueId}/event/${epreuve.id}`"
      />

      <EmptyState v-if="epreuves.length === 0" message="Aucune épreuve n'est définie pour cette UE" />
    </div>

    <!-- Ajout d'une épreuve -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 class="text-lg font-semibold text-gray-900 mb-4">Ajouter une épreuve</h2>

      <div class="flex items-center gap-2">
        <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
          Intitulé
        </div>

        <input
          id="intitule"
          v-model="newEpreuve"
          placeholder="bilan, projet, examen..."
          :disabled="isAdding"
          class="border border-gray-300 px-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />

        <button
          @click="handleAddEpreuve"
          class="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-r-md px-6 py-2 font-medium transition-colors duration-200"
          :disabled="!newEpreuve || isAdding"
        >
          {{ isAdding ? 'Création...' : 'Créer' }}
        </button>
      </div>
    </div>

    <!-- Notification -->
    <Notification :notification="currentNotification" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import EpreuveCard from '@/components/EpreuveCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import Input from '@/components/Input.vue'
import Button from '@/components/Button.vue'
import Notification from '@/components/Notification.vue'
import { supabase } from '@/supabase'

const route = useRoute()
const router = useRouter()

// État local
const sessionName = ref('')
const ueName = ref('')
const epreuves = ref([])
const newEpreuve = ref('')
const isAdding = ref(false)
const loading = ref(false)
const currentNotification = ref(null)

// Computed
const sessionId = computed(() => route.params.sessionId)
const ueId = computed(() => route.params.ueId)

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
    // Charger les informations de la session
    const { data: sessionData, error: sessionError } = await supabase
      .from('session')
      .select('label')
      .eq('id', sessionId.value)
      .single()

    if (sessionError) throw sessionError
    sessionName.value = sessionData.label

    // Définir le nom de l'UE (directement depuis le paramètre)
    ueName.value = ueId.value

    // D'abord, trouver le session_compo correspondant
    const { data: sessionCompoData, error: sessionCompoError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId.value)
      .eq('ue', ueId.value)
      .single()

    if (sessionCompoError) throw sessionCompoError

    // Ensuite, charger les épreuves liées à ce session_compo
    const { data: epreuvesData, error: epreuvesError } = await supabase
      .from('event')
      .select('*')
      .eq('session_compo', sessionCompoData.id)
      .order('label')

    if (epreuvesError) throw epreuvesError
    epreuves.value = epreuvesData || []

  } catch (error) {
    console.error("Erreur de chargement:", error)
    showNotification(`Erreur de chargement: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Ajouter une épreuve
async function handleAddEpreuve() {
  if (!newEpreuve.value.trim()) {
    showNotification('Veuillez saisir le nom de l\'épreuve', 'error')
    return
  }

  isAdding.value = true
  try {
    // D'abord, trouver le session_compo correspondant
    const { data: sessionCompoData, error: sessionCompoError } = await supabase
      .from('session_compo')
      .select('id')
      .eq('session', sessionId.value)
      .eq('ue', ueId.value)
      .single()

    if (sessionCompoError) throw sessionCompoError

    // Vérifier si l'épreuve existe déjà
    const { data: existing } = await supabase
      .from('event')
      .select('*')
      .eq('session_compo', sessionCompoData.id)
      .eq('label', newEpreuve.value.trim())
      .maybeSingle()

    if (existing) {
      showNotification('Cette épreuve existe déjà pour cette UE', 'error')
      return
    }

    // Créer la nouvelle épreuve
    const { data, error } = await supabase
      .from('event')
      .insert([{
        session_compo: sessionCompoData.id,
        label: newEpreuve.value.trim()
      }])
      .select()

    if (error) throw error

    // Ajouter à la liste locale
    epreuves.value.push(data[0])
    newEpreuve.value = ''
    showNotification('Épreuve créée avec succès!')

  } catch (error) {
    console.error("Erreur ajout épreuve:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Supprimer une épreuve
async function handleDeleteEpreuve(epreuveId) {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cette épreuve ?')) {
    return
  }

  try {
    const { error } = await supabase
      .from('event')
      .delete()
      .eq('id', epreuveId)

    if (error) throw error

    // Supprimer de la liste locale
    epreuves.value = epreuves.value.filter(e => e.id !== epreuveId)
    showNotification('Épreuve supprimée avec succès!')

  } catch (error) {
    console.error("Erreur suppression épreuve:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Initialisation
onMounted(() => {
  loadData()
})
</script>
