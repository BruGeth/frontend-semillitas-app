<template>
  <div class="min-h-screen bg-gray-50 pb-24">
    <!-- Header -->
    <header class="from-secondary to-secondary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="h2-hero-white text-2xl font-bold text-white">Asistencia</h1>
          <p class="span-white mt-1 text-white/70">Marcar asistencia diaria</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <router-link
            to="/attendance/history"
            class="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            <IconHistory class="h-4 w-4" />
            Historial docente
          </router-link>
          <router-link
            v-if="authStore.permissions.canViewReport"
            to="/attendance/report"
            class="flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/25"
          >
            <IconChartBar class="h-4 w-4" />
            Reporte general
          </router-link>
        </div>
      </div>
    </header>

    <!-- Tabs -->
    <div class="mx-auto -mt-4 max-w-7xl px-4">
      <div class="mb-6 flex rounded-xl bg-white p-1 shadow-sm">
        <button
          @click="activeTab = 'own'"
          class="flex-1 rounded-lg py-3 text-sm font-semibold transition-all"
          :class="
            activeTab === 'own'
              ? 'bg-secondary text-white shadow'
              : 'text-gray-500 hover:text-gray-700'
          "
        >
          Mi Asistencia
        </button>
        <button
          v-if="authStore.permissions.canMarkChildAttendance"
          @click="activeTab = 'children'"
          class="flex-1 rounded-lg py-3 text-sm font-semibold transition-all"
          :class="
            activeTab === 'children'
              ? 'bg-secondary text-white shadow'
              : 'text-gray-500 hover:text-gray-700'
          "
        >
          Asistencia Niños
        </button>
      </div>
    </div>

    <!-- Contenido principal -->
    <main class="mx-auto max-w-7xl px-4">
      <!-- Tab: Mi Asistencia -->
      <div v-if="activeTab === 'own'">
        <!-- Hora actual -->
        <div class="mb-6 rounded-2xl bg-white p-6 text-center shadow-sm">
          <p class="small mb-1 text-gray-400">Hora actual</p>
          <p class="display text-4xl font-bold text-gray-800">{{ now }}</p>
          <p class="label text-secondary mt-2">
            Turno: {{ now < '12:00' ? 'Mañana' : 'Tarde' }} • {{ todayLabel }}
          </p>
        </div>

        <p
          v-if="ownError"
          class="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
        >
          {{ ownError }}
        </p>
        <p
          v-if="ownSuccess"
          class="mb-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-600"
        >
          {{ ownSuccess }}
        </p>

        <!-- Botones de marcar -->
        <div class="mb-6 grid grid-cols-2 gap-4">
          <!-- Marcar Entrada -->
          <button
            @click="markEntrada"
            :disabled="!!miHoy?.horaEntrada || ownSaving"
            class="border-primary bg-primary/5 hover:bg-primary flex flex-col items-center rounded-2xl border-2 p-6 transition-all hover:text-white disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-primary/5 disabled:hover:text-inherit"
          >
            <IconLogin class="text-primary mb-3 h-12 w-12" />
            <span class="h5 text-primary">Entrada</span>
            <span class="small text-gray-400">
              {{ miHoy?.horaEntrada ? formatTime(miHoy.horaEntrada) : '07:00 AM' }}
            </span>
          </button>

          <!-- Marcar Salida -->
          <button
            @click="markSalida"
            :disabled="!miHoy?.horaEntrada || !!miHoy?.horaSalida || ownSaving"
            class="hover:border-secondary hover:bg-secondary/5 flex flex-col items-center rounded-2xl border-2 border-gray-200 bg-gray-50 p-6 transition-all disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IconLogout class="mb-3 h-12 w-12 text-gray-400" />
            <span class="h5 text-gray-400">Salida</span>
            <span class="small text-gray-400">
              {{ miHoy?.horaSalida ? formatTime(miHoy.horaSalida) : '12:00 PM' }}
            </span>
          </button>
        </div>

        <!-- Último registro -->
        <div class="rounded-2xl bg-white p-4 shadow-sm">
          <div class="flex items-center gap-3">
            <div
              class="flex h-10 w-10 items-center justify-center rounded-xl"
              :class="miHoy?.horaEntrada ? 'bg-green-100' : 'bg-gray-100'"
            >
              <IconCheck
                v-if="miHoy?.horaEntrada"
                class="h-5 w-5 text-green-600"
              />
              <IconClock v-else class="h-5 w-5 text-gray-400" />
            </div>
            <div class="flex-1">
              <p class="label font-medium text-gray-800">Registro de hoy</p>
              <p class="small text-gray-500">
                <template v-if="miHoy?.horaEntrada">
                  Entrada: {{ formatTime(miHoy.horaEntrada) }} • Salida:
                  {{ formatTime(miHoy.horaSalida) }}
                </template>
                <template v-else>Aún no has marcado tu entrada.</template>
              </p>
            </div>
            <span
              v-if="miHoy?.horaEntrada"
              class="rounded-full px-3 py-1 text-xs font-medium"
              :class="
                miHoy.horaEntrada <= '08:00'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
              "
            >
              {{ miHoy.horaEntrada <= '08:00' ? 'Puntual' : 'Tardanza' }}
            </span>
          </div>
        </div>
      </div>

      <!-- Tab: Asistencia Niños -->
      <div v-if="activeTab === 'children'">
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
        <div class="mb-4 flex gap-3">
          <div class="flex-1 rounded-xl bg-green-50 p-3 text-center">
            <p class="display text-lg font-bold text-green-600">{{ presentes }}</p>
            <p class="small text-gray-500">Presentes</p>
          </div>
          <div class="flex-1 rounded-xl bg-red-50 p-3 text-center">
            <p class="display text-lg font-bold text-red-500">{{ ausentes }}</p>
            <p class="small text-gray-500">Ausentes</p>
          </div>
          <div class="flex-1 rounded-xl bg-gray-100 p-3 text-center">
            <p class="display text-lg font-bold text-gray-700">{{ total }}</p>
            <p class="small text-gray-500">Total</p>
          </div>
        </div>

        <p v-if="loadingChildren" class="py-8 text-center text-gray-500">Cargando niños...</p>
        <p
          v-else-if="selectedSalonId && children.length === 0"
          class="py-8 text-center text-gray-500"
        >
          Este salón no tiene niños registrados.
        </p>
        <p v-else-if="!selectedSalonId" class="py-8 text-center text-gray-500">
          Selecciona un salón para ver los niños
        </p>

        <!-- Lista de niños -->
        <div v-else class="space-y-3">
          <div
            v-for="nino in children"
            :key="nino.id"
            class="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div class="flex items-center gap-3.5">
              <div class="bg-primary/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                <span class="label text-primary">{{ initials(nino.nombres, nino.apellidos) }}</span>
              </div>
              <div>
                <h3 class="label font-medium text-gray-800">
                  {{ nino.nombres }} {{ nino.apellidos }}
                </h3>
                <p class="small text-gray-400">DNI: {{ nino.dni }}</p>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
              <span
                class="rounded-full px-3 py-1 text-xs font-medium"
                :class="estadoBadge(estados[nino.id])"
              >
                {{ estadoLabel(estados[nino.id]) }}
              </span>
              <AttendanceStatusSelector
                :model-value="estados[nino.id]"
                @update:model-value="setEstado(nino.id, $event)"
              />
            </div>
          </div>
        </div>

        <!-- Botón guardar -->
        <div v-if="children.length > 0" class="mt-6">
          <button
            @click="save"
            :disabled="saving"
            class="bg-secondary hover:bg-secondary-dark flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
          >
            <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
            <IconDeviceFloppy v-else class="h-5 w-5" />
            {{ saving ? 'Guardando...' : 'Guardar Asistencia' }}
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import {
  IconChartBar,
  IconClock,
  IconDeviceFloppy,
  IconHistory,
  IconLoader2,
  IconLogin,
  IconLogout,
} from '@tabler/icons-vue'

