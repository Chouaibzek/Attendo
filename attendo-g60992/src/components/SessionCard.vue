<template>
  <div class="p-4 hover:bg-gray-50">
    <router-link :to="to" class="text-blue-400 hover:text-blue-600 no-underline">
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
