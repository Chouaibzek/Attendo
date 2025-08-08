<template>
  <div class="w-48 h-48 bg-gray-100 rounded-md shadow-md flex flex-col items-center justify-center hover:bg-gray-50 transition-colors">
    <router-link :to="to" class="text-gray-700 font-medium text-lg">
      {{ label }}
    </router-link>
  </div>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  to: {
    type: String,
    required: true
  }
})
</script>
