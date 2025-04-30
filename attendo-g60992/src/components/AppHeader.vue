<template>
  <header class="w-full">
    <!-- En-tête noir avec titre violet -->
    <div class="bg-black py-4 text-center">
      <h1 class="text-purple-500 text-5xl font-bold">Attendo</h1>
    </div>

    <!-- Navigation blanche simplifiée -->
    <nav class="bg-white border-b border-gray-200 px-6 py-3 flex justify-between items-center">
      <!-- Liens de navigation -->
      <div class="flex gap-6">
        <router-link to="/" class="text-gray-600 hover:text-gray-900 no-underline">Accueil</router-link>
        <router-link to="/sessions" class="text-gray-600 hover:text-gray-900 no-underline">Sessions</router-link>
        <router-link to="/apropos" class="text-gray-600 hover:text-gray-900 no-underline">À propos</router-link>
      </div>

      <!-- Bouton fictif (pour l'apparence uniquement) -->
      <button class="border border-gray-300 rounded px-4 py-1 hover:bg-gray-50">
        Connexion
      </button>
    </nav>
  </header>
</template>

<script setup>
// Aucune logique, juste une structure simple
</script>
