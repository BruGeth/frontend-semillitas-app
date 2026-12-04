<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import {
  IconAlertCircle,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconDeviceFloppy,
  IconId,
  IconLoader2,
  IconMail,
  IconMapPin,
  IconPhone,
  IconSearch,
  IconUser,
  IconUserPlus,
} from '@tabler/icons-vue'

import ApoderadoRegisterModal from '@/modules/enrollment/components/ApoderadoRegisterModal.vue'
import type { AppSelectOption } from '@/shared/components/AppSelect.vue'
import AppSelect from '@/shared/components/AppSelect.vue'
import { initials } from '@/shared/helpers/date'
import type { ApoderadoResponse, Salon } from '@/shared/interfaces/api'
import { buscarApoderadoPorDni, preinscribirNino } from '@/shared/services/matricula.service'
import { getSalones } from '@/shared/services/salon.service'

const router = useRouter()

// Estado de búsqueda / selección del apoderado
const dniApoderado = ref('')
const apoderadoSeleccionado = ref<ApoderadoResponse | null>(null)
const apoderadoRecienCreado = ref(false)
const searchingApoderado = ref(false)
const searchState = ref<'idle' | 'found' | 'not_found' | 'wrong_role' | 'error'>('idle')
const searchMessage = ref('')
const showRegisterModal = ref(false)

// Estado del alumno (se conserva intacto mientras se registra o cambia apoderado)
const dniNino = ref('')
const nombres = ref('')
const apellidos = ref('')
const fechaNacimiento = ref('')
const salones = ref<Salon[]>([])
const selectedSalonId = ref('')

const salonOptions = computed<AppSelectOption[]>(() => [
  { value: '', label: 'Asignar más tarde (Preinscrito)' },
  ...salones.value.map((s) => ({
    value: String(s.id),
    label: `${s.nombre} • ${s.edad} años • ${s.turno === 'MANANA' ? 'Mañana' : 'Tarde'} (Cap. ${s.capacidad})`,
  })),
])

onMounted(async () => {
  try {
    salones.value = await getSalones()
  } catch {
    // Permite completar la preinscripción incluso si no cargan los salones
  }
})

const saving = ref(false)
const errorMessage = ref('')
const successCodigo = ref('')

const isValidDniApoderado = computed(() => /^\d{8}$/.test(dniApoderado.value.trim()))

function onDniApoderadoInput() {
  dniApoderado.value = dniApoderado.value.replace(/\D/g, '').slice(0, 8)
  if (
    apoderadoSeleccionado.value &&
    apoderadoSeleccionado.value.dni !== dniApoderado.value.trim()
  ) {
    apoderadoSeleccionado.value = null
    apoderadoRecienCreado.value = false
    searchState.value = 'idle'
    searchMessage.value = ''
  }
}

async function handleBuscarApoderado() {
  const dni = dniApoderado.value.trim()
  searchMessage.value = ''
  errorMessage.value = ''

  if (!/^\d{8}$/.test(dni)) {
    searchState.value = 'error'
    searchMessage.value = 'Ingresa un DNI válido de 8 dígitos para buscar al apoderado.'
    return
  }

  searchingApoderado.value = true
  try {
    const encontrado = await buscarApoderadoPorDni(dni)
    apoderadoSeleccionado.value = encontrado
    apoderadoRecienCreado.value = false
    searchState.value = 'found'
  } catch (error) {
    apoderadoSeleccionado.value = null
    apoderadoRecienCreado.value = false
    const status = (error as { response?: { status?: number } }).response?.status

    if (status === 404) {
      searchState.value = 'not_found'
      searchMessage.value = `No existe ningún apoderado registrado con el DNI ${dni}.`
    } else if (status === 409) {
      searchState.value = 'wrong_role'
      searchMessage.value = `El DNI ${dni} pertenece a un usuario del colegio que no tiene rol de apoderado.`
    } else if (status === 403) {
      searchState.value = 'error'
      searchMessage.value = 'No tienes permisos autorizados para consultar apoderados.'
    } else {
      searchState.value = 'error'
      searchMessage.value = 'No se pudo consultar el DNI. Inténtalo nuevamente.'
    }
  } finally {
    searchingApoderado.value = false
  }
}

