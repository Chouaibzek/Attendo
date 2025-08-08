<template>
  <header class="w-full">
    <!-- En-tête noir avec titre violet -->
    <div class="bg-black py-4 text-center">
      <h1 class="text-purple-500 text-5xl font-bold">Attendo</h1>
    </div>

    <!-- Navigation blanche -->
    <nav class="bg-white border-b border-gray-200 px-8 py-3 flex justify-between items-center">
      <div class="flex gap-8">
        <router-link to="/" class="text-gray-600 hover:text-gray-900">Accueil</router-link>
        <router-link v-if="authStore.isAuthenticated" to="/sessions" class="text-gray-600 hover:text-gray-900">Sessions</router-link>
        <router-link to="/apropos" class="text-gray-600 hover:text-gray-900">À propos</router-link>
      </div>

      <div class="flex items-center gap-3">
        <!-- Affichage de l'utilisateur connecté -->
        <span v-if="authStore.isAuthenticated" class="text-sm text-gray-600">
          {{ authStore.userEmail }}
        </span>

        <!-- Bouton de connexion/déconnexion -->
        <button
          @click="authStore.isAuthenticated ? handleSignOut() : handleSignIn()"
          :disabled="authStore.isLoading"
          class="border border-gray-300 rounded px-3 py-1 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span v-if="authStore.isLoading" class="inline-block h-3 w-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
          {{ authStore.isAuthenticated ? 'Déconnexion' : 'Connexion' }}
        </button>
      </div>
    </nav>

    <!-- Notification unifiée -->
    <Notification
      v-if="currentNotification"
      :message="currentNotification.message"
      :type="currentNotification.type"
      @close="currentNotification = null"
    />
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Notification from '@/components/Notification.vue'

const router = useRouter()
const authStore = useAuthStore()

// Notification locale unifiée
const currentNotification = ref(null)

function showNotification(message, type = 'info') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 5000)
}

// Actions d'authentification
async function handleSignIn() {
  try {
    await authStore.login()
    showNotification('Connexion réussie !', 'success')
  } catch (error) {
    showNotification('Erreur lors de la connexion', 'error')
    console.error('Erreur lors de la connexion:', error)
  }
}

async function handleSignOut() {
  try {
    await authStore.logout()
    showNotification('Déconnexion réussie', 'success')
    router.push('/')
  } catch (error) {
    showNotification('Erreur lors de la déconnexion', 'error')
    console.error('Erreur lors de la déconnexion:', error)
  }
}
</script>
