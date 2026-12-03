<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconClock,
  IconDeviceFloppy,
  IconId,
  IconLoader2,
  IconPhone,
  IconSchool,
  IconUser,
} from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { formatDateLong, initials } from '@/shared/helpers/date'
import type { EstadoMatricula, NinoAcademico, Salon } from '@/shared/interfaces/api'
import { asignarSalonNino, getDetalleNino } from '@/shared/services/academico.service'
import { getSalones } from '@/shared/services/salon.service'

const route = useRoute()

const nino = ref<NinoAcademico | null>(null)
const salones = ref<Salon[]>([])
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const saveError = ref('')
const saveSuccess = ref('')

const selectedSalonId = ref('')
const selectedEstado = ref<EstadoMatricula>('PREINSCRITO')

const salonActual = computed(() => {
  if (nino.value?.salonId == null) return null
  return salones.value.find((s) => s.id === nino.value?.salonId) ?? null
})

const turnoLabel = computed(() => {
  if (!salonActual.value) return 'Sin salón asignado'
  return salonActual.value.turno === 'MANANA'
    ? 'Mañana (7:00 AM - 12:00 PM)'
    : 'Tarde (1:00 PM - 6:00 PM)'
})

const salonOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Sin salón asignado' },
  ...salones.value.map((s) => ({
    value: String(s.id),
    label: `${s.nombre} • ${s.edad} años • ${s.turno === 'MANANA' ? 'Mañana' : 'Tarde'} (cap. ${s.capacidad})`,
  })),
])

const estadoOptions: AppSelectOption[] = [
  { value: 'PREINSCRITO', label: 'Preinscrito' },
  { value: 'MATRICULADO', label: 'Matriculado' },
  { value: 'TRASLADADO', label: 'Trasladado' },
  { value: 'RETIRADO', label: 'Retirado' },
]

async function handleGuardarAsignacion() {
  if (!nino.value || saving.value) return
  saveError.value = ''
  saveSuccess.value = ''
  saving.value = true

  try {
    const actualizado = await asignarSalonNino(nino.value.id, {
      salonId: selectedSalonId.value ? Number(selectedSalonId.value) : null,
      estadoMatricula: selectedEstado.value,
    })
    nino.value = actualizado
    saveSuccess.value = 'Asignación de salón y estado de matrícula guardados correctamente.'
  } catch (err) {
    const resp = (err as { response?: { status?: number; data?: { error?: string } } }).response
    if (resp?.data?.error) {
      saveError.value = resp.data.error
    } else if (resp?.status === 409) {
      saveError.value = 'El salón alcanzó su capacidad máxima.'
    } else if (resp?.status === 400) {
      saveError.value = 'Verifica la edad institucional y el estado del estudiante.'
    } else {
      saveError.value = 'No se pudo actualizar la asignación.'
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    const [detalle, salonesData] = await Promise.all([getDetalleNino(id), getSalones()])
    nino.value = detalle
    salones.value = salonesData
    selectedSalonId.value = detalle.salonId != null ? String(detalle.salonId) : ''
    selectedEstado.value = detalle.matriculaEstado ?? 'PREINSCRITO'
  } catch {
    error.value = 'No se pudo cargar la información del alumno.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen pb-24">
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
            <p class="span-white mt-1 text-white/70">Información de matrícula y asignación de aula</p>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="mx-auto -mt-4 max-w-7xl space-y-5 px-4">
      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando...</p>
      <p
        v-else-if="error"
        class="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
      >
        {{ error }}
      </p>

      <template v-else-if="nino">
        <div class="rounded-2xl bg-white p-6 shadow-sm">
          <!-- Avatar y nombre -->
          <div class="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="bg-primary/10 flex h-16 w-16 items-center justify-center rounded-full">
                <span class="h3-card text-primary">{{ initials(nino.nombres, nino.apellidos) }}</span>
              </div>
              <div>
                <h2 class="h4 text-gray-800">{{ nino.nombres }} {{ nino.apellidos }}</h2>
                <p class="small text-gray-500">
                  DNI: {{ nino.dni }}
                  <span v-if="nino.matriculaCodigo"> • {{ nino.matriculaCodigo }}</span>
                </p>
              </div>
            </div>
            <span class="rounded-full bg-[#e4efe6] px-3.5 py-1 text-xs font-bold text-[#203d34]">
              {{ nino.matriculaEstado || 'PREINSCRITO' }}
            </span>
          </div>

          <!-- Datos del niño y apoderado -->
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <IconSchool class="h-5 w-5 text-gray-400" />
              <div>
                <p class="small text-gray-400">Salón actual</p>
                <p class="label font-medium text-gray-800">
                  {{ salonActual ? salonActual.nombre : 'Sin salón asignado' }}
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
              <IconUser class="h-5 w-5 text-gray-400" />
              <div>
                <p class="small text-gray-400">Apoderado</p>
                <p class="label font-medium text-gray-800">
                  {{ nino.apoderadoNombre || `ID ${nino.apoderadoId}` }}
                  <span v-if="nino.apoderadoDni" class="text-xs text-gray-500">
                    (DNI: {{ nino.apoderadoDni }})
                  </span>
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <IconPhone class="h-5 w-5 text-gray-400" />
              <div>
                <p class="small text-gray-400">Teléfono del apoderado</p>
                <p class="label font-medium text-gray-800">
                  {{ nino.apoderadoTelefono || 'No registrado' }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Asignación de salón y estado de matrícula -->
        <section class="rounded-2xl bg-white p-6 shadow-sm">
          <p class="editorial-tag">ASIGNACIÓN ACADÉMICA</p>
          <h3 class="h4 mb-1 text-[#203d34]">Salón y estado de matrícula</h3>
          <p class="mb-4 text-sm text-gray-600">
            Asigna un aula acorde a la edad del estudiante y actualiza su matrícula a
            <strong>Matriculado</strong>.
          </p>

          <p
            v-if="saveError"
            role="alert"
            class="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <IconAlertCircle class="h-5 w-5 shrink-0" />
            {{ saveError }}
          </p>
          <p
            v-if="saveSuccess"
            role="status"
            class="mb-4 flex items-center gap-2 rounded-xl border border-[#81b29a] bg-[#e4efe6] px-4 py-3 text-sm font-semibold text-[#203d34]"
          >
            <IconCheck class="h-5 w-5 shrink-0 text-[#285647]" />
            {{ saveSuccess }}
          </p>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label class="label mb-1.5 block font-medium text-gray-700">Salón asignado</label>
              <AppSelect
                v-model="selectedSalonId"
                :options="salonOptions"
                placeholder="Seleccionar salón"
                :leading-icon="IconSchool"
              />
            </div>
            <div>
              <label class="label mb-1.5 block font-medium text-gray-700">Estado de matrícula</label>
              <AppSelect
                v-model="selectedEstado"
                :options="estadoOptions"
                placeholder="Estado"
              />
            </div>
          </div>

          <button
            type="button"
            :disabled="saving"
            class="bg-primary hover:bg-primary-dark mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white shadow-sm transition-all disabled:opacity-60 sm:w-auto sm:px-6"
            @click="handleGuardarAsignacion"
          >
            <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
            <IconDeviceFloppy v-else class="h-5 w-5" />
            {{ saving ? 'Guardando...' : 'Guardar asignación' }}
          </button>
        </section>
      </template>
    </main>
  </div>
</template>
