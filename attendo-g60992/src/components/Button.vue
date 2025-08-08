<template>
  <button
    @click="$emit('click')"
    :disabled="disabled"
    :class="buttonClasses"
  >
    {{ loading ? loadingText : text }}
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: {
    type: String,
    required: true
  },
  loadingText: {
    type: String,
    default: 'En cours...'
  },
  disabled: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'add'].includes(value)
  }
})

defineEmits(['click'])

const buttonClasses = computed(() => {
  const baseClasses = 'py-2 px-4 border border-gray-300 rounded transition-colors'

  if (props.variant === 'add') {
    return `${baseClasses} bg-white text-gray-700 hover:bg-gray-50 ml-2`
  }

  return `${baseClasses} bg-white hover:bg-gray-50`
})
</script>
