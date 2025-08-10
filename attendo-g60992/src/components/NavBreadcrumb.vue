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
          v-if="crumb.path && index < breadcrumbs.length - 1"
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

// Construit intelligemment le breadcrumb basé sur l'URL
const breadcrumbs = computed(() => {
  const path = route.path
  const breadcrumbs = []

  // Analyser l'URL pour construire le breadcrumb
  if (path.startsWith('/sessions')) {
    breadcrumbs.push({ name: 'sessions', path: '/sessions' })

    if (path.includes('/sessions/') && !path.includes('/ue/')) {
      // /sessions/:id
      breadcrumbs.push({ name: 'session', path: null })
    }

    if (path.includes('/ue/')) {
      // /sessions/:sessionId/ue/:ueId
      const sessionId = route.params.sessionId
      breadcrumbs.push({ name: 'session', path: `/sessions/${sessionId}` })

      const ueId = route.params.ueId
      breadcrumbs.push({ name: 'ue', path: `/sessions/${sessionId}/ue/${ueId}` })
    }

    if (path.includes('/event/') && !path.includes('/room/')) {
      // /sessions/:sessionId/ue/:ueId/event/:eventId
      const sessionId = route.params.sessionId
      const ueId = route.params.ueId
      const eventId = route.params.eventId
      breadcrumbs.push({ name: 'épreuve', path: `/sessions/${sessionId}/ue/${ueId}/event/${eventId}` })
    }

    if (path.includes('/room/')) {
      // /sessions/:sessionId/ue/:ueId/event/:eventId/room/:roomId
      const sessionId = route.params.sessionId
      const ueId = route.params.ueId
      const eventId = route.params.eventId
      breadcrumbs.push({ name: 'épreuve', path: `/sessions/${sessionId}/ue/${ueId}/event/${eventId}` })
      breadcrumbs.push({ name: 'local', path: null })
    }
  }

  if (path === '/apropos') {
    breadcrumbs.push({ name: 'À propos', path: null })
  }

  return breadcrumbs
})
</script>
