<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'

import {
  IconAlertCircle,
  IconArrowLeft,
  IconBook,
  IconCalendar,
  IconCheck,
  IconCircleCheck,
  IconDeviceFloppy,
  IconLoader2,
  IconSchool,
} from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { initials } from '@/shared/helpers/date'
import type {
  Calificacion,
  EvaluacionItem,
  NinoAcademico,
  Salon,
} from '@/shared/interfaces/api'
import {
  actualizarEvaluacion,
  getEvaluaciones,
  getNinosPorSalon,
  guardarEvaluacion,
} from '@/shared/services/academico.service'
import { getSalones } from '@/shared/services/salon.service'

const salones = ref<Salon[]>([])
const selectedSalonId = ref('')
const area = ref('Cognitivo')
const periodo = ref('I Bimestre')

const alumnos = ref<NinoAcademico[]>([])
const drafts = reactive<
  Record<number, { id?: number; calificacion: Calificacion; conclusion: string }>
>({})

const loading = ref(false)
const savingId = ref<number | null>(null)
const errorMessage = ref('')
const successMessage = ref('')

const areaOptions: AppSelectOption[] = [
  { value: 'Cognitivo', label: 'Cognitivo' },
  { value: 'Comunicativo', label: 'Comunicativo' },
  { value: 'Psicomotriz', label: 'Psicomotriz' },
  { value: 'Socioemocional', label: 'Socioemocional' },
]

const periodoOptions: AppSelectOption[] = [
  { value: 'I Bimestre', label: 'I Bimestre' },
  { value: 'II Bimestre', label: 'II Bimestre' },
  { value: 'III Bimestre', label: 'III Bimestre' },
  { value: 'IV Bimestre', label: 'IV Bimestre' },
]

const calificaciones: Calificacion[] = ['AD', 'A', 'B', 'C']

const salonOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Seleccionar salón' },
  ...salones.value.map((s) => ({
    value: String(s.id),
    label: `${s.nombre} • ${s.turno === 'MANANA' ? 'Mañana' : 'Tarde'}`,
  })),
])

const evaluadosCount = computed(
  () => alumnos.value.filter((a) => drafts[a.id]?.id != null).length,
)

const progresoPct = computed(() =>
  alumnos.value.length > 0 ? Math.round((evaluadosCount.value / alumnos.value.length) * 100) : 0,
)

async function loadSalonEvaluations() {
  if (!selectedSalonId.value) {
    alumnos.value = []
    return
  }

  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    const salonId = Number(selectedSalonId.value)
    const [listaAlumnos, listaEval] = await Promise.all([
      getNinosPorSalon(salonId),
      getEvaluaciones(salonId, area.value, periodo.value),
    ])

    alumnos.value = listaAlumnos

    const evalMap: Record<number, EvaluacionItem> = {}
    for (const ev of listaEval) evalMap[ev.ninoId] = ev

    for (const key of Object.keys(drafts)) delete drafts[Number(key)]
    for (const n of listaAlumnos) {
      const existing = evalMap[n.id]
      drafts[n.id] = {
        id: existing?.id,
        calificacion: existing?.calificacion ?? 'A',
        conclusion: existing?.conclusion ?? '',
      }
    }
  } catch (error) {
    const status = (error as { response?: { status?: number } }).response?.status
    errorMessage.value =
      status === 403
        ? 'No tienes permisos para evaluar estudiantes de este salón.'
        : 'No se pudieron cargar los estudiantes o evaluaciones.'
  } finally {
    loading.value = false
  }
}

async function saveAlumno(nino: NinoAcademico) {
  const draft = drafts[nino.id]
  if (!draft || savingId.value != null) return

  savingId.value = nino.id
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const saved =
      draft.id != null
        ? await actualizarEvaluacion(draft.id, {
            calificacion: draft.calificacion,
            conclusion: draft.conclusion.trim() || undefined,
          })
        : await guardarEvaluacion({
            ninoId: nino.id,
            area: area.value,
            periodo: periodo.value,
            calificacion: draft.calificacion,
            conclusion: draft.conclusion.trim() || undefined,
          })

    draft.id = saved.id
    draft.calificacion = saved.calificacion
    draft.conclusion = saved.conclusion ?? ''
    successMessage.value = `Evaluación guardada para ${nino.nombres} ${nino.apellidos}.`
  } catch (error) {
    const resp = (error as { response?: { status?: number; data?: { error?: string } } }).response
    errorMessage.value =
      resp?.data?.error ??
      (resp?.status === 403
        ? 'No puedes evaluar a un estudiante fuera de tu salón.'
        : 'No se pudo guardar la evaluación.')
  } finally {
    savingId.value = null
  }
}

watch([selectedSalonId, area, periodo], loadSalonEvaluations)

onMounted(async () => {
  try {
    salones.value = await getSalones()
    if (salones.value.length > 0 && salones.value[0]) {
      selectedSalonId.value = String(salones.value[0].id)
    }
  } catch {
    errorMessage.value = 'No se pudieron cargar los salones asignados.'
  }
})
</script>

