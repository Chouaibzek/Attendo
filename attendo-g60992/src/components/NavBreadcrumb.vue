<template>
  <nav aria-label="Breadcrumb" class="bg-white py-2 px-4">
    <ol class="flex items-center space-x-1 text-sm">
      <li>
        <router-link to="/" class="text-blue-400 hover:text-blue-600 no-underline">
          Accueil
        </router-link>
      </li>
      <li v-for="(crumb, index) in breadcrumbs" :key="index" class="flex items-center">
        <span class="text-gray-400 mx-1">&gt;</span>
        <router-link
          v-if="crumb.path"
          :to="crumb.path"
          class="text-blue-400 hover:text-blue-600 no-underline"
        >
          {{ crumb.name.toLowerCase() }}
        </router-link>
        <span v-else class="text-blue-400 font-normal">
          {{ crumb.name.toLowerCase() }}
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

// Calcule les breadcrumbs en fonction de la route actuelle
const breadcrumbs = computed(() => {
  // On récupère les métadonnées des routes parentes
  const matched = route.matched.filter(record => record.meta.breadcrumb)

  return matched.map(record => {
    const name = typeof record.meta.breadcrumb === 'function'
      ? record.meta.breadcrumb(route)
      : record.meta.breadcrumb

    return {
      name,
      path: record.path
    }
  })
})
</script>
