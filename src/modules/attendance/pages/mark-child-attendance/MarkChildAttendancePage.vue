<script setup lang="ts">
import { computed, onMounted } from 'vue'

import { IconCheck, IconDeviceFloppy, IconLoader2, IconX } from '@tabler/icons-vue'

import { useChildrenAttendance } from '@/modules/attendance/hooks/useChildrenAttendance'
import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { initials } from '@/shared/helpers/date'
import type { EstadoAsistencia } from '@/shared/interfaces/api'

const {
  salones,
  selectedSalonId,
  children,
  estados,
  loadingChildren,
  saving,
  savedMessage,
  errorMessage,
  total,
  presentes,
  ausentes,
  loadSalones,
  onSalonChange,
  setEstado,
  save,
} = useChildrenAttendance()

const salonOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Seleccionar salón' },
  ...salones.value.map((s) => ({
    value: String(s.id),
    label: `${s.nombre} • ${s.turno === 'MANANA' ? 'Mañana' : 'Tarde'}`,
  })),
])

function estadoLabel(estado?: EstadoAsistencia): string {
  const labels: Record<EstadoAsistencia, string> = {
    ASISTIO: 'Asistió',
    TARDANZA: 'Tardanza',
    FALTA: 'Falta',
    JUSTIFICADO: 'Justificado',
  }
  return estado ? labels[estado] : 'Sin marcar'
}

function estadoBadge(estado?: EstadoAsistencia): string {
  switch (estado) {
    case 'ASISTIO':
      return 'bg-green-100 text-green-700'
    case 'TARDANZA':
      return 'bg-yellow-100 text-yellow-700'
    case 'FALTA':
      return 'bg-red-100 text-red-600'
    case 'JUSTIFICADO':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-gray-100 text-gray-500'
  }
}

onMounted(loadSalones)
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <!-- Header -->
    <header class="bg-[#285647] p-4 shadow-md">
      <div class="flex items-center">
        <router-link to="/attendance" class="mr-3 text-white"> ← </router-link>
        <div>
          <h1 class="text-xl font-bold text-white">Asistencia Niños</h1>
          <p class="text-sm text-white/80">Marcar asistencia diaria</p>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="p-4">
      <!-- Selector de salón -->
      <div class="mb-4">
        <AppSelect
          v-model="selectedSalonId"
          :options="salonOptions"
          placeholder="Seleccionar salón"
          @update:model-value="onSalonChange"
        />
      </div>

      <p
        v-if="errorMessage"
        class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
      >
        {{ errorMessage }}
      </p>
      <p
        v-if="savedMessage"
        class="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-600"
      >
        {{ savedMessage }}
      </p>

      <!-- Resumen -->
      <div v-if="children.length > 0" class="mb-4 flex gap-3">
        <div class="flex-1 rounded-xl bg-green-50 p-3 text-center">
          <p class="text-lg font-bold text-green-600">{{ presentes }}</p>
          <p class="text-sm text-gray-500">Presentes</p>
        </div>
        <div class="flex-1 rounded-xl bg-red-50 p-3 text-center">
          <p class="text-lg font-bold text-red-500">{{ ausentes }}</p>
          <p class="text-sm text-gray-500">Ausentes</p>
        </div>
        <div class="flex-1 rounded-xl bg-gray-100 p-3 text-center">
          <p class="text-lg font-bold text-gray-700">{{ total }}</p>
          <p class="text-sm text-gray-500">Total</p>
        </div>
      </div>

      <!-- Estados -->
      <p v-if="loadingChildren" class="py-8 text-center text-gray-500">Cargando niños...</p>
      <p v-else-if="!selectedSalonId" class="py-8 text-center text-gray-500">
        Selecciona un salón para ver los niños
      </p>
      <p
        v-else-if="children.length === 0"
        class="py-8 text-center text-gray-500"
      >
        Este salón no tiene niños registrados.
      </p>

      <!-- Lista de niños -->
      <div v-else class="space-y-3">
        <div
          v-for="nino in children"
          :key="nino.id"
          class="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm"
        >
          <div class="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
            <span class="label text-primary">{{ initials(nino.nombres, nino.apellidos) }}</span>
          </div>
          <div class="flex-1">
            <h3 class="label font-medium text-gray-800">
              {{ nino.nombres }} {{ nino.apellidos }}
            </h3>
            <p class="small text-gray-400">DNI: {{ nino.dni }}</p>
          </div>
          <span class="rounded-full px-3 py-1 text-xs font-medium" :class="estadoBadge(estados[nino.id])">
            {{ estadoLabel(estados[nino.id]) }}
          </span>
          <button
            class="flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
            :class="
              estados[nino.id] === 'FALTA'
                ? 'border-2 border-gray-200 bg-gray-50 text-gray-400'
                : 'bg-green-500 text-white'
            "
            @click="setEstado(nino.id, estados[nino.id] === 'FALTA' ? 'ASISTIO' : 'FALTA')"
          >
            <IconX v-if="estados[nino.id] === 'FALTA'" class="h-5 w-5" />
            <IconCheck v-else class="h-5 w-5" />
          </button>
        </div>
      </div>

      <!-- Botón guardar -->
      <div v-if="children.length > 0" class="mt-6">
        <button
          @click="save"
          :disabled="saving"
          class="w-full rounded-xl bg-[#285647] px-4 py-3 font-semibold text-white transition-colors hover:bg-[#1c4035] disabled:cursor-not-allowed disabled:opacity-70"
        >
          <IconLoader2 v-if="saving" class="mr-2 inline h-5 w-5 animate-spin" />
          <IconDeviceFloppy v-else class="mr-2 inline h-5 w-5" />
          {{ saving ? 'Guardando...' : 'Guardar Asistencia' }}
        </button>
      </div>
    </main>
  </div>
</template>
