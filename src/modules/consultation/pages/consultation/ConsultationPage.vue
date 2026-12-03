<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import {
  IconAlertCircle,
  IconBook,
  IconCalendar,
  IconClipboard,
  IconClock,
  IconInfoCircle,
  IconMapPin,
  IconPhone,
  IconSchool,
  IconUser,
} from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { formatDateLong, formatTime, initials } from '@/shared/helpers/date'
import type {
  AsistenciaFamilia,
  EstadoAsistencia,
  EvaluacionItem,
  HijoFamilia,
} from '@/shared/interfaces/api'
import {
  getAsistenciasHijo,
  getEvaluacionesHijo,
  getMisHijos,
} from '@/shared/services/academico.service'

const hijos = ref<HijoFamilia[]>([])
const selectedHijoId = ref('')
const asistencias = ref<AsistenciaFamilia[]>([])
const evaluaciones = ref<EvaluacionItem[]>([])

const loadingHijos = ref(true)
const loadingDetalle = ref(false)
const errorMessage = ref('')

const hijoOptions = computed<AppSelectOption[]>(() =>
  hijos.value.map((h) => ({
    value: String(h.id),
    label: `${h.nombres} ${h.apellidos} (DNI: ${h.dni})`,
  })),
)

const hijoActual = computed(
  () => hijos.value.find((h) => String(h.id) === selectedHijoId.value) ?? null,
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

async function loadDetalleHijo() {
  if (!selectedHijoId.value) {
    asistencias.value = []
    evaluaciones.value = []
    return
  }

  loadingDetalle.value = true
  errorMessage.value = ''
  try {
    const id = Number(selectedHijoId.value)
    const [asistData, evalData] = await Promise.all([
      getAsistenciasHijo(id),
      getEvaluacionesHijo(id),
    ])
    asistencias.value = asistData
    evaluaciones.value = evalData
  } catch {
    errorMessage.value = 'No se pudo cargar la asistencia o evaluaciones del estudiante.'
  } finally {
    loadingDetalle.value = false
  }
}

watch(selectedHijoId, loadDetalleHijo)

onMounted(async () => {
  try {
    hijos.value = await getMisHijos()
    if (hijos.value.length > 0 && hijos.value[0]) {
      selectedHijoId.value = String(hijos.value[0].id)
    }
  } catch {
    errorMessage.value = 'No se pudo cargar la información familiar.'
  } finally {
    loadingHijos.value = false
  }
})
</script>

<template>
  <div class="min-h-screen pb-24">
    <!-- Header -->
    <header class="from-primary to-primary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <h1 class="h2-hero-white text-2xl font-bold text-white">Consulta Familiar</h1>
        <p class="span-white mt-1 text-white/80">
          Seguimiento escolar, asistencia y evaluaciones de tus hijos
        </p>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="mx-auto -mt-4 max-w-7xl space-y-5 px-4">
      <p
        v-if="errorMessage"
        role="alert"
        class="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
      >
        <IconAlertCircle class="h-5 w-5 shrink-0" />
        {{ errorMessage }}
      </p>

      <div v-if="loadingHijos" class="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm">
        Cargando información de tu familia...
      </div>

      <div
        v-else-if="hijos.length === 0"
        class="rounded-2xl bg-white p-8 text-center text-gray-500 shadow-sm"
      >
        Aún no hay estudiantes matriculados asociados a tu cuenta de apoderado.
      </div>

      <template v-else-if="hijoActual">
        <!-- Selector si tiene más de un hijo -->
        <div v-if="hijos.length > 1" class="rounded-2xl bg-white p-5 shadow-sm">
          <label class="label mb-2 block font-medium text-gray-700">Seleccionar hijo/a</label>
          <AppSelect
            v-model="selectedHijoId"
            :options="hijoOptions"
            placeholder="Seleccionar estudiante"
            :leading-icon="IconUser"
          />
        </div>

        <!-- Información del estudiante, salón y docente -->
        <section class="rounded-2xl bg-white p-6 shadow-sm">
          <p class="editorial-tag">ESTUDIANTE Y AULA ASIGNADA</p>
          <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-4">
              <div class="bg-primary/10 flex h-16 w-16 shrink-0 items-center justify-center rounded-full">
                <span class="h3-card text-primary">
                  {{ initials(hijoActual.nombres, hijoActual.apellidos) }}
                </span>
              </div>
              <div>
                <h2 class="h4 text-[#203d34]">
                  {{ hijoActual.nombres }} {{ hijoActual.apellidos }}
                </h2>
                <p class="small text-gray-500">
                  DNI: {{ hijoActual.dni }}
                  <span v-if="hijoActual.matriculaCodigo">
                    • {{ hijoActual.matriculaCodigo }}
                  </span>
                </p>
              </div>
            </div>

            <span class="rounded-full bg-[#e4efe6] px-3.5 py-1 text-xs font-bold text-[#203d34]">
              {{ hijoActual.matriculaEstado || 'PREINSCRITO' }}
            </span>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <IconSchool class="text-primary h-5 w-5 shrink-0" />
              <div>
                <p class="small text-gray-400">Salón</p>
                <p class="label font-medium text-gray-800">
                  {{ hijoActual.salonNombre || 'Pendiente de asignación' }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <IconClock class="text-secondary h-5 w-5 shrink-0" />
              <div>
                <p class="small text-gray-400">Turno</p>
                <p class="label font-medium text-gray-800">
                  {{
                    hijoActual.salonTurno === 'MANANA'
                      ? 'Mañana (7:00 AM - 12:00 PM)'
                      : hijoActual.salonTurno === 'TARDE'
                        ? 'Tarde (1:00 PM - 6:00 PM)'
                        : 'Por asignar'
                  }}
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <IconUser class="text-tertiary h-5 w-5 shrink-0" />
              <div>
                <p class="small text-gray-400">Docente</p>
                <p class="label font-medium text-gray-800">
                  {{ hijoActual.docenteNombre || 'Por asignar' }}
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Historial de asistencia real -->
        <section class="rounded-2xl bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="bg-secondary/10 flex h-11 w-11 items-center justify-center rounded-xl">
              <IconCalendar class="text-secondary h-6 w-6" />
            </div>
            <div>
              <h3 class="h5 text-[#203d34]">Asistencia registrada</h3>
              <p class="small text-gray-500">Historial diario reportado por el aula</p>
            </div>
          </div>

          <p v-if="loadingDetalle" class="py-4 text-sm text-gray-500">Cargando asistencia...</p>
          <p v-else-if="asistencias.length === 0" class="py-4 text-sm text-gray-500">
            Aún no hay registros de asistencia para este estudiante.
          </p>
          <div v-else class="space-y-2.5">
            <div
              v-for="a in asistencias"
              :key="a.id"
              class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dedfd5] bg-[#f8f5ee] px-4 py-3"
            >
              <div>
                <p class="text-sm font-semibold text-[#203d34] capitalize">
                  {{ formatDateLong(a.fecha) }}
                </p>
                <p class="text-xs text-gray-500">
                  {{ a.salonNombre || 'Salón' }} •
                  {{ a.turno === 'MANANA' ? 'Mañana' : 'Tarde' }} • Hora:
                  {{ formatTime(a.hora) }}
                </p>
              </div>
              <span
                class="rounded-full px-3 py-1 text-xs font-semibold"
                :class="estadoBadge(a.estado)"
              >
                {{ estadoLabel(a.estado) }}
              </span>
            </div>
          </div>
        </section>

        <!-- Evaluaciones reales -->
        <section class="rounded-2xl bg-white p-6 shadow-sm">
          <div class="mb-4 flex items-center gap-3">
            <div class="bg-tertiary/10 flex h-11 w-11 items-center justify-center rounded-xl">
              <IconClipboard class="text-tertiary h-6 w-6" />
            </div>
            <div>
              <h3 class="h5 text-[#203d34]">Evaluaciones académicas</h3>
              <p class="small text-gray-500">Logros registrados por el docente</p>
            </div>
          </div>

          <p v-if="loadingDetalle" class="py-4 text-sm text-gray-500">Cargando evaluaciones...</p>
          <p v-else-if="evaluaciones.length === 0" class="py-4 text-sm text-gray-500">
            Aún no hay evaluaciones registradas para este estudiante.
          </p>
          <div v-else class="space-y-3">
            <div
              v-for="ev in evaluaciones"
              :key="ev.id"
              class="rounded-xl border border-[#dedfd5] bg-[#f8f5ee] p-4"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <IconBook class="text-primary h-4 w-4" />
                  <span class="font-semibold text-[#203d34]">{{ ev.area }}</span>
                  <span class="text-xs text-gray-500">• {{ ev.periodo }}</span>
                </div>
                <span class="rounded-full bg-[#203d34] px-3 py-0.5 text-xs font-bold text-white">
                  {{ ev.calificacion }}
                </span>
              </div>
              <p v-if="ev.conclusion" class="mt-2 text-sm text-gray-700">
                {{ ev.conclusion }}
              </p>
              <p class="mt-2 text-xs text-gray-500">
                Docente: {{ ev.docenteNombre }} • {{ formatDateLong(ev.fecha) }}
              </p>
            </div>
          </div>
        </section>
      </template>

      <!-- Información General -->
      <div class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-2xl">
            <IconInfoCircle class="text-primary h-6 w-6" />
          </div>
          <div>
            <h3 class="h5 text-gray-800">Información del establecimiento</h3>
            <p class="small text-gray-500">IEI Semillitas del Saber</p>
          </div>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
          <div class="flex items-center gap-3">
            <IconMapPin class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Dirección</p>
              <p class="label font-medium text-gray-800">Av. Principal 123, Lima</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <IconPhone class="h-5 w-5 text-gray-400" />
            <div>
              <p class="small text-gray-400">Teléfono</p>
              <p class="label font-medium text-gray-800">(01) 234-5678</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