function handleApoderadoCreado(nuevo: ApoderadoResponse) {
  showRegisterModal.value = false
  dniApoderado.value = nuevo.dni
  apoderadoSeleccionado.value = nuevo
  apoderadoRecienCreado.value = true
  searchState.value = 'found'
  searchMessage.value = ''
  errorMessage.value = ''
}

function cambiarApoderado() {
  apoderadoSeleccionado.value = null
  apoderadoRecienCreado.value = false
  searchState.value = 'idle'
  searchMessage.value = ''
}

async function handleSubmit() {
  if (saving.value) return
  errorMessage.value = ''
  successCodigo.value = ''

  const dniApo = apoderadoSeleccionado.value?.dni ?? dniApoderado.value.trim()
  if (!/^\d{8}$/.test(dniApo)) {
    errorMessage.value = 'Busca o registra un apoderado con DNI de 8 dígitos.'
    return
  }
  if (!apoderadoSeleccionado.value) {
    errorMessage.value = 'Primero busca y selecciona un apoderado válido antes de guardar la matrícula.'
    return
  }
  if (!/^\d{8}$/.test(dniNino.value.trim())) {
    errorMessage.value = 'El DNI del niño debe tener 8 dígitos.'
    return
  }
  if (!nombres.value.trim() || !apellidos.value.trim()) {
    errorMessage.value = 'Ingresa nombres y apellidos del niño.'
    return
  }
  if (!fechaNacimiento.value) {
    errorMessage.value = 'Ingresa la fecha de nacimiento del niño.'
    return
  }

  saving.value = true
  try {
    const res = await preinscribirNino({
      dniNino: dniNino.value.trim(),
      nombres: nombres.value.trim(),
      apellidos: apellidos.value.trim(),
      fechaNacimiento: fechaNacimiento.value,
      dniApoderado: dniApo,
      salonId: selectedSalonId.value ? Number(selectedSalonId.value) : null,
    })
    successCodigo.value = res.codigo
    setTimeout(() => router.push('/enrollments'), 1500)
  } catch (error) {
    const err = error as {
      response?: { status?: number; data?: { message?: string; error?: string } }
    }
    const status = err.response?.status
    const backendMessage = err.response?.data?.message || err.response?.data?.error
    if (status === 404) {
      errorMessage.value = backendMessage || 'El apoderado o salón indicado no está registrado.'
    } else if (status === 409) {
      errorMessage.value =
        backendMessage || 'El niño ya está registrado o el salón alcanzó su capacidad máxima.'
    } else if (status === 400) {
      errorMessage.value =
        backendMessage || 'Datos inválidos. Verifica el DNI, la fecha de nacimiento o el salón elegido.'
    } else {
      errorMessage.value = 'No se pudo registrar la matrícula.'
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="min-h-screen pb-24">
    <!-- Header -->
    <header class="from-primary to-primary-dark bg-gradient-to-r p-6 pb-8">
      <div class="mx-auto max-w-7xl">
        <div class="flex items-center gap-4">
          <router-link
            to="/enrollments"
            aria-label="Volver al listado de matrículas"
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition-colors hover:bg-white/30"
          >
            <IconArrowLeft class="h-5 w-5" />
          </router-link>
          <div>
            <h1 class="h2-hero-white text-2xl font-bold text-white">Nueva Matrícula</h1>
            <p class="span-white mt-1 text-white/80">
              Identifica o registra al apoderado y completa la inscripción del alumno
            </p>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido -->
    <main class="mx-auto -mt-4 max-w-7xl space-y-5 px-4">
      <!-- Paso 1: Apoderado / Familia -->
      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <p class="editorial-tag">PASO 1 · APODERADO / FAMILIA</p>
        <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 class="h4 text-[#203d34]">Datos del apoderado</h2>
            <p class="mt-1 text-sm text-gray-600">
              Busca al apoderado por su DNI de 8 dígitos. Si aún no está registrado, podrás crearlo
              aquí sin perder tus avances.
            </p>
          </div>
        </div>

        <!-- Buscador por DNI -->
        <div class="flex flex-col gap-3 sm:flex-row">
          <div class="relative flex-1">
            <IconId class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              id="dni-apoderado"
              v-model="dniApoderado"
              type="text"
              inputmode="numeric"
              maxlength="8"
              placeholder="DNI del apoderado (ej. 11223344)"
              class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              @input="onDniApoderadoInput"
              @keydown.enter.prevent="handleBuscarApoderado"
            />
          </div>
          <button
            type="button"
            :disabled="searchingApoderado || !isValidDniApoderado"
            class="bg-primary hover:bg-primary-dark flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-60"
            @click="handleBuscarApoderado"
          >
            <IconLoader2 v-if="searchingApoderado" class="h-5 w-5 animate-spin" />
            <IconSearch v-else class="h-5 w-5" />
            {{ searchingApoderado ? 'Buscando...' : 'Buscar apoderado' }}
          </button>
        </div>

        <!-- Apoderado encontrado / recién registrado -->
        <div
          v-if="apoderadoSeleccionado"
          class="mt-4 rounded-2xl border border-[#81b29a] bg-[#f6f8f5] p-5"
        >
          <div
            v-if="apoderadoRecienCreado"
            role="status"
            class="mb-4 flex items-center gap-2 rounded-xl bg-[#e4efe6] px-3.5 py-2.5 text-sm font-semibold text-[#203d34]"
          >
            <IconCheck class="h-5 w-5 shrink-0 text-[#285647]" />
            Apoderado registrado correctamente y seleccionado para esta matrícula.
          </div>

          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="flex items-start gap-3.5">
              <div
                class="bg-primary/15 text-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold"
              >
                {{ initials(apoderadoSeleccionado.nombres, apoderadoSeleccionado.apellidos) }}
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="text-base font-bold text-[#203d34]">
                    {{ apoderadoSeleccionado.nombres }} {{ apoderadoSeleccionado.apellidos }}
                  </h3>
                  <span
                    class="rounded-full bg-[#e4efe6] px-2.5 py-0.5 text-xs font-bold text-[#203d34]"
                  >
                    {{ apoderadoRecienCreado ? 'Recién registrado' : 'Apoderado verificado' }}
                  </span>
                </div>
                <div class="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-gray-600 sm:grid-cols-2">
                  <span class="flex items-center gap-1.5">
                    <IconId class="h-4 w-4 text-gray-400" />
                    DNI: {{ apoderadoSeleccionado.dni }}
                  </span>
                  <span class="flex items-center gap-1.5">
                    <IconPhone class="h-4 w-4 text-gray-400" />
                    {{ apoderadoSeleccionado.telefono || 'Sin teléfono' }}
                  </span>
                  <span class="flex items-center gap-1.5">
                    <IconMail class="h-4 w-4 text-gray-400" />
                    {{ apoderadoSeleccionado.email || 'Sin correo' }}
                  </span>
                  <span class="flex items-center gap-1.5">
                    <IconMapPin class="h-4 w-4 text-gray-400" />
                    {{ apoderadoSeleccionado.direccion || 'Sin dirección registrada' }}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="rounded-xl border border-[#cbd8ce] bg-white px-3.5 py-2 text-xs font-semibold text-[#263c34] transition-colors hover:bg-gray-50"
              @click="cambiarApoderado"
            >
              Cambiar apoderado
            </button>
          </div>
        </div>

        <!-- Apoderado no existe -->
        <div
          v-else-if="searchState === 'not_found'"
          role="status"
          class="mt-4 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#e9bd65] bg-[#fdf8eb] p-5 sm:flex-row sm:items-center"
        >
          <div class="flex items-start gap-3">
            <IconAlertCircle class="mt-0.5 h-5 w-5 shrink-0 text-[#946509]" />
            <div>
              <p class="text-sm font-semibold text-[#263c34]">{{ searchMessage }}</p>
              <p class="mt-0.5 text-xs text-gray-600">
                Registra los datos del nuevo apoderado para continuar inmediatamente con esta matrícula.
              </p>
            </div>
          </div>
          <button
            type="button"
            class="bg-secondary hover:bg-secondary-dark flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
            @click="showRegisterModal = true"
          >
            <IconUserPlus class="h-5 w-5" />
            Registrar nuevo apoderado
          </button>
        </div>

        <!-- Otro error en búsqueda -->
        <p
          v-else-if="searchState === 'wrong_role' || searchState === 'error'"
          role="alert"
          class="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <IconAlertCircle class="h-5 w-5 shrink-0" />
          {{ searchMessage }}
        </p>
      </section>

      <!-- Paso 2: Datos del Alumno -->
      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <p class="editorial-tag">PASO 2 · DATOS DEL ALUMNO</p>
        <form class="space-y-5" @submit.prevent="handleSubmit">
          <p
            v-if="errorMessage"
            role="alert"
            class="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
          >
            <IconAlertCircle class="h-5 w-5 shrink-0" />
            {{ errorMessage }}
          </p>
          <p
            v-if="successCodigo"
            role="status"
            class="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
          >
            <IconCheck class="h-5 w-5 shrink-0" />
            Matrícula registrada. Código: {{ successCodigo }}
          </p>

          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <!-- DNI del Niño -->
            <div>
              <label for="dni-nino" class="label mb-2 block font-medium text-gray-700">
                DNI del Niño <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconId class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="dni-nino"
                  v-model="dniNino"
                  type="text"
                  inputmode="numeric"
                  placeholder="Ingrese DNI del niño"
                  maxlength="8"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
              </div>
            </div>

            <!-- Fecha de nacimiento -->
            <div>
              <label for="fecha-nac-nino" class="label mb-2 block font-medium text-gray-700">
                Fecha de Nacimiento <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconCalendar
                  class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="fecha-nac-nino"
                  v-model="fechaNacimiento"
                  type="date"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
              </div>
            </div>

            <!-- Nombres -->
            <div>
              <label for="nombres-nino" class="label mb-2 block font-medium text-gray-700">
                Nombres del Niño <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconUser class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="nombres-nino"
                  v-model="nombres"
                  type="text"
                  maxlength="80"
                  placeholder="Ingrese nombres"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
              </div>
            </div>

            <!-- Apellidos -->
            <div>
              <label for="apellidos-nino" class="label mb-2 block font-medium text-gray-700">
                Apellidos del Niño <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconUser class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="apellidos-nino"
                  v-model="apellidos"
                  type="text"
                  maxlength="80"
                  placeholder="Ingrese apellidos"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <!-- Paso opcional: Salón inicial -->
          <div class="rounded-xl border border-gray-100 bg-gray-50/70 p-4">
            <label class="label mb-2 block font-medium text-gray-700">
              Salón Inicial (opcional)
            </label>
            <AppSelect
              v-model="selectedSalonId"
              :options="salonOptions"
              placeholder="Asignar más tarde (Preinscrito)"
            />
            <p class="mt-2 text-xs text-gray-500">
              Si seleccionas un salón, la matrícula se registrará directamente como
              <strong>MATRICULADO</strong>; de lo contrario quedará como
              <strong>PREINSCRITO</strong> y podrás asignarlo luego desde el detalle.
            </p>
          </div>

          <!-- Botón Guardar -->
          <button
            type="submit"
            :disabled="saving || !apoderadoSeleccionado"
            class="bg-primary hover:bg-primary-dark flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
            <IconDeviceFloppy v-else class="h-5 w-5" />
            {{ saving ? 'Guardando...' : 'Guardar Matrícula' }}
          </button>
        </form>
      </section>
    </main>

    <!-- Modal registro de nuevo apoderado -->
    <ApoderadoRegisterModal
      :open="showRegisterModal"
      :initial-dni="dniApoderado"
      @close="showRegisterModal = false"
      @created="handleApoderadoCreado"
    />
  </div>
</template>