<template>
  <div class="min-h-screen pb-24">
    <!-- Header -->
    <header class="from-tertiary to-tertiary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center gap-4">
          <router-link
            to="/grades"
            aria-label="Volver a Notas"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <IconArrowLeft class="h-5 w-5" />
          </router-link>
          <div>
            <h1 class="h2-hero-white text-2xl font-bold text-white">Evaluar Niños</h1>
            <p class="span-white mt-1 text-white/80">{{ area }} • {{ periodo }}</p>
          </div>
        </div>
      </div>
    </header>

    <!-- Filtros y progreso -->
    <div class="mx-auto -mt-4 max-w-7xl space-y-4 px-4">
      <div class="grid grid-cols-1 gap-4 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-3">
        <div>
          <label class="label mb-1.5 block font-medium text-gray-700">Salón</label>
          <AppSelect
            v-model="selectedSalonId"
            :options="salonOptions"
            placeholder="Seleccionar salón"
            :leading-icon="IconSchool"
          />
        </div>
        <div>
          <label class="label mb-1.5 block font-medium text-gray-700">Área</label>
          <AppSelect
            v-model="area"
            :options="areaOptions"
            placeholder="Seleccionar área"
            :leading-icon="IconBook"
          />
        </div>
        <div>
          <label class="label mb-1.5 block font-medium text-gray-700">Periodo</label>
          <AppSelect
            v-model="periodo"
            :options="periodoOptions"
            placeholder="Seleccionar periodo"
            :leading-icon="IconCalendar"
          />
        </div>
      </div>

      <div v-if="selectedSalonId && alumnos.length > 0" class="rounded-2xl bg-white p-4 shadow-sm">
        <div class="mb-2 flex items-center justify-between">
          <span class="label text-gray-600">Progreso en {{ area }} ({{ periodo }})</span>
          <span class="label text-tertiary font-semibold">
            {{ evaluadosCount }}/{{ alumnos.length }} niños
          </span>
        </div>
        <div class="h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            class="bg-tertiary h-full rounded-full transition-all"
            :style="{ width: `${progresoPct}%` }"
          />
        </div>
      </div>
    </div>

    <!-- Lista de estudiantes -->
    <main class="mx-auto mt-4 max-w-7xl space-y-4 px-4">
      <p
        v-if="errorMessage"
        role="alert"
        class="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
      >
        <IconAlertCircle class="h-5 w-5 shrink-0" />
        {{ errorMessage }}
      </p>
      <p
        v-if="successMessage"
        role="status"
        class="flex items-center gap-2 rounded-xl border border-[#81b29a] bg-[#e4efe6] px-4 py-3 text-sm font-semibold text-[#203d34]"
      >
        <IconCheck class="h-5 w-5 shrink-0 text-[#285647]" />
        {{ successMessage }}
      </p>

      <p v-if="loading" class="py-8 text-center text-gray-500">Cargando evaluaciones...</p>
      <p v-else-if="!selectedSalonId" class="py-8 text-center text-gray-500">
        Selecciona un salón para evaluar a sus estudiantes.
      </p>
      <p v-else-if="alumnos.length === 0" class="py-8 text-center text-gray-500">
        Este salón aún no tiene estudiantes asignados.
      </p>

      <div v-else class="space-y-4">
        <div
          v-for="nino in alumnos"
          :key="nino.id"
          class="rounded-2xl bg-white p-5 shadow-sm"
          :class="{ 'border-2 border-[#e9bd65]': drafts[nino.id]?.id == null }"
        >
          <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3.5">
              <div
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                :class="
                  drafts[nino.id]?.id != null
                    ? 'bg-green-100 text-green-700'
                    : 'bg-tertiary/10 text-tertiary'
                "
              >
                <span class="label font-semibold">{{ initials(nino.nombres, nino.apellidos) }}</span>
              </div>
              <div>
                <h2 class="label font-semibold text-[#203d34]">
                  {{ nino.nombres }} {{ nino.apellidos }}
                </h2>
                <p class="small text-gray-500">DNI: {{ nino.dni }}</p>
              </div>
            </div>

            <span
              v-if="drafts[nino.id]?.id != null"
              class="flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
            >
              <IconCircleCheck class="h-4 w-4" />
              Registrada ({{ drafts[nino.id]?.calificacion }})
            </span>
            <span
              v-else
              class="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500"
            >
              Pendiente
            </span>
          </div>

          <div v-if="drafts[nino.id]" class="space-y-3 border-t border-gray-100 pt-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <span class="text-sm font-medium text-gray-700">Calificación</span>
              <div class="flex gap-1.5">
                <button
                  v-for="cal in calificaciones"
                  :key="cal"
                  type="button"
                  class="rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors"
                  :class="
                    drafts[nino.id]?.calificacion === cal
                      ? 'border-[#203d34] bg-[#203d34] text-white'
                      : 'border-[#cbd8ce] bg-white text-gray-600 hover:bg-gray-50'
                  "
                  @click="drafts[nino.id]!.calificacion = cal"
                >
                  {{ cal }}
                </button>
              </div>
            </div>

            <textarea
              v-model="drafts[nino.id]!.conclusion"
              placeholder="Conclusión descriptiva del logro..."
              rows="2"
              maxlength="2000"
              class="focus:border-tertiary focus:ring-tertiary/20 w-full rounded-xl border border-[#cbd8ce] bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 focus:bg-white focus:ring-2 focus:outline-none"
            />

            <div class="flex justify-end">
              <button
                type="button"
                :disabled="savingId === nino.id"
                class="bg-tertiary hover:bg-tertiary-dark flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-60"
                @click="saveAlumno(nino)"
              >
                <IconLoader2 v-if="savingId === nino.id" class="h-4 w-4 animate-spin" />
                <IconDeviceFloppy v-else class="h-4 w-4" />
                {{
                  savingId === nino.id
                    ? 'Guardando...'
                    : drafts[nino.id]?.id != null
                      ? 'Actualizar evaluación'
                      : 'Guardar evaluación'
                }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
