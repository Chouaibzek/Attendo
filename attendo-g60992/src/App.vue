<template>
  <div id="app" class="min-h-screen w-full">
    <!-- Header avec titre -->
    <header class="bg-black py-4 text-center">
      <h1 class="text-purple-500 text-5xl font-bold">Attendo</h1>
    </header>

    <!-- Navigation avec authentification -->
    <nav class="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center">
      <ul class="flex gap-6">
        <li><router-link to="/" class="text-gray-600 hover:text-gray-900 no-underline">Accueil</router-link></li>
        <li v-if="user"><router-link to="/sessions" class="text-gray-600 hover:text-gray-900 no-underline">Sessions</router-link></li>
        <li><router-link to="/apropos" class="text-gray-600 hover:text-gray-900 no-underline">À propos</router-link></li>
      </ul>

      <!-- Boutons avec composant Button réutilisable -->
      <Button
        v-if="user"
        @click="handleSignOut"
        text="Déconnexion"
        variant="outline"
        class="text-sm"
      />
      <Button
        v-else
        @click="handleSignIn"
        text="Connexion"
        variant="outline"
        class="text-sm"
      />
    </nav>

    <main class="w-full px-4 py-4">
      <router-view />
    </main>

    <!-- Composant de notifications toast -->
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
import { supabase } from './supabase'
import { useRouter } from 'vue-router'
import Notification from './components/Notification.vue'
import Button from './components/Button.vue'

const user = ref(null)
const router = useRouter()
const currentNotification = ref(null)

// Fonction pour afficher une notification
function showNotification(message, type = 'success') {
  currentNotification.value = { message, type }
  setTimeout(() => {
    currentNotification.value = null
  }, 3000)
}

onMounted(() => {
  getUser()

  // Écouter les changements d'authentification
  supabase.auth.onAuthStateChange((_, session) => {
    user.value = session?.user || null
  })
})

async function getUser() {
  try {
    const { data } = await supabase.auth.getSession()
    user.value = data.session?.user || null
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'utilisateur:', error)
  }
}

// Fonctions séparées pour la connexion et déconnexion
async function handleSignIn() {
  try {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    })
  } catch (error) {
    console.error('Erreur lors de la connexion:', error)
    showNotification('Erreur lors de la connexion', 'error')
  }
}

async function handleSignOut() {
  try {
    console.log("Tentative de déconnexion...")

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error("Erreur lors de la déconnexion:", error)
      showNotification('Erreur lors de la déconnexion', 'error')
    } else {
      console.log("Déconnexion réussie")
      user.value = null
      showNotification('Déconnexion réussie', 'success')
      router.push('/')
    }
  } catch (err) {
    console.error("Exception lors de la déconnexion:", err)
    showNotification('Erreur lors de la déconnexion', 'error')
  }
}
</script>
