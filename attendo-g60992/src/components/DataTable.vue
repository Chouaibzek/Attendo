<template>
  <table class="min-w-full divide-y divide-gray-200">
    <thead class="bg-gray-50">
      <tr>
        <th v-for="(header, index) in headers" :key="index" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          {{ header }}
        </th>
        <th v-if="showActions" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Actions
        </th>
      </tr>
    </thead>
    <tbody class="bg-white divide-y divide-gray-200">
      <tr v-for="(item, rowIndex) in items" :key="rowIndex" class="hover:bg-gray-50">
        <td v-for="(attr, colIndex) in attributes" :key="colIndex" class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {{ item[attr] }}
        </td>
        <td v-if="showActions" class="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <slot name="actions" :item="item"></slot>
        </td>
      </tr>
      <tr v-if="items.length === 0">
        <td :colspan="showActions ? headers.length + 1 : headers.length" class="px-6 py-4 text-center text-sm text-gray-500">
          Aucune donnée disponible
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  // Entêtes de la table
  headers: {
    type: Array,
    required: true
  },
  // Données à afficher (array d'objets)
  items: {
    type: Array,
    required: true
  },
  // Attributs des objets à afficher dans la table
  attributes: {
    type: Array,
    required: true
  },
  // Afficher la colonne d'actions
  showActions: {
    type: Boolean,
    default: false
  }
})
</script>
