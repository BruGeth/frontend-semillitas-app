<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'

import {
  IconAlertCircle,
  IconArrowLeft,
  IconCheck,
  IconClock,
  IconDeviceFloppy,
  IconEdit,
  IconLoader2,
  IconPlus,
  IconSchool,
  IconUser,
  IconUsers,
} from '@tabler/icons-vue'

import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import type { DocenteResumen, NinoAcademico, Salon, Turno } from '@/shared/interfaces/api'
import { getDocentesActivos, getNinosPorSalon } from '@/shared/services/academico.service'
import { createSalon, getSalones, updateSalon } from '@/shared/services/salon.service'

const salones = ref<Salon[]>([])
const docentes = ref<DocenteResumen[]>([])
const alumnosPorSalon = reactive<Record<number, NinoAcademico[]>>({})
const expandedSalonId = ref<number | null>(null)

const loading = ref(true)
const saving = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const editingId = ref<number | null>(null)
const form = reactive({
  nombre: '',
  edad: '3',
  turno: 'MANANA' as Turno,
  capacidad: '25',
  docenteId: '',
})

const edadOptions: AppSelectOption[] = [
  { value: '3', label: '3 años' },
  { value: '4', label: '4 años' },
  { value: '5', label: '5 años' },
]

const turnoOptions: AppSelectOption[] = [
  { value: 'MANANA', label: 'Mañana (7:00 AM - 12:00 PM)' },
  { value: 'TARDE', label: 'Tarde (1:00 PM - 6:00 PM)' },
]

const docenteOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Sin docente asignado' },
  ...docentes.value.map((d) => ({
    value: String(d.id),
    label: `${d.nombres} ${d.apellidos} (DNI: ${d.dni})`,
  })),
])

function resetForm() {
  editingId.value = null
  form.nombre = ''
  form.edad = '3'
  form.turno = 'MANANA'
  form.capacidad = '25'
  form.docenteId = ''
}

function startEdit(s: Salon) {
  errorMessage.value = ''
  successMessage.value = ''
  editingId.value = s.id
  form.nombre = s.nombre
  form.edad = String(s.edad)
  form.turno = s.turno
  form.capacidad = String(s.capacidad)
  form.docenteId = s.docente ? String(s.docente.id) : ''
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [salonesData, docentesData] = await Promise.all([getSalones(), getDocentesActivos()])
    salones.value = salonesData
    docentes.value = docentesData

    await Promise.all(
      salonesData.map(async (s) => {
        try {
          alumnosPorSalon[s.id] = await getNinosPorSalon(s.id)
        } catch {
          alumnosPorSalon[s.id] = []
        }
      }),
    )
  } catch {
    errorMessage.value = 'No se pudieron cargar los salones o docentes.'
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  if (saving.value) return
  errorMessage.value = ''
  successMessage.value = ''

  if (!form.nombre.trim()) {
    errorMessage.value = 'Ingresa el nombre del salón.'
    return
  }

  const capacidadNum = Number(form.capacidad)
  if (!Number.isInteger(capacidadNum) || capacidadNum < 1 || capacidadNum > 40) {
    errorMessage.value = 'La capacidad debe estar entre 1 y 40 alumnos.'
    return
  }

  saving.value = true
  try {
    const payload = {
      nombre: form.nombre.trim(),
      edad: Number(form.edad),
      turno: form.turno,
      capacidad: capacidadNum,
      docenteId: form.docenteId ? Number(form.docenteId) : null,
    }

    if (editingId.value != null) {
      await updateSalon(editingId.value, payload)
      successMessage.value = 'Salón actualizado correctamente.'
    } else {
      await createSalon(payload)
      successMessage.value = 'Salón creado correctamente.'
    }

    resetForm()
    await loadData()
  } catch (error) {
    const resp = (error as { response?: { status?: number; data?: { error?: string } } }).response
    if (resp?.data?.error) {
      errorMessage.value = resp.data.error
    } else if (resp?.status === 403) {
      errorMessage.value = 'Solo la directora puede crear o editar salones.'
    } else {
      errorMessage.value = 'No se pudo guardar el salón.'
    }
  } finally {
    saving.value = false
  }
}

function toggleExpand(id: number) {
  expandedSalonId.value = expandedSalonId.value === id ? null : id
}

onMounted(loadData)
</script>

