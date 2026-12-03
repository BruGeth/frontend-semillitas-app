<template>
  <div class="min-h-screen bg-white">
    <!-- ========== NAVBAR ========== -->
    <nav class="fixed top-0 right-0 left-0 z-50 bg-white/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2">
          <div class="bg-primary flex h-10 w-10 items-center justify-center rounded-xl">
            <IconSeedling class="h-6 w-6 text-white" />
          </div>
          <span class="editorial-brand">Semillitas <small>DEL SABER</small></span>
        </router-link>

        <!-- Botón Login / Dashboard -->
        <router-link
          v-if="authStore.isAuthenticated"
          to="/dashboard"
          class="bg-primary hover:bg-primary-dark flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white transition-colors"
        >
          <IconLayoutDashboard class="h-5 w-5" />
          Mi Panel
        </router-link>
        <router-link
          v-else
          to="/login"
          class="bg-primary hover:bg-primary-dark flex items-center gap-2 rounded-xl px-5 py-2.5 font-semibold text-white transition-colors"
        >
          <IconLogin class="h-5 w-5" />
          Ingresar
        </router-link>
      </div>
    </nav>

    <!-- ========== HERO ========== -->
    <section class="hero-section relative flex min-h-screen items-center justify-center">
      <!-- Overlay degradado -->
      <div class="hero-overlay absolute inset-0" />

      <!-- Contenido hero -->
      <div class="hero-copy relative z-10 mx-auto max-w-7xl px-4 py-32 sm:px-6 lg:px-8">
        <span
          class="h1-badge-primary bg-white/15 text-white mb-6 inline-block rounded-full px-5 py-2 backdrop-blur-sm"
        >
          Educación Inicial
        </span>

        <h1 class="display-white mb-6 text-white">Sembramos hoy,<br /><em>crecemos juntos.</em></h1>

        <p class="lead-white mb-10 max-w-xl text-white/90">
          Una comunidad que acompaña cada descubrimiento. Conecta la gestión escolar, el aula y la familia en un solo espacio.
        </p>

        <div class="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <router-link
            to="/login"
            class="hero-cta flex items-center gap-2 rounded-2xl px-8 py-4 font-semibold transition-all"
          >
            <IconArrowRight class="h-5 w-5" />
            Comenzar ahora
          </router-link>
          <a
            href="#caracteristicas"
            class="flex items-center gap-2 rounded-2xl border-2 border-white/40 px-8 py-4 font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/10"
          >
            Conocer más
          </a>
        </div>
      </div>
      <div class="hero-photo"><img src="/images/semillitas-aula.webp" alt="Docente y niños aprendiendo a cultivar una planta" width="1440" height="960" fetchpriority="high" /><div class="hero-photo-caption"><span>01 / APRENDER HACIENDO</span><strong>La curiosidad es la primera semilla.</strong></div></div>
    </section>

    <!-- ========== CARACTERÍSTICAS ========== -->
    <section id="caracteristicas" class="bg-gray-50 py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mb-14 text-center">
          <span
            class="h1-badge-primary bg-primary/20 text-primary mb-4 inline-block rounded-full px-5 py-2"
          >
            Nuestros módulos
          </span>
          <h2 class="h2-hero mb-4 text-gray-900">Cada día cuenta, cada niño importa</h2>
          <p class="lead2 text-gray-500">
            Herramientas simples para el día a día de docentes, directores y padres.
          </p>
        </div>

        <div class="grid gap-6 md:grid-cols-3">
          <!-- Matrícula -->
          <div
            class="group rounded-3xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <div class="bg-primary/10 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl">
              <IconClipboardList class="text-primary h-8 w-8" />
            </div>
            <h3 class="h3-card mb-3 text-gray-900">Matrícula</h3>
            <p class="p text-gray-500">
              Registra a los nuevos alumnos, gestiona turnos y secciones, y consulta la información
              de cada niño desde un solo lugar.
            </p>
          </div>

          <!-- Asistencia -->
          <div
            class="group rounded-3xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <div
              class="bg-secondary/10 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl"
            >
              <IconCalendarCheck class="text-secondary h-8 w-8" />
            </div>
            <h3 class="h3-card mb-3 text-gray-900">Asistencia</h3>
            <p class="p text-gray-500">
              Marca la asistencia diaria de docentes y alumnos, y revisa el historial completo de
              puntualidad y faltas.
            </p>
          </div>

          <!-- Evaluaciones -->
          <div
            class="group rounded-3xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <div class="bg-tertiary/10 mb-6 flex h-16 w-16 items-center justify-center rounded-2xl">
              <IconFileSpreadsheet class="text-tertiary h-8 w-8" />
            </div>
            <h3 class="h3-card mb-3 text-gray-900">Evaluaciones</h3>
            <p class="p text-gray-500">
              Evalúa por competencias, sube tus archivos SIAGIE y genera reportes descargables en
              Excel sin complicaciones.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ========== CTA FINAL ========== -->
    <section class="from-primary to-primary-dark bg-gradient-to-r py-16">
      <div class="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <h2 class="h2-hero-white mb-4 text-white">Hagamos crecer nuestra comunidad</h2>
        <p class="lead-white mx-auto mb-8 max-w-xl text-white/90">
          Únete a la comunidad Semillitas y simplifica la gestión de tu institución educativa.
        </p>
        <router-link
          to="/login"
          class="text-primary inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 font-semibold shadow-xl transition-all hover:shadow-2xl"
        >
          <IconLogin class="h-5 w-5" />
          Iniciar sesión
        </router-link>
      </div>
    </section>

    <!-- ========== FOOTER ========== -->
    <footer class="bg-gray-900 py-12">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div class="flex items-center gap-2">
            <div class="bg-primary flex h-10 w-10 items-center justify-center rounded-xl">
              <IconSeedling class="h-6 w-6 text-white" />
            </div>
            <label class="label-white font-semibold">Semillitas</label>
          </div>

          <p class="small-white text-white/60">
            © 2026 Semillitas del Saber. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import {
  IconArrowRight,
  IconCalendarCheck,
  IconClipboardList,
  IconFileSpreadsheet,
  IconLayoutDashboard,
  IconLogin,
  IconSeedling,
} from '@tabler/icons-vue'

import { useAuthStore } from '@/stores/auth.store'

const authStore = useAuthStore()
</script>

