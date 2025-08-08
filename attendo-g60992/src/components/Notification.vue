<template>
  <div v-if="message"
       :class="[
         'fixed bottom-4 right-4 px-4 py-2 rounded shadow-lg transition-opacity duration-300 flex items-center gap-2',
         type === 'success' ? 'bg-green-500 text-white' :
         type === 'error' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'
       ]">
    {{ message }}
    <button
      @click="$emit('close')"
      class="ml-2 text-white hover:text-gray-200 font-bold"
      aria-label="Fermer"
    >
      ×
    </button>
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'success',
    validator: (value) => ['success', 'error', 'warning', 'info'].includes(value)
  }
})

defineEmits(['close'])
</script>
