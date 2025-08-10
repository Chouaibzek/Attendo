<template>
  <div class="py-8 max-w-2xl mx-auto">
    <NavBreadcrumb />
    <div class="bg-white shadow-lg rounded-lg p-6">
      <h1 class="text-2xl font-bold text-gray-800 mb-6 border-b pb-2">À propos de Attendo</h1>

      <div class="space-y-4">
        <div>
          <h2 class="text-lg font-semibold text-gray-700">Auteur</h2>
          <p class="text-gray-600">Zekhnini Chouaib</p>
        </div>

        <div>
          <h2 class="text-lg font-semibold text-gray-700">Année scolaire</h2>
          <p class="text-gray-600">2024-2025</p>
        </div>

        <div>
          <h2 class="text-lg font-semibold text-gray-700">Technologies utilisées</h2>
          <ul class="list-disc pl-5 text-gray-600">
            <li>Vue.js 3</li>
            <li>Tailwind CSS</li>
            <li>Supabase (authentification et base de données)</li>
            <li>Vue Router</li>
          </ul>
        </div>

        <div>
          <h2 class="text-lg font-semibold text-gray-700">Description du projet</h2>
          <p class="text-gray-600">
            Attendo est une application de gestion de sessions permettant aux utilisateurs de créer,
            visualiser et organiser des sessions par mois. L'application utilise l'authentification
            Google via Supabase et offre une interface utilisateur intuitive et responsive.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import NavBreadcrumb from '@/components/NavBreadcrumb.vue'

export default {
  components: {
    NavBreadcrumb
  }
}
</script>
