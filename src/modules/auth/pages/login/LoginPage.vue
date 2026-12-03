<template>
  <div class="login-page flex min-h-screen flex-col lg:flex-row">
    <aside class="login-image relative hidden overflow-hidden lg:flex lg:w-1/2" aria-label="Semillitas del Saber">
      <div class="brand-hero-copy">
        <div class="brand-eyebrow"><IconSeedling class="h-6 w-6" /> SEMILLITAS DEL SABER</div>
        <h1>Donde aprender<br/>es <em>crecer.</em></h1>
        <p>Cada pequeño descubrimiento abre un mundo de posibilidades. Acompañemos juntos ese camino.</p>
        <div class="brand-pills"><span>Matrícula</span><span>Asistencia</span><span>Evaluaciones</span></div>
      </div>
      <img src="/images/semillitas-aula.webp" class="brand-art" alt="" width="1440" height="960" fetchpriority="high" />
      <p class="brand-foot">Sembramos curiosidad. Cultivamos confianza.</p>
    </aside>
    <!-- Mitad formulario -->
    <div class="flex w-full flex-1 items-center justify-center p-6 sm:p-10 lg:w-1/2 lg:flex-none">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="mb-8 text-center">
          <div
            class="bg-primary mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
          >
            <IconSeedling class="h-9 w-9 text-white" />
          </div>
          <h2 class="h2-hero text-gray-900">Tu espacio para crecer</h2>
          <p class="lead2 mt-2 text-gray-500">Bienvenido a nuestra comunidad educativa.</p>
        </div>

        <!-- Card de Login -->
        <div class="login-card rounded-3xl bg-white p-6 sm:p-8"><p class="editorial-tag">ACCESO A LA COMUNIDAD</p>
          <form class="space-y-5" @submit.prevent="handleSubmit">
            <!-- Mensaje de error -->
            <p
              v-if="errorMessage" role="alert"
              class="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
            >
              <IconAlertCircle class="h-5 w-5 shrink-0" />
              {{ errorMessage }}
            </p>

            <!-- Campo DNI/Usuario -->
            <div>
              <label for="login-dni" class="label mb-2 block text-gray-700">DNI o Usuario</label>
              <div class="relative">
                <IconUser class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="login-dni"
                  v-model="dni"
                  type="text"
                  placeholder="Ingrese su DNI o usuario"
                  autocomplete="username"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
              </div>
            </div>

            <!-- Campo Contraseña -->
            <div>
              <label for="login-password" class="label mb-2 block text-gray-700">Contraseña</label>
              <div class="relative">
                <IconLock class="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="login-password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Ingrese su contraseña"
                  autocomplete="current-password"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-12 pl-12 text-gray-800 transition-colors focus:bg-white focus:ring-2 focus:outline-none"
                />
                <!-- Toggle ver contraseña -->
                <button
                  type="button"
                  :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  class="absolute top-1/2 right-4 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
                  @click="showPassword = !showPassword"
                >
                  <IconEye v-if="!showPassword" class="h-5 w-5" />
                  <IconEyeOff v-else class="h-5 w-5" />
                </button>
              </div>
            </div>

            <!-- Botón Ingresar -->
            <button
              type="submit"
              :disabled="authStore.isLoading"
              class="bg-primary hover:bg-primary-dark flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold text-white shadow-lg transition-all hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
            >
              <IconLoader2 v-if="authStore.isLoading" class="h-5 w-5 animate-spin" />
              <IconLogin v-else class="h-5 w-5" />
              {{ authStore.isLoading ? 'Ingresando...' : 'Ingresar' }}
            </button>
          </form>
        </div>
        <router-link to="/" class="mt-6 block text-center text-sm font-semibold text-primary">Volver al inicio</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import {
  IconAlertCircle,
  IconEye,
  IconEyeOff,
  IconLoader2,
  IconLock,
  IconLogin,
  IconSeedling,
  IconUser,
} from '@tabler/icons-vue'

import { useAuthStore } from '@/stores/auth.store'

const router = useRouter()
const authStore = useAuthStore()

// Estado del formulario
const dni = ref('')
const password = ref('')
const showPassword = ref(false)
const errorMessage = ref('')

async function handleSubmit() {
  errorMessage.value = ''

  if (!dni.value.trim() || !password.value) {
    errorMessage.value = 'Ingresa tu DNI y contraseña.'
    return
  }

  const success = await authStore.login(dni.value, password.value)

  if (success) {
    router.push('/dashboard')
  } else {
    errorMessage.value = 'Credenciales incorrectas. Verifica tu DNI y contraseña.'
  }
}
</script>

