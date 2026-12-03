<template>
  <div class="school-dashboard">
    <!-- Header -->
    <header class="dashboard-welcome">
      <div class="dashboard-welcome-inner">
        <div>
          <p class="dashboard-kicker">{{ roleCopy.kicker }}</p>
          <h1 class="h2-hero-white text-2xl font-bold text-white">Hola, {{ authStore.userName }}</h1>
          <p class="dashboard-role">{{ roleLabel }}</p><p class="dashboard-subtitle">{{ roleCopy.description }}</p>
        </div>
        <button
          @click="handleLogout"
          class="dashboard-exit"
        >
          <IconLogout class="h-5 w-5" />
          Salir
        </button>
      </div>
      <img src="/images/semillitas-aula.webp" alt="" class="dashboard-art" width="1440" height="960" />
    </header>

    <!-- Contenido principal -->
    <div class="dashboard-body"><div class="dashboard-date"><span>SEMILLITAS / MI ESPACIO</span><span>{{ todayLabel }}</span></div>
      <!-- Resumen de matrícula (directora y docente) -->
      <section v-if="canViewEnrollmentStats && statsLoaded" class="mb-6">
        <h2 class="dashboard-section-title">Resumen de matrícula</h2>
        <div class="grid grid-cols-2 gap-4">
          <!-- Turno Mañana -->
          <div class="dashboard-stat rounded-2xl bg-white p-5">
            <div class="mb-3 flex items-center gap-3">
              <div class="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-xl">
                <IconSun class="text-primary h-5 w-5" />
              </div>
              <span class="label text-gray-600">Mañana</span>
            </div>
            <p class="display text-primary text-3xl font-bold">{{ stats.manana }}</p>
            <p class="small text-gray-600">niños matriculados</p>
          </div>

          <!-- Turno Tarde -->
          <div class="dashboard-stat rounded-2xl bg-white p-5">
            <div class="mb-3 flex items-center gap-3">
              <div class="bg-secondary/10 flex h-10 w-10 items-center justify-center rounded-xl">
                <IconMoon class="text-secondary h-5 w-5" />
              </div>
              <span class="label text-gray-600">Tarde</span>
            </div>
            <p class="display text-secondary text-3xl font-bold">{{ stats.tarde }}</p>
            <p class="small text-gray-600">niños matriculados</p>
          </div>
        </div>
      </section>

      <!-- Accesos rápidos -->
      <section class="mb-6">
        <h2 class="dashboard-section-title">{{ roleCopy.section }}</h2>
        <p class="dashboard-section-note">{{ roleCopy.note }}</p>
        <div class="dashboard-links">
          <!-- Matrícula (solo directora) -->
          <router-link
            v-if="authStore.permissions.canAccessEnrollment"
            to="/enrollments"
            class="dashboard-link"
          >
            <div class="bg-primary/10 flex h-14 w-14 items-center justify-center rounded-2xl">
              <IconClipboardList class="text-primary h-7 w-7" />
            </div>
            <div class="flex-1">
              <h3 class="dashboard-link-title">Matrícula</h3>
              <p class="small text-gray-500">Gestionar alumnos matriculados</p>
            </div>
            <IconChevronRight class="h-5 w-5 text-gray-400" />
          </router-link>

          <!-- Asistencia (directora y docente) -->
          <router-link
            v-if="authStore.permissions.canAccessAttendance"
            to="/attendance"
            class="dashboard-link"
          >
            <div class="bg-secondary/10 flex h-14 w-14 items-center justify-center rounded-2xl">
              <IconCheck class="text-secondary h-7 w-7" />
            </div>
            <div class="flex-1">
              <h3 class="dashboard-link-title">Asistencia</h3>
              <p class="small text-gray-500">Marcar y consultar asistencia</p>
            </div>
            <IconChevronRight class="h-5 w-5 text-gray-400" />
          </router-link>

          <!-- Notas (directora y docente) -->
          <router-link
            v-if="authStore.permissions.canAccessGrades"
            :to="authStore.userRole === 'docente' ? '/grades/evaluate' : '/grades'"
            class="dashboard-link"
          >
            <div class="bg-tertiary/10 flex h-14 w-14 items-center justify-center rounded-2xl">
              <IconFileSpreadsheet class="text-tertiary h-7 w-7" />
            </div>
            <div class="flex-1">
              <h3 class="dashboard-link-title">Notas</h3>
              <p class="small text-gray-500">Evaluar y registrar notas</p>
            </div>
            <IconChevronRight class="h-5 w-5 text-gray-400" />
          </router-link>

          <!-- Salones (solo directora) -->
          <router-link
            v-if="authStore.permissions.canManageSalones"
            to="/salones"
            class="dashboard-link"
          >
            <div class="bg-primary/10 flex h-14 w-14 items-center justify-center rounded-2xl">
              <IconSchool class="text-primary h-7 w-7" />
            </div>
            <div class="flex-1">
              <h3 class="dashboard-link-title">Salones</h3>
              <p class="small text-gray-500">Configurar aulas, turnos y docentes</p>
            </div>
            <IconChevronRight class="h-5 w-5 text-gray-400" />
          </router-link>

          <!-- Consulta (solo padre) -->
          <router-link
            v-if="authStore.permissions.canAccessConsultation"
            to="/consultation"
            class="dashboard-link"
          >
            <div class="bg-primary/10 flex h-14 w-14 items-center justify-center rounded-2xl">
              <IconHelpCircle class="text-primary h-7 w-7" />
            </div>
            <div class="flex-1">
              <h3 class="dashboard-link-title">Consulta</h3>
              <p class="small text-gray-500">Información de tu hijo</p>
            </div>
            <IconChevronRight class="h-5 w-5 text-gray-400" />
          </router-link>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import {
  IconCheck,
  IconChevronRight,
  IconClipboardList,
  IconFileSpreadsheet,
  IconHelpCircle,
  IconLogout,
  IconMoon,
  IconSchool,
  IconSun,
} from '@tabler/icons-vue'

