<template>
  <div id="app" class="min-h-screen w-full">
    <!-- Header avec fond noir et titre violet -->
    <header class="bg-black py-4 text-center">
      <h1 class="text-purple-500 text-5xl font-bold">Attendo</h1>
    </header>

    <!-- Navigation blanche -->
    <nav class="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center">
      <ul class="flex gap-6">
        <li><router-link to="/" class="text-gray-600 hover:text-gray-900 no-underline">Accueil</router-link></li>
        <li><router-link to="/sessions" class="text-gray-600 hover:text-gray-900 no-underline">Sessions</router-link></li>
        <li><router-link to="/apropos" class="text-gray-600 hover:text-gray-900 no-underline">À propos</router-link></li>
      </ul>
      <button class="border border-gray-300 rounded px-4 py-1 hover:bg-gray-50">
        Connexion avec Google
      </button>
    </nav>

    <main class="w-full px-4 py-4">
      <router-view />
    </main>
  </div>
</template>

<script>
export default {
  name: 'App',
};
</script>
