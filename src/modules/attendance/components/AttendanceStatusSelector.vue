<script setup lang="ts">
import type { EstadoAsistencia } from '@/shared/interfaces/api'

defineProps<{
  modelValue?: EstadoAsistencia
}>()

const emit = defineEmits<{
  'update:modelValue': [estado: EstadoAsistencia]
}>()

const options: { value: EstadoAsistencia; label: string; activeClass: string }[] = [
  { value: 'ASISTIO', label: 'Asistió', activeClass: 'bg-green-600 text-white border-green-600' },
  {
    value: 'TARDANZA',
    label: 'Tardanza',
    activeClass: 'bg-yellow-500 text-white border-yellow-500',
  },
  { value: 'FALTA', label: 'Falta', activeClass: 'bg-red-600 text-white border-red-600' },
  {
    value: 'JUSTIFICADO',
    label: 'Justificado',
    activeClass: 'bg-blue-600 text-white border-blue-600',
  },
]
</script>

<template>
  <div class="flex flex-wrap gap-1.5" role="group" aria-label="Estado de asistencia">
    <button
      v-for="opt in options"
      :key="opt.value"
      type="button"
      class="rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors"
      :class="
        modelValue === opt.value
          ? opt.activeClass
          : 'border-[#cbd8ce] bg-white text-gray-600 hover:bg-gray-50'
      "
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
