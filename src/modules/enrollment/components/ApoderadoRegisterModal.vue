<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'

import {
  IconAlertCircle,
  IconDeviceFloppy,
  IconEye,
  IconEyeOff,
  IconId,
  IconLoader2,
  IconLock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconUser,
  IconUserPlus,
  IconX,
} from '@tabler/icons-vue'

import type { ApoderadoResponse } from '@/shared/interfaces/api'
import { registrarApoderado } from '@/shared/services/matricula.service'

const props = defineProps<{
  open: boolean
  initialDni?: string
}>()

const emit = defineEmits<{
  close: []
  created: [apoderado: ApoderadoResponse]
}>()

const form = reactive({
  dni: '',
  nombres: '',
  apellidos: '',
  telefono: '',
  email: '',
  direccion: '',
  password: '',
})

const touched = reactive<Record<keyof typeof form, boolean>>({
  dni: false,
  nombres: false,
  apellidos: false,
  telefono: false,
  email: false,
  direccion: false,
  password: false,
})

const showPassword = ref(false)
const saving = ref(false)
const submitError = ref('')

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    submitError.value = ''
    if (!form.dni && props.initialDni) {
      form.dni = props.initialDni.replace(/\D/g, '').slice(0, 8)
    } else if (props.initialDni && props.initialDni !== form.dni && !form.nombres && !form.apellidos) {
      form.dni = props.initialDni.replace(/\D/g, '').slice(0, 8)
    }
  },
)

const fieldErrors = computed(() => {
  const dni = form.dni.trim()
  const nombres = form.nombres.trim()
  const apellidos = form.apellidos.trim()
  const telefono = form.telefono.trim()
  const email = form.email.trim()
  const direccion = form.direccion.trim()
  const password = form.password

  return {
    dni: !dni
      ? 'El DNI es obligatorio.'
      : !/^\d{8}$/.test(dni)
        ? 'El DNI debe tener exactamente 8 dígitos numéricos.'
        : '',
    nombres: !nombres
      ? 'Los nombres son obligatorios.'
      : nombres.length > 80
        ? 'Máximo 80 caracteres.'
        : '',
    apellidos: !apellidos
      ? 'Los apellidos son obligatorios.'
      : apellidos.length > 80
        ? 'Máximo 80 caracteres.'
        : '',
    telefono: !telefono
      ? 'El teléfono de contacto es obligatorio.'
      : !/^[0-9+\-\s]{7,15}$/.test(telefono)
        ? 'Ingresa un teléfono válido (7 a 15 dígitos).'
        : '',
    email: !email
      ? 'El correo electrónico es obligatorio.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Ingresa un correo electrónico válido.'
        : '',
    direccion: !direccion
      ? 'La dirección es obligatoria.'
      : direccion.length > 200
        ? 'Máximo 200 caracteres.'
        : '',
    password:
      password.length > 0 && password.length < 6
        ? 'Si ingresas una contraseña, debe tener al menos 6 caracteres.'
        : '',
  }
})

const hasValidationErrors = computed(() =>
  Object.values(fieldErrors.value).some((msg) => msg !== ''),
)

function markAllTouched() {
  for (const key of Object.keys(touched) as (keyof typeof touched)[]) {
    touched[key] = true
  }
}

function resetForm() {
  form.dni = ''
  form.nombres = ''
  form.apellidos = ''
  form.telefono = ''
  form.email = ''
  form.direccion = ''
  form.password = ''
  for (const key of Object.keys(touched) as (keyof typeof touched)[]) {
    touched[key] = false
  }
  submitError.value = ''
  showPassword.value = false
}

function handleCancel() {
  if (saving.value) return
  emit('close')
}

