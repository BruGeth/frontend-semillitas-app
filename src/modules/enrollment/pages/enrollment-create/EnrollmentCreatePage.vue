<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import {
  IconArrowLeft,
  IconCalendar,
  IconDeviceFloppy,
  IconId,
  IconLoader2,
  IconUser,
} from '@tabler/icons-vue'

import { preinscribirNino } from '@/shared/services/matricula.service'

const router = useRouter()

const dniApoderado = ref('')
const dniNino = ref('')
const nombres = ref('')
const apellidos = ref('')
const fechaNacimiento = ref('')

const saving = ref(false)
const errorMessage = ref('')
const successCodigo = ref('')

async function handleSubmit() {
  errorMessage.value = ''
  successCodigo.value = ''

  if (!dniApoderado.value.trim() || dniApoderado.value.trim().length !== 8) {
    errorMessage.value = 'El DNI del apoderado debe tener 8 dígitos.'
    return
  }
  if (!dniNino.value.trim() || dniNino.value.trim().length !== 8) {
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
      dniApoderado: dniApoderado.value.trim(),
    })
    successCodigo.value = res.codigo
    setTimeout(() => router.push('/enrollments'), 1500)
  } catch (error) {
    const status = (error as { response?: { status?: number; data?: { message?: string } } })
      .response
    if (status?.status === 404) {
      errorMessage.value = 'El apoderado no está registrado o no es de rol PADRE.'
    } else if (status?.status === 409) {
      errorMessage.value = 'El niño ya está registrado (DNI duplicado).'
    } else if (status?.status === 400) {
      errorMessage.value = 'Datos inválidos. Verifica el DNI y la fecha de nacimiento.'
    } else {
      errorMessage.value = 'No se pudo registrar la matrícula.'
    }
  } finally {
    saving.value = false
  }
}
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
            <h1 class="h2-hero-white text-2xl font-bold text-white">Nueva Matrícula</h1>
            <p class="span-white mt-1 text-white/70">Registrar nuevo alumno</p>
          </div>
        </div>
      </div>
    </header>

    <!-- Formulario -->
    <main class="mx-auto -mt-4 max-w-7xl px-4">
      <div class="rounded-2xl bg-white p-6 shadow-sm">
        <form class="space-y-5" @submit.prevent="handleSubmit">
          <p
            v-if="errorMessage"
            class="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
          >
            {{ errorMessage }}
          </p>
          <p
            v-if="successCodigo"
            class="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-600"
          >
            Matrícula registrada. Código: {{ successCodigo }}
          </p>

          <!-- DNI del Padre/Apoderado -->
          <div>
            <label class="label mb-2 block font-medium text-gray-700">DNI del Padre/Apoderado</label>
            <div class="relative">
              <IconId class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                v-model="dniApoderado"
                type="text"
                placeholder="DNI del apoderado (ej. 11223344)"
                maxlength="8"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>
          </div>

          <!-- DNI del Niño -->
          <div>
            <label class="label mb-2 block font-medium text-gray-700">DNI del Niño</label>
            <div class="relative">
              <IconId class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                v-model="dniNino"
                type="text"
                placeholder="Ingrese DNI del niño"
                maxlength="8"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>
          </div>

          <!-- Nombres -->
          <div>
            <label class="label mb-2 block font-medium text-gray-700">Nombres del Niño</label>
            <div class="relative">
              <IconUser class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                v-model="nombres"
                type="text"
                placeholder="Ingrese nombres"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>
          </div>

          <!-- Apellidos -->
          <div>
            <label class="label mb-2 block font-medium text-gray-700">Apellidos del Niño</label>
            <div class="relative">
              <IconUser class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                v-model="apellidos"
                type="text"
                placeholder="Ingrese apellidos"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>
          </div>

          <!-- Fecha de nacimiento -->
          <div>
            <label class="label mb-2 block font-medium text-gray-700">Fecha de Nacimiento</label>
            <div class="relative">
              <IconCalendar class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                v-model="fechaNacimiento"
                type="date"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
              />
            </div>
          </div>

          <!-- Botón Guardar -->
          <button
            type="submit"
            :disabled="saving"
            class="bg-primary hover:bg-primary-dark flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
          >
            <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
            <IconDeviceFloppy v-else class="h-5 w-5" />
            {{ saving ? 'Guardando...' : 'Guardar Matrícula' }}
          </button>
        </form>
      </div>
    </main>
  </div>
</template>
