<template>
  <div class="py-8">
    <!-- Utilisateur connecté -->
    <div v-if="user" class="bg-white shadow-lg rounded-lg p-6 text-center max-w-lg mx-auto">
      <h1 class="text-2xl font-bold text-gray-800 mb-2">Bienvenue sur Attendo !</h1>
      <div class="flex items-center justify-center my-4">
        <div class="bg-purple-100 rounded-full p-3 inline-block">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
      </div>
      <p class="text-xl text-gray-700">Vous êtes connecté avec :</p>
      <p class="text-purple-600 font-semibold text-xl mt-2">{{ user.email }}</p>
      <p class="mt-4 text-gray-600">Utilisez le menu ci-dessus pour accéder aux sessions et aux autres fonctionnalités.</p>
    </div>

    <!-- Utilisateur non connecté -->
    <div v-else class="bg-white shadow-lg rounded-lg p-6 text-center max-w-lg mx-auto">
      <h1 class="text-2xl font-bold text-gray-800 mb-4">Bienvenue sur Attendo !</h1>
      <p class="text-lg text-gray-700 mb-6">Veuillez vous connecter pour accéder à toutes les fonctionnalités de l'application.</p>
      <Button
        @click="signInWithGoogle"
        text="Connexion avec Google"
        variant="outline"
        class="inline-flex items-center"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../supabase'
import Button from '@/components/Button.vue'

const user = ref(null)

onMounted(async () => {
  const { data } = await supabase.auth.getSession()
  user.value = data.session?.user || null

  // Écouter les changements d'authentification
  supabase.auth.onAuthStateChange((_, session) => {
    user.value = session?.user || null
  })
})

async function signInWithGoogle() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  })
}
</script>
