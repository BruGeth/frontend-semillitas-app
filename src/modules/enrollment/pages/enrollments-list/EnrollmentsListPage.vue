<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { IconPlus, IconSchool, IconSearch } from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { initials } from '@/shared/helpers/date'
import type { Nino, Salon } from '@/shared/interfaces/api'
import { buscarNinos } from '@/shared/services/matricula.service'
import { getSalones } from '@/shared/services/salon.service'

const searchText = ref('')
const turnoFilter = ref('')
const ninos = ref<Nino[]>([])
const salones = ref<Salon[]>([])
const loading = ref(false)
const error = ref('')

const turnoOptions: AppSelectOption[] = [
  { value: '', label: 'Todos los turnos' },
  { value: 'MANANA', label: 'Mañana' },
  { value: 'TARDE', label: 'Tarde' },
]

const salonesMap = computed(() => {
  const map: Record<number, Salon> = {}
  for (const s of salones.value) map[s.id] = s
  return map
})

function turnoDe(nino: Nino): string {
  if (nino.salonId == null) return 'Sin salón'
  const salon = salonesMap.value[nino.salonId]
  if (!salon) return 'Sin salón'
  return salon.turno === 'MANANA' ? 'Mañana' : 'Tarde'
}

const ninosFiltrados = computed(() => {
  if (!turnoFilter.value) return ninos.value
  return ninos.value.filter((n) => {
    const salon = n.salonId != null ? salonesMap.value[n.salonId] : undefined
    return salon?.turno === turnoFilter.value
  })
})

const stats = computed(() => {
  let manana = 0
  let tarde = 0
  for (const n of ninos.value) {
    const salon = n.salonId != null ? salonesMap.value[n.salonId] : undefined
    if (salon?.turno === 'MANANA') manana++
    else if (salon?.turno === 'TARDE') tarde++
  }
  return { manana, tarde, total: ninos.value.length }
})

let debounce: ReturnType<typeof setTimeout>

async function loadNinos() {
  loading.value = true
  error.value = ''
  try {
    ninos.value = await buscarNinos(searchText.value.trim())
  } catch {
    error.value = 'No se pudo cargar la lista de niños.'
  } finally {
    loading.value = false
  }
}

watch(searchText, () => {
  clearTimeout(debounce)
  debounce = setTimeout(loadNinos, 350)
})

onMounted(async () => {
  loadNinos()
  try {
    salones.value = await getSalones()
  } catch {
    /* la lista igual se muestra con "Sin salón" */
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-24">
    <!-- Header -->
    <header class="from-primary to-primary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <h1 class="h1-white">Matrícula</h1>
            <p class="lead2-white mt-1 text-white/80">Listado de alumnos</p>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <router-link
              to="/salones"
              class="flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-4 py-2.5 font-semibold text-white transition-all hover:bg-white/25"
            >
              <IconSchool class="h-5 w-5" />
              Salones
            </router-link>
            <router-link
              to="/enrollments/create"
              class="text-primary flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold shadow-lg transition-all hover:shadow-xl"
            >
              <IconPlus class="h-5 w-5" />
              Nueva
            </router-link>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="mx-auto -mt-4 max-w-7xl px-4">
      <!-- Buscador y filtros -->
      <div class="mb-6 space-y-3">
        <!-- Buscador -->
        <div class="relative">
          <IconSearch class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            v-model="searchText"
            type="text"
            placeholder="Buscar por nombre o DNI..."
            class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-white py-3 pr-4 pl-12 text-gray-800 shadow-sm transition-colors focus:ring-2 focus:outline-none"
          />
        </div>

        <!-- Filtros -->
        <div class="flex flex-col gap-3 sm:flex-row">
          <AppSelect
            v-model="turnoFilter"
            class="flex-1"
            :options="turnoOptions"
            placeholder="Todos los turnos"
          />
        </div>
      </div>

      <!-- Estadísticas rápidas -->
      <div class="mb-6 flex gap-3">
        <div class="bg-primary/10 flex-1 rounded-xl p-3 text-center">
          <h4 class="h4 text-primary">{{ stats.manana }}</h4>
          <p class="mt-1 text-gray-500">Mañana</p>
        </div>
        <div class="bg-secondary/10 flex-1 rounded-xl p-3 text-center">
          <h4 class="h4 text-secondary">{{ stats.tarde }}</h4>
          <p class="mt-1 text-gray-500">Tarde</p>
        </div>
        <div class="flex-1 rounded-xl bg-gray-100 p-3 text-center">
          <h4 class="h4 text-gray-700">{{ stats.total }}</h4>
          <p class="mt-1 text-gray-500">Total</p>
        </div>
      </div>

      <p
        v-if="error"
        class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
      >
        {{ error }}
      </p>

      <!-- Lista de niños -->
      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando alumnos...</p>
      <p v-else-if="ninosFiltrados.length === 0" class="py-8 text-center text-gray-500">
        No se encontraron alumnos.
      </p>

      <div v-else class="space-y-3">
        <router-link
          v-for="nino in ninosFiltrados"
          :key="nino.id"
          :to="`/enrollments/${nino.id}`"
          class="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-md sm:flex-nowrap"
        >
          <div class="bg-primary/10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
            <span class="lead2 text-primary font-bold">{{ initials(nino.nombres, nino.apellidos) }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <h5 class="text-gray-800">{{ nino.nombres }} {{ nino.apellidos }}</h5>
            <p class="mt-1 text-gray-500">DNI: {{ nino.dni }} • Turno: {{ turnoDe(nino) }}</p>
          </div>
          <span
            class="h1-badge text-primary bg-primary/20 w-full rounded-full px-3 py-1 text-center sm:ml-auto sm:w-auto"
          >
            Alumno
          </span>
        </router-link>
      </div>
    </main>
  </div>
</template>
