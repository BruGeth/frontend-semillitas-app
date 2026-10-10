<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { IconArrowLeft, IconClock, IconLogin, IconLogout } from '@tabler/icons-vue'

import type { AsistenciaDocente } from '@/shared/interfaces/api'
import { formatTime, todayISO } from '@/shared/helpers/date'
import { getMiAsistenciaHoy } from '@/shared/services/asistencia.service'

const miHoy = ref<AsistenciaDocente | null>(null)
const loading = ref(true)
const error = ref('')
const today = todayISO()

onMounted(async () => {
  try {
    miHoy.value = await getMiAsistenciaHoy()
  } catch {
    error.value = 'No se pudo cargar tu asistencia de hoy.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 pb-24">
    <!-- Header -->
    <header class="from-secondary to-secondary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center gap-4">
          <router-link
            to="/attendance"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <IconArrowLeft class="h-5 w-5" />
          </router-link>
          <div>
            <h1 class="h2-hero-white text-2xl font-bold text-white">Historial</h1>
            <p class="span-white mt-1 text-white/70">Mi asistencia de hoy</p>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="mx-auto -mt-4 max-w-7xl px-4">
      <p
        v-if="error"
        class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
      >
        {{ error }}
      </p>
      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando...</p>

      <!-- Registro de hoy -->
      <div v-else-if="miHoy" class="rounded-2xl bg-white p-4 shadow-sm">
        <div class="mb-2 flex items-center justify-between">
          <p class="label font-medium text-gray-800">Hoy • {{ today }}</p>
          <span
            class="rounded-full px-3 py-1 text-xs font-medium"
            :class="
              miHoy.horaEntrada && miHoy.horaEntrada <= '08:00'
                ? 'bg-green-100 text-green-700'
                : 'bg-yellow-100 text-yellow-700'
            "
          >
            {{ miHoy.horaEntrada && miHoy.horaEntrada <= '08:00' ? 'Puntual' : 'Tardanza' }}
          </span>
        </div>
        <div class="flex gap-6">
          <div class="flex items-center gap-2">
            <IconLogin
              class="h-4 w-4"
              :class="miHoy.horaEntrada ? 'text-green-500' : 'text-gray-300'"
            />
            <span class="small text-gray-600">
              {{ miHoy.horaEntrada ? formatTime(miHoy.horaEntrada) : 'Sin entrada' }}
            </span>
          </div>
          <div class="flex items-center gap-2">
            <IconLogout
              class="h-4 w-4"
              :class="miHoy.horaSalida ? 'text-secondary' : 'text-gray-300'"
            />
            <span class="small text-gray-600">
              {{ miHoy.horaSalida ? formatTime(miHoy.horaSalida) : 'Sin salida' }}
            </span>
          </div>
        </div>
      </div>

      <div v-else class="rounded-2xl bg-white p-8 text-center shadow-sm">
        <IconClock class="mx-auto mb-3 h-10 w-10 text-gray-300" />
        <p class="text-gray-500">Aún no has registrado asistencia hoy.</p>
        <router-link
          to="/attendance"
          class="bg-secondary mt-4 inline-block rounded-xl px-5 py-2.5 font-semibold text-white"
        >
          Marcar ahora
        </router-link>
      </div>

      <p class="small mt-4 rounded-xl bg-blue-50 px-4 py-3 text-blue-700">
        Nota: el backend aún no expone historial docente por mes, solo la asistencia del día.
      </p>
    </main>
  </div>
</template>
