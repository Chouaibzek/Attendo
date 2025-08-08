import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getCurrentUser, signInWithGoogle, signOut, onAuthStateChange } from '@/service/authService'

/**
 * Store Pinia pour la gestion de l'authentification
 */
export const useAuthStore = defineStore('auth', () => {
  // État
  const user = ref(null)
  const isLoading = ref(true)
  const error = ref(null)
  let unsubscribeAuth = null

  // Getters
  const isAuthenticated = computed(() => !!user.value)
  const userEmail = computed(() => user.value?.email || '')
  const userId = computed(() => user.value?.id || '')

  // Actions
  async function initialize() {
    try {
      isLoading.value = true
      error.value = null

      // Récupérer l'utilisateur actuel
      user.value = await getCurrentUser()

      // Configurer l'écoute des changements d'authentification
      if (!unsubscribeAuth) {
        unsubscribeAuth = onAuthStateChange((currentUser) => {
          user.value = currentUser
        })
      }
    } catch (err) {
      error.value = err.message || 'Erreur lors de l\'initialisation de l\'authentification'
      console.error('Erreur d\'authentification:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function login() {
    try {
      isLoading.value = true
      error.value = null
      await signInWithGoogle()
    } catch (err) {
      error.value = err.message || 'Erreur lors de la connexion'
      console.error('Erreur de connexion:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    try {
      isLoading.value = true
      error.value = null
      await signOut()
      user.value = null
    } catch (err) {
      error.value = err.message || 'Erreur lors de la déconnexion'
      console.error('Erreur de déconnexion:', err)
    } finally {
      isLoading.value = false
    }
  }

  function cleanup() {
    if (unsubscribeAuth) {
      unsubscribeAuth()
      unsubscribeAuth = null
    }
  }

  return {
    // État
    user,
    isLoading,
    error,

    // Getters
    isAuthenticated,
    userEmail,
    userId,

    // Actions
    initialize,
    login,
    logout,
    cleanup
  }
})