import AttendanceStatusSelector from '@/modules/attendance/components/AttendanceStatusSelector.vue'
import { useChildrenAttendance } from '@/modules/attendance/hooks/useChildrenAttendance'
import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { formatTime, initials, nowHHMM, todayISO } from '@/shared/helpers/date'
import type { EstadoAsistencia } from '@/shared/interfaces/api'
import {
  getMiAsistenciaHoy,
  marcarAsistenciaDocente,
} from '@/shared/services/asistencia.service'
import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
const activeTab = ref<'own' | 'children'>('own')

// ============================================
// Tab: Mi Asistencia
// ============================================
const miHoy = ref<{ horaEntrada: string | null; horaSalida: string | null } | null>(null)
const now = ref(nowHHMM())
const ownSaving = ref(false)
const ownError = ref('')
const ownSuccess = ref('')

const todayLabel = new Date().toLocaleDateString('es-PE', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

let timer: ReturnType<typeof setInterval>

async function loadMiHoy() {
  try {
    miHoy.value = await getMiAsistenciaHoy()
  } catch {
    ownError.value = 'No se pudo consultar tu asistencia de hoy.'
  }
}

async function markEntrada() {
  ownSaving.value = true
  ownError.value = ''
  ownSuccess.value = ''
  try {
    await marcarAsistenciaDocente({ fecha: todayISO(), horaEntrada: nowHHMM() })
    ownSuccess.value = 'Entrada registrada.'
    await loadMiHoy()
  } catch {
    ownError.value = 'No se pudo registrar la entrada.'
  } finally {
    ownSaving.value = false
  }
}

async function markSalida() {
  ownSaving.value = true
  ownError.value = ''
  ownSuccess.value = ''
  try {
    await marcarAsistenciaDocente({ fecha: todayISO(), horaSalida: nowHHMM() })
    ownSuccess.value = 'Salida registrada.'
    await loadMiHoy()
  } catch {
    ownError.value = 'No se pudo registrar la salida.'
  } finally {
    ownSaving.value = false
  }
}

onMounted(() => {
  loadMiHoy()
  timer = setInterval(() => {
    now.value = nowHHMM()
  }, 1000)
})

onBeforeUnmount(() => clearInterval(timer))

// ============================================
// Tab: Asistencia Niños
// ============================================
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

if (authStore.permissions.canMarkChildAttendance) {
  loadSalones()
}
</script>