async function handleSubmit() {
  if (saving.value) return
  submitError.value = ''
  markAllTouched()

  if (hasValidationErrors.value) {
    submitError.value = 'Revisa los campos marcados antes de guardar.'
    return
  }

  saving.value = true
  try {
    const payload = {
      dni: form.dni.trim(),
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      telefono: form.telefono.trim(),
      email: form.email.trim(),
      direccion: form.direccion.trim(),
      ...(form.password.trim() ? { password: form.password } : {}),
    }

    const apoderado = await registrarApoderado(payload)
    resetForm()
    emit('created', apoderado)
  } catch (error) {
    const resp = (
      error as { response?: { status?: number; data?: Record<string, string> | { error?: string } } }
    ).response

    if (resp?.status === 409) {
      submitError.value = 'Ya existe un usuario registrado con ese DNI en el sistema.'
    } else if (resp?.status === 403) {
      submitError.value = 'No tienes permisos autorizados para registrar apoderados.'
    } else if (resp?.status === 400 && resp.data && typeof resp.data === 'object') {
      const firstError = Object.values(resp.data).find((v) => typeof v === 'string' && v.length > 0)
      submitError.value = firstError ?? 'Verifica los datos ingresados.'
    } else {
      submitError.value = 'No se pudo registrar al apoderado. Inténtalo nuevamente.'
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-end justify-center bg-[#102c23]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-apoderado-title"
      @keydown.esc="handleCancel"
    >
      <div
        class="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-[#dedfd5] bg-[#fffdf8] shadow-2xl sm:max-w-2xl sm:rounded-3xl"
      >
        <!-- Encabezado -->
        <div
          class="flex items-start justify-between gap-4 border-b border-[#dedfd5] bg-[#203d34] px-6 py-5 text-white"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e9bd65]/20 text-[#e9bd65]"
            >
              <IconUserPlus class="h-6 w-6" />
            </div>
            <div>
              <p class="text-[10px] font-extrabold tracking-[0.15em] text-[#e9bd65]">
                NUEVO APODERADO · FAMILIA
              </p>
              <h2 id="modal-apoderado-title" class="h2-hero-white mt-1 text-xl font-semibold text-white">
                Registrar apoderado
              </h2>
              <p class="mt-1 text-sm text-[#e0eee2]">
                Completa los datos de contacto para asociar al apoderado directamente a la matrícula.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar formulario"
            :disabled="saving"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-50"
            @click="handleCancel"
          >
            <IconX class="h-5 w-5" />
          </button>
        </div>

        <!-- Cuerpo -->
        <form class="space-y-4 p-6" @submit.prevent="handleSubmit">
          <p class="text-xs text-gray-500">
            Los campos marcados con <span class="font-bold text-[#995735]">*</span> son obligatorios.
          </p>

          <p
            v-if="submitError"
            role="alert"
            class="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            <IconAlertCircle class="h-5 w-5 shrink-0" />
            {{ submitError }}
          </p>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <!-- DNI -->
            <div>
              <label for="apo-dni" class="label mb-1.5 block font-semibold text-[#263c34]">
                DNI <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconId class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="apo-dni"
                  v-model="form.dni"
                  type="text"
                  inputmode="numeric"
                  maxlength="8"
                  placeholder="8 dígitos (ej. 44556677)"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                  @blur="touched.dni = true"
                />
              </div>
              <p v-if="touched.dni && fieldErrors.dni" class="mt-1 text-xs font-medium text-red-600">
                {{ fieldErrors.dni }}
              </p>
            </div>

            <!-- Teléfono -->
            <div>
              <label for="apo-telefono" class="label mb-1.5 block font-semibold text-[#263c34]">
                Teléfono / Celular <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconPhone class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="apo-telefono"
                  v-model="form.telefono"
                  type="tel"
                  maxlength="15"
                  placeholder="Ej. 987654321"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                  @blur="touched.telefono = true"
                />
              </div>
              <p
                v-if="touched.telefono && fieldErrors.telefono"
                class="mt-1 text-xs font-medium text-red-600"
              >
                {{ fieldErrors.telefono }}
              </p>
            </div>

            <!-- Nombres -->
            <div>
              <label for="apo-nombres" class="label mb-1.5 block font-semibold text-[#263c34]">
                Nombres <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconUser class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="apo-nombres"
                  v-model="form.nombres"
                  type="text"
                  maxlength="80"
                  placeholder="Ej. Lucía"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                  @blur="touched.nombres = true"
                />
              </div>
              <p
                v-if="touched.nombres && fieldErrors.nombres"
                class="mt-1 text-xs font-medium text-red-600"
              >
                {{ fieldErrors.nombres }}
              </p>
            </div>

            <!-- Apellidos -->
            <div>
              <label for="apo-apellidos" class="label mb-1.5 block font-semibold text-[#263c34]">
                Apellidos <span class="text-[#995735]">*</span>
              </label>
              <div class="relative">
                <IconUser class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  id="apo-apellidos"
                  v-model="form.apellidos"
                  type="text"
                  maxlength="80"
                  placeholder="Ej. Fernández Quispe"
                  class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                  @blur="touched.apellidos = true"
                />
              </div>
              <p
                v-if="touched.apellidos && fieldErrors.apellidos"
                class="mt-1 text-xs font-medium text-red-600"
              >
                {{ fieldErrors.apellidos }}
              </p>
            </div>
          </div>

          <!-- Correo electrónico -->
          <div>
            <label for="apo-email" class="label mb-1.5 block font-semibold text-[#263c34]">
              Correo electrónico <span class="text-[#995735]">*</span>
            </label>
            <div class="relative">
              <IconMail class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="apo-email"
                v-model="form.email"
                type="email"
                maxlength="120"
                placeholder="Ej. lucia.fernandez@email.com"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                @blur="touched.email = true"
              />
            </div>
            <p v-if="touched.email && fieldErrors.email" class="mt-1 text-xs font-medium text-red-600">
              {{ fieldErrors.email }}
            </p>
          </div>

          <!-- Dirección -->
          <div>
            <label for="apo-direccion" class="label mb-1.5 block font-semibold text-[#263c34]">
              Dirección domiciliaria <span class="text-[#995735]">*</span>
            </label>
            <div class="relative">
              <IconMapPin class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="apo-direccion"
                v-model="form.direccion"
                type="text"
                maxlength="200"
                placeholder="Ej. Av. Los Jardines 450, Lima"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-4 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                @blur="touched.direccion = true"
              />
            </div>
            <p
              v-if="touched.direccion && fieldErrors.direccion"
              class="mt-1 text-xs font-medium text-red-600"
            >
              {{ fieldErrors.direccion }}
            </p>
          </div>

          <!-- Contraseña inicial opcional -->
          <div class="rounded-2xl border border-[#dedfd5] bg-[#f8f5ee] p-4">
            <label for="apo-password" class="label mb-1.5 block font-semibold text-[#263c34]">
              Contraseña inicial de acceso (opcional)
            </label>
            <div class="relative">
              <IconLock class="absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                id="apo-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                maxlength="60"
                placeholder="Mínimo 6 caracteres (dejar vacío para clave interna)"
                class="focus:border-primary focus:ring-primary/20 w-full rounded-xl border border-[#cbd8ce] bg-white py-2.5 pr-11 pl-11 text-gray-800 transition-colors focus:ring-2 focus:outline-none"
                @blur="touched.password = true"
              />
              <button
                type="button"
                :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                class="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                @click="showPassword = !showPassword"
              >
                <IconEye v-if="!showPassword" class="h-5 w-5" />
                <IconEyeOff v-else class="h-5 w-5" />
              </button>
            </div>
            <p
              v-if="touched.password && fieldErrors.password"
              class="mt-1 text-xs font-medium text-red-600"
            >
              {{ fieldErrors.password }}
            </p>
            <p v-else class="mt-1.5 text-xs text-gray-600">
              Si ingresas una contraseña, el apoderado podrá iniciar sesión con su DNI. Si la dejas
              vacía, se asignará una clave interna segura hasta activar su cuenta.
            </p>
          </div>

          <!-- Botones -->
          <div class="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              :disabled="saving"
              class="rounded-xl border border-[#cbd8ce] bg-white px-5 py-3 text-sm font-semibold text-[#263c34] transition-colors hover:bg-gray-50 disabled:opacity-60"
              @click="handleCancel"
            >
              Cancelar y volver
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="bg-primary hover:bg-primary-dark flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-70"
            >
              <IconLoader2 v-if="saving" class="h-5 w-5 animate-spin" />
              <IconDeviceFloppy v-else class="h-5 w-5" />
              {{ saving ? 'Registrando apoderado...' : 'Guardar apoderado' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>
