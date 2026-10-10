<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import {
  IconArrowLeft,
  IconCalendar,
  IconClock,
  IconId,
  IconSchool,
  IconUser,
} from '@tabler/icons-vue'

import { formatDateLong, initials } from '@/shared/helpers/date'
import type { Nino, Salon } from '@/shared/interfaces/api'
import { buscarNinos } from '@/shared/services/matricula.service'
import { getSalones } from '@/shared/services/salon.service'

const route = useRoute()

const nino = ref<Nino | null>(null)
const salones = ref<Salon[]>([])
const loading = ref(true)
const error = ref('')

const salon = computed(() => {
  if (nino.value?.salonId == null) return null
  return salones.value.find((s) => s.id === nino.value?.salonId) ?? null
})

const turnoLabel = computed(() => {
  if (!salon.value) return 'Sin salón asignado'
  return salon.value.turno === 'MANANA' ? 'Mañana (7:00 AM - 12:00 PM)' : 'Tarde (1:00 PM - 6:00 PM)'
})

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    const [todos, salonesData] = await Promise.all([buscarNinos(''), getSalones()])
    salones.value = salonesData
    nino.value = todos.find((n) => n.id === id) ?? null
    if (!nino.value) error.value = 'No se encontró el alumno solicitado.'
  } catch {
    error.value = 'No se pudo cargar la información del alumno.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-24">
    <!-- Header -->
    <header class="from-primary to-primary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center gap-4">
          <router-link
            to="/enrollments"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <IconArrowLeft class="h-5 w-5" />
          </router-link>
          <div>
            <h1 class="h2-hero-white text-2xl font-bold text-white">Detalle del Alumno</h1>
            <p class="span-white mt-1 text-white/70">Información de matrícula</p>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="mx-auto -mt-4 max-w-7xl px-4">
      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando...</p>
      <p
        v-else-if="error"
        class="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
      >
        {{ error }}
      </p>

      <div v-else-if="nino" class="rounded-2xl bg-white p-6 shadow-sm">
        <!-- Avatar y nombre -->
        <div class="mb-6 flex items-center gap-4">
          <div class="bg-primary/10 flex h-16 w-16 items-center justify-center rounded-full">
            <span class="h3-card text-primary">{{ initials(nino.nombres, nino.apellidos) }}</span>
          </div>
          <div>
            <h2 class="h4 text-gray-800">{{ nino.nombres }} {{ nino.apellidos }}</h2>
            <p class="small text-gray-500">DNI: {{ nino.dni }}</p>
          </div>
        </div>

        <!-- Datos del niño -->
        <div class="space-y-4">
          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconUser class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Nombre completo</p>
              <p class="label font-medium text-gray-800">
                {{ nino.nombres }} {{ nino.apellidos }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconId class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">DNI del niño</p>
              <p class="label font-medium text-gray-800">{{ nino.dni }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconCalendar class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Fecha de nacimiento</p>
              <p class="label font-medium text-gray-800">
                {{ formatDateLong(nino.fechaNacimiento) }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconClock class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Turno</p>
              <p class="label font-medium text-gray-800">{{ turnoLabel }}</p>
            </div>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconSchool class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Salón</p>
              <p class="label font-medium text-gray-800">
                {{ salon ? salon.nombre : 'Sin salón asignado' }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
            <IconUser class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Apoderado</p>
              <p class="label font-medium text-gray-800">ID de apoderado: {{ nino.apoderadoId }}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
