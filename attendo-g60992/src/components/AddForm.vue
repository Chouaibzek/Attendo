<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-lg font-semibold text-gray-900 mb-4">{{ title }}</h2>

    <div class="flex items-center gap-2">
      <div class="border border-gray-300 px-4 py-2 bg-gray-100 rounded-l-md">
        {{ label }}
      </div>

      <!-- Input pour texte -->
      <Input
        v-if="inputType === 'input'"
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        :placeholder="placeholder"
        :disabled="loading"
        class="w-64"
      />

      <!-- Select pour options -->
      <Select
        v-else-if="inputType === 'select'"
        :model-value="modelValue"
        @update:model-value="$emit('update:modelValue', $event)"
        :options="options"
        :placeholder="placeholder"
        :disabled="loading"
        class="w-64"
      />

      <Button
        @click="$emit('submit')"
        :disabled="disabled || loading"
        :loading="loading"
        text="Ajouter"
        variant="add"
        class="rounded-r-md"
      />
    </div>
  </div>
</template>

<script setup>
import Input from './Input.vue'
import Select from './Select.vue'
import Button from './Button.vue'

defineProps({
  title: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  modelValue: {
    type: [String, Number],
    default: ''
  },
  inputType: {
    type: String,
    default: 'input',
    validator: (value) => ['input', 'select'].includes(value)
  },
  placeholder: {
    type: String,
    default: ''
  },
  options: {
    type: Array,
    default: () => []
  },
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

defineEmits(['update:modelValue', 'submit'])
</script>
