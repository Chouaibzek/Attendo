<template>
  <div 
    class="bg-white rounded-lg shadow-md p-4 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
    @click="$emit('click', room)"
  >
    <div class="flex items-center justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">{{ room.name }}</h3>
        <p class="text-sm text-gray-600">Capacité: {{ room.capacity }} places</p>
        <p v-if="room.location" class="text-sm text-gray-500">{{ room.location }}</p>
      </div>
      <div class="text-right">
        <span 
          class="inline-block px-2 py-1 text-xs rounded-full"
          :class="statusClass"
        >
          {{ statusText }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// Props
const props = defineProps({
  room: {
    type: Object,
    required: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
})

// Émissions
defineEmits(['click'])

// Computed
const statusClass = computed(() => {
  return props.isAvailable 
    ? 'bg-green-100 text-green-800' 
    : 'bg-red-100 text-red-800'
})

const statusText = computed(() => {
  return props.isAvailable ? 'Disponible' : 'Occupée'
})
</script>