import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getSessions, getSessionById, addSession, updateSession, deleteSession, getSessionMonths, getSessionStats } from '@/service/listSessionsService'
import { useAuthStore } from './auth'

/**
 * Store Pinia pour la gestion des sessions
 */
export const useSessionsStore = defineStore('sessions', () => {
  // État
  const sessions = ref([])
  const availableMonths = ref([])
  const currentMonth = ref(null)
  const sessionStats = ref(null)
  const isLoading = ref(false)
  const error = ref(null)

  // Getters
  const sessionsByMonth = computed(() => {
    if (!currentMonth.value) return sessions.value
    return sessions.value.filter(session =>
      session.month.toLowerCase() === currentMonth.value.toLowerCase()
    )
  })

  const totalSessions = computed(() => sessions.value.length)

  // Actions
  async function fetchSessions(options = {}) {
    try {
      isLoading.value = true
      error.value = null

      const authStore = useAuthStore()
      if (authStore.isAuthenticated) {
        options.userId = authStore.userId
      }

      sessions.value = await getSessions(options)
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des sessions'
      console.error('Erreur de chargement des sessions:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSessionById(id) {
    try {
      isLoading.value = true
      error.value = null

      const session = await getSessionById(id)
      return session
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement de la session'
      console.error('Erreur de chargement de la session:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function createSession(sessionLabel) {
    try {
      isLoading.value = true
      error.value = null

      // Passer directement le label au service
      const newSession = await addSession(sessionLabel)

      // Mettre à jour la liste locale (ajouter au début pour l'ordre décroissant)
      if (newSession) {
        sessions.value.unshift(newSession)

        // Mettre à jour les mois disponibles si nécessaire
        if (newSession.label && !availableMonths.value.some(month => month.label === newSession.label)) {
          availableMonths.value.push({ id: newSession.id, label: newSession.label })
        }

        // Mettre à jour les statistiques
        await fetchSessionStats()
      }

      return newSession
    } catch (err) {
      error.value = err.message || 'Erreur lors de la création de la session'
      console.error('Erreur de création de session:', err)
      throw err // Propager l'erreur au lieu de retourner null
    } finally {
      isLoading.value = false
    }
  }

  async function editSession(id, updates) {
    try {
      isLoading.value = true
      error.value = null

      const updatedSession = await updateSession(id, updates)

      // Mettre à jour la liste locale
      if (updatedSession) {
        const index = sessions.value.findIndex(s => s.id === id)
        if (index !== -1) {
          sessions.value[index] = updatedSession
        }
      }

      return updatedSession
    } catch (err) {
      error.value = err.message || 'Erreur lors de la mise à jour de la session'
      console.error('Erreur de mise à jour de session:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function removeSession(id) {
    try {
      isLoading.value = true
      error.value = null

      const success = await deleteSession(id)

      // Mettre à jour la liste locale
      if (success) {
        sessions.value = sessions.value.filter(s => s.id !== id)

        // Mettre à jour les statistiques et les mois disponibles
        await fetchSessionMonths()
        await fetchSessionStats()
      }

      return success
    } catch (err) {
      error.value = err.message || 'Erreur lors de la suppression de la session'
      console.error('Erreur de suppression de session:', err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSessionMonths() {
    try {
      isLoading.value = true
      error.value = null

      const authStore = useAuthStore()
      const userId = authStore.isAuthenticated ? authStore.userId : null

      availableMonths.value = await getSessionMonths(userId)
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des mois'
      console.error('Erreur de chargement des mois:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function fetchSessionStats() {
    try {
      isLoading.value = true
      error.value = null

      const authStore = useAuthStore()
      const userId = authStore.isAuthenticated ? authStore.userId : null

      sessionStats.value = await getSessionStats(userId)
    } catch (err) {
      error.value = err.message || 'Erreur lors du chargement des statistiques'
      console.error('Erreur de chargement des statistiques:', err)
    } finally {
      isLoading.value = false
    }
  }

  function setCurrentMonth(month) {
    currentMonth.value = month
  }

  return {
    // État
    sessions,
    availableMonths,
    currentMonth,
    sessionStats,
    isLoading,
    error,

    // Getters
    sessionsByMonth,
    totalSessions,

    // Actions
    fetchSessions,
    fetchSessionById,
    createSession,
    editSession,
    removeSession,
    fetchSessionMonths,
    fetchSessionStats,
    setCurrentMonth
  }
})