import { getNinosPorSalon } from '@/shared/services/academico.service'
import { buscarNinos } from '@/shared/services/matricula.service'
import { getSalones } from '@/shared/services/salon.service'
import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
const router = useRouter()

// Etiqueta del rol para el subtítulo del header
const roleLabel = computed(() => {
  switch (authStore.userRole) {
    case 'directora':
      return 'Directora'
    case 'docente':
      return `Docente • Sección ${authStore.user?.section || 'A'}`
    case 'padre':
      return 'Padre de familia'
    default:
      return ''
  }
})

// Stats de matrícula visibles para directora y docente
const canViewEnrollmentStats = computed(
  () => authStore.userRole === 'directora' || authStore.userRole === 'docente',
)

const todayLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

const roleCopy = computed(() => {
  if (authStore.userRole === 'docente') return { kicker: 'EL DÍA EN TU AULA', description: 'Más tiempo para enseñar, menos tiempo para organizar. Aquí empieza tu jornada.', section: 'Tu aula, a un clic', note: 'Registra la asistencia y acompaña los aprendizajes de tu sección.' }
  if (authStore.userRole === 'padre') return { kicker: 'ESCUELA Y FAMILIA', description: 'Cada pequeño avance merece ser acompañado. Mantente cerca de su camino escolar.', section: 'Su crecimiento, cerca de ti', note: 'Accede a la información escolar de tu hijo desde tu espacio familiar.' }
  return { kicker: 'PORTAL DE DIRECCIÓN', description: 'Una mirada clara a tu comunidad. Organiza la jornada y acompaña cada etapa del aprendizaje.', section: 'Organiza tu comunidad', note: 'Accede a los módulos de gestión de tu institución.' }
})

const stats = ref({ manana: 0, tarde: 0, total: 0 })
const statsLoaded = ref(false)

async function loadStats() {
  if (!canViewEnrollmentStats.value) return
  try {
    const salones = await getSalones()
    const map: Record<number, string> = {}
    for (const s of salones) map[s.id] = s.turno

    const listaNinos =
      authStore.userRole === 'directora'
        ? await buscarNinos('')
        : (await Promise.all(salones.map((s) => getNinosPorSalon(s.id)))).flat()

    let manana = 0
    let tarde = 0
    for (const n of listaNinos) {
      const turno = n.salonId != null ? map[n.salonId] : undefined
      if (turno === 'MANANA') manana++
      else if (turno === 'TARDE') tarde++
    }
    stats.value = { manana, tarde, total: listaNinos.length }
    statsLoaded.value = true
  } catch {
    /* el dashboard sigue funcionando sin stats */
  }
}

onMounted(loadStats)

// Cerrar sesión
function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>
