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

    <!-- Formulaire d'ajout avec composant réutilisable -->
    <AddForm
      title="Ajouter une session"
      label="Session"
      v-model="newSessionLabel"
      placeholder="juin, septembre, janvier..."
      :loading="isAdding"
      :disabled="!newSessionLabel"
      @submit="handleAddSession"
    />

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
import { useSessionsStore } from '@/stores/sessions'
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'
import SessionCard from '@/components/SessionCard.vue'
import LoadingMessage from '@/components/LoadingMessage.vue'
import EmptyState from '@/components/EmptyState.vue'
import AddForm from '@/components/AddForm.vue'
import Notification from '@/components/Notification.vue'

const sessionsStore = useSessionsStore()

// État local pour le formulaire uniquement
const newSessionLabel = ref('')
const isAdding = ref(false)
const currentNotification = ref(null)

// Utiliser computed pour la réactivité avec le store
const months = computed(() => sessionsStore.sessions)
const loading = computed(() => sessionsStore.isLoading)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

// Charger toutes les sessions via le store
async function loadSessions() {
  try {
    await sessionsStore.fetchSessions()
  } catch (error) {
    console.error("Erreur chargement sessions:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  }
}

// Ajouter une session via le store
async function handleAddSession() {
  if (!newSessionLabel.value.trim()) {
    showNotification('Veuillez entrer un nom de session', 'error')
    return
  }

  isAdding.value = true
  try {
    await sessionsStore.createSession(newSessionLabel.value.trim())
    newSessionLabel.value = ''
    showNotification('Session ajoutée avec succès!')
  } catch (error) {
    console.error("Erreur ajout session:", error)
    showNotification(`Erreur: ${error.message}`, 'error')
  } finally {
    isAdding.value = false
  }
}

onMounted(() => {
  loadSessions()
})
</script>
