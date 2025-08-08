<template>
  <div class="p-4 text-center text-gray-500">
    {{ message }}
  </div>
</template>

<script setup>
defineProps({
  message: {
    type: String,
    default: 'Aucun élément trouvé'
  }
})
</script>
