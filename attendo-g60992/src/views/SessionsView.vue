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
        <LoadingMessage v-if="loading" message="Chargement des sessions..." />
        <EmptyState v-else-if="months.length === 0" message="Aucune session disponible" />
        <SessionCard
          v-else
          v-for="month in months"
          :key="month.id"
          :label="month.label"
          :to="`/sessions/${month.id}`"
        />
      </div>
    </div>

   <!-- Formulaire d'ajout -->
<div class="bg-white rounded-lg shadow-md p-6 mb-6">
  <h2 class="text-lg font-semibold text-gray-900 mb-4">Ajouter une session</h2>

  <div class="flex items-center gap-2">
    <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
      Session
    </div>

    <input
      v-model="newSessionLabel"
      placeholder="juin, septembre, janvier..."
      :disabled="isAdding"
      class="border border-gray-300 px-4 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    />

    <button
      @click="handleAddSession"
      class="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-r-md px-6 py-2 font-medium transition-colors duration-200"
      :disabled="!newSessionLabel || isAdding"
    >
      {{ isAdding ? 'Ajout en cours...' : 'Ajouter' }}
    </button>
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import SessionCard from '@/components/SessionCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import Input from '@/components/Input.vue'
import Button from '@/components/Button.vue'
import Notification from '@/components/Notification.vue'
import { supabase } from '@/supabase'

const router = useRouter()

// État local
const months = ref([])
const loading = ref(false)
const newSessionLabel = ref('')
const isAdding = ref(false)
const currentNotification = ref(null)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

// Charger toutes les sessions
async function loadSessions() {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('session')
      .select('*')
      .order('id', { ascending: false })

    if (error) throw error
    months.value = data || []
  } catch (error) {
    console.error("Erreur chargement sessions:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Ajouter une session
async function handleAddSession() {
  if (!newSessionLabel.value.trim()) {
    showNotification('Veuillez saisir le nom de la session', 'error')
    return
  }

  isAdding.value = true
  try {
    // Vérifier si la session existe déjà
    const { data: existingSession} = await supabase
      .from('session')
      .select('*')
      .eq('label', newSessionLabel.value.trim())
      .maybeSingle()

    if (existingSession) {
      showNotification("Cette session existe déjà", 'error')
      return
    }

    // Ajouter la nouvelle session
    const { data: newSessionData, error: createError } = await supabase
      .from('session')
      .insert([{ label: newSessionLabel.value.trim() }])
      .select()

    if (createError) throw createError

    // Ajouter la session à la liste locale
    months.value.unshift(newSessionData[0])

    // Réinitialiser le formulaire
    newSessionLabel.value = ''

    showNotification("Session ajoutée avec succès!")
  } catch (error) {
    console.error("Erreur ajout session:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

// Charger les données au montage
onMounted(async () => {
  await loadSessions()
})
</script>