<template>
  <div class="min-h-screen pb-24">
    <!-- Header -->
    <header class="from-primary to-primary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center gap-4">
          <router-link
            to="/enrollments"
            aria-label="Volver a Matrícula"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <IconArrowLeft class="h-5 w-5" />
          </router-link>
          <div>
            <h1 class="h2-hero-white text-2xl font-bold text-white">Gestión de Salones</h1>
            <p class="span-white mt-1 text-white/80">
              Configura aulas, edades, turnos, capacidad y docentes asignados
            </p>
          </div>
        </div>
      </div>
    </header>

    <main class="mx-auto -mt-4 max-w-7xl space-y-6 px-4">
      <!-- Formulario crear / editar salón -->
      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <p class="editorial-tag">
          {{ editingId != null ? 'EDITAR SALÓN EXISTENTE' : 'NUEVO SALÓN · ORGANIZACIÓN' }}
        </p>

        <form class="space-y-4" @submit.prevent="handleSubmit">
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

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div class="sm:col-span-2 lg:col-span-1">
              <label for="salon-nombre" class="label mb-1.5 block font-medium text-gray-700">
                Nombre del salón <span class="text-[#995735]">*</span>
              </label>
              <input
                id="salon-nombre"
                v-model="form.nombre"
                type="text"
                maxlength="50"
                placeholder="Ej. Aula Verde (4 años)"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-gray-50 px-4 py-2.5 text-gray-800 focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>

            <div>
              <label class="label mb-1.5 block font-medium text-gray-700">
                Edad <span class="text-[#995735]">*</span>
              </label>
              <AppSelect v-model="form.edad" :options="edadOptions" placeholder="Seleccionar edad" />
            </div>

            <div>
              <label for="salon-capacidad" class="label mb-1.5 block font-medium text-gray-700">
                Capacidad máxima <span class="text-[#995735]">*</span>
              </label>
              <input
                id="salon-capacidad"
                v-model="form.capacidad"
                type="number"
                min="1"
                max="40"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-gray-50 px-4 py-2.5 text-gray-800 focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>

            <div>
              <label class="label mb-1.5 block font-medium text-gray-700">
                Turno <span class="text-[#995735]">*</span>
              </label>
              <AppSelect
                v-model="form.turno"
                :options="turnoOptions"
                placeholder="Seleccionar turno"
                :leading-icon="IconClock"
              />
            </div>

            <div class="sm:col-span-2">
              <label class="label mb-1.5 block font-medium text-gray-700">Docente asignado</label>
              <AppSelect
                v-model="form.docenteId"
                :options="docenteOptions"
                placeholder="Seleccionar docente"
                :leading-icon="IconUser"
              />
            </div>
          </div>

          <div class="flex flex-wrap justify-end gap-3 pt-2">
            <button
              v-if="editingId != null"
              type="button"
              class="rounded-xl border border-[#cbd8ce] bg-white px-5 py-2.5 text-sm font-semibold text-[#263c34] hover:bg-gray-50"
              @click="resetForm"
            >
              Cancelar edición
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="bg-primary hover:bg-primary-dark flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-60"
            >
              <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
              <IconDeviceFloppy v-else-if="editingId != null" class="h-5 w-5" />
              <IconPlus v-else class="h-5 w-5" />
              {{
                saving
                  ? 'Guardando...'
                  : editingId != null
                    ? 'Guardar cambios'
                    : 'Crear salón'
              }}
            </button>
          </div>
        </form>
      </section>

      <!-- Lista de salones -->
      <section class="space-y-3">
        <p v-if="loading" class="py-8 text-center text-gray-500">Cargando salones...</p>
        <p v-else-if="salones.length === 0" class="py-8 text-center text-gray-500">
          No hay salones registrados aún.
        </p>

        <div
          v-for="salon in salones"
          v-else
          :key="salon.id"
          class="rounded-2xl bg-white p-5 shadow-sm"
        >
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-start gap-3.5">
              <div
                class="bg-primary/10 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              >
                <IconSchool class="h-6 w-6" />
              </div>
              <div>
                <h2 class="text-base font-bold text-[#203d34]">{{ salon.nombre }}</h2>
                <p class="mt-0.5 text-sm text-gray-600">
                  {{ salon.edad }} años •
                  {{ salon.turno === 'MANANA' ? 'Turno Mañana' : 'Turno Tarde' }} • Docente:
                  {{
                    salon.docente
                      ? `${salon.docente.nombres} ${salon.docente.apellidos}`
                      : 'Sin asignar'
                  }}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <span
                class="rounded-full bg-[#e4efe6] px-3 py-1 text-xs font-bold text-[#203d34]"
              >
                {{ (alumnosPorSalon[salon.id] || []).length }} / {{ salon.capacidad }} cupos
              </span>
              <button
                type="button"
                class="flex items-center gap-1.5 rounded-xl border border-[#cbd8ce] bg-white px-3.5 py-2 text-xs font-semibold text-[#263c34] hover:bg-gray-50"
                @click="toggleExpand(salon.id)"
              >
                <IconUsers class="h-4 w-4" />
                {{ expandedSalonId === salon.id ? 'Ocultar alumnos' : 'Ver alumnos' }}
              </button>
              <button
                type="button"
                class="bg-secondary/10 text-secondary hover:bg-secondary/20 flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
                @click="startEdit(salon)"
              >
                <IconEdit class="h-4 w-4" />
                Editar
              </button>
            </div>
          </div>

          <!-- Lista desplegable de estudiantes del salón -->
          <div
            v-if="expandedSalonId === salon.id"
            class="mt-4 border-t border-[#dedfd5] pt-4"
          >
            <p
              v-if="(alumnosPorSalon[salon.id] || []).length === 0"
              class="text-sm text-gray-500"
            >
              No hay estudiantes asignados a este salón todavía.
            </p>
            <div v-else class="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <router-link
                v-for="nino in alumnosPorSalon[salon.id]"
                :key="nino.id"
                :to="`/enrollments/${nino.id}`"
                class="flex items-center justify-between rounded-xl border border-[#dedfd5] bg-[#f8f5ee] px-3.5 py-2.5 text-sm transition-colors hover:border-[#81b29a]"
              >
                <div>
                  <p class="font-semibold text-[#203d34]">
                    {{ nino.nombres }} {{ nino.apellidos }}
                  </p>
                  <p class="text-xs text-gray-500">DNI: {{ nino.dni }}</p>
                </div>
                <span class="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#285647]">
                  {{ nino.matriculaEstado || 'PREINSCRITO' }}
                </span>
              </router-link>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>
