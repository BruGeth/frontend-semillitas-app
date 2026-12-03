<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { IconSearch } from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { formatTime, initials, todayISO } from '@/shared/helpers/date'
import type { Asistencia, EstadoAsistencia, Salon } from '@/shared/interfaces/api'
import { getAsistenciasPorSalon } from '@/shared/services/asistencia.service'
import { getSalones } from '@/shared/services/salon.service'

const salones = ref<Salon[]>([])
const selectedSalonId = ref('')
const fecha = ref(todayISO())
const asistencias = ref<Asistencia[]>([])
const loading = ref(false)
const error = ref('')

const salonOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Seleccionar salón' },
  ...salones.value.map((s) => ({
    value: String(s.id),
    label: `${s.nombre} • ${s.turno === 'MANANA' ? 'Mañana' : 'Tarde'}`,
  })),
])

const total = computed(() => asistencias.value.length)
const presentes = computed(
  () => asistencias.value.filter((a) => a.estado !== 'FALTA').length,
)
const faltas = computed(() => asistencias.value.filter((a) => a.estado === 'FALTA').length)
const tardanzas = computed(
  () => asistencias.value.filter((a) => a.estado === 'TARDANZA').length,
)

function estadoLabel(estado: EstadoAsistencia): string {
  const labels: Record<EstadoAsistencia, string> = {
    ASISTIO: 'Asistió',
    TARDANZA: 'Tardanza',
    FALTA: 'Falta',
    JUSTIFICADO: 'Justificado',
  }
  return labels[estado]
}

function estadoBadge(estado: EstadoAsistencia): string {
  switch (estado) {
    case 'ASISTIO':
      return 'bg-green-100 text-green-700'
    case 'TARDANZA':
      return 'bg-yellow-100 text-yellow-700'
    case 'FALTA':
      return 'bg-red-100 text-red-600'
    case 'JUSTIFICADO':
      return 'bg-blue-100 text-blue-700'
  }
}

async function loadReport() {
  if (!selectedSalonId.value) {
    asistencias.value = []
    return
  }
  loading.value = true
  error.value = ''
  try {
    asistencias.value = await getAsistenciasPorSalon(Number(selectedSalonId.value), fecha.value)
  } catch {
    error.value = 'No se pudo cargar el reporte.'
  } finally {
    loading.value = false
  }
}

watch([selectedSalonId, fecha], loadReport)

onMounted(async () => {
  try {
    salones.value = await getSalones()
  } catch {
    error.value = 'No se pudieron cargar los salones.'
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-20">
    <!-- Header -->
    <header class="bg-[#285647] p-4 shadow-md">
      <div class="flex items-center">
        <router-link to="/attendance" class="mr-3 text-white"> ← </router-link>
        <div>
          <h1 class="text-xl font-bold text-white">Reporte de Asistencia</h1>
          <p class="text-sm text-white/80">Asistencia diaria por salón</p>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="p-4">
      <!-- Filtros -->
      <div class="mb-4 space-y-3">
        <AppSelect v-model="selectedSalonId" :options="salonOptions" placeholder="Seleccionar salón" />
        <input
          v-model="fecha"
          type="date"
          class="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-[#285647] focus:outline-none"
        />
      </div>

      <p v-if="error" class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
        {{ error }}
      </p>
      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando reporte...</p>

      <!-- Resumen -->
      <div v-if="!loading && selectedSalonId" class="mb-4 flex gap-3">
        <div class="flex-1 rounded-xl bg-green-50 p-3 text-center">
          <p class="text-lg font-bold text-green-600">{{ presentes }}</p>
          <p class="text-sm text-gray-500">Presentes</p>
        </div>
        <div class="flex-1 rounded-xl bg-yellow-50 p-3 text-center">
          <p class="text-lg font-bold text-yellow-600">{{ tardanzas }}</p>
          <p class="text-sm text-gray-500">Tardanzas</p>
        </div>
        <div class="flex-1 rounded-xl bg-red-50 p-3 text-center">
          <p class="text-lg font-bold text-red-500">{{ faltas }}</p>
          <p class="text-sm text-gray-500">Faltas</p>
        </div>
        <div class="flex-1 rounded-xl bg-gray-100 p-3 text-center">
          <p class="text-lg font-bold text-gray-700">{{ total }}</p>
          <p class="text-sm text-gray-500">Total</p>
        </div>
      </div>

      <!-- Tabla de asistencia -->
      <div v-if="!loading" class="overflow-x-auto rounded-xl bg-white shadow-sm">
        <table class="w-full">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50">
              <th class="px-4 py-3 text-left text-sm font-medium text-gray-600">Niño</th>
              <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">Hora</th>
              <th class="px-4 py-3 text-center text-sm font-medium text-gray-600">Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!selectedSalonId">
              <td colspan="3" class="px-4 py-8 text-center text-gray-500">
                Selecciona un salón y una fecha para ver el reporte
              </td>
            </tr>
            <tr v-else-if="asistencias.length === 0">
              <td colspan="3" class="px-4 py-8 text-center text-gray-500">
                No hay asistencias registradas para esta fecha
              </td>
            </tr>
            <tr
              v-for="a in asistencias"
              :key="a.id"
              class="border-b border-gray-100 last:border-0"
            >
              <td class="px-4 py-3">
                <div class="flex items-center gap-3">
                  <div class="bg-primary/10 flex h-9 w-9 items-center justify-center rounded-full">
                    <span class="label text-primary">
                      {{ initials(a.nino.nombres, a.nino.apellidos) }}
                    </span>
                  </div>
                  <div>
                    <p class="label font-medium text-gray-800">
                      {{ a.nino.nombres }} {{ a.nino.apellidos }}
                    </p>
                    <p class="small text-gray-400">DNI: {{ a.nino.dni }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="small text-gray-600">{{ formatTime(a.hora) }}</span>
              </td>
              <td class="px-4 py-3 text-center">
                <span class="rounded-full px-3 py-1 text-xs font-medium" :class="estadoBadge(a.estado)">
                  {{ estadoLabel(a.estado) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="!loading && !selectedSalonId" class="rounded-xl bg-white py-10 text-center shadow-sm">
        <IconSearch class="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p class="text-gray-500">Selecciona un salón para generar el reporte</p>
      </div>
    </main>
  </div>
</template>
