# 7.3 — Código optimizado y evidencia técnica (Frontend: Vue)

---

# Código optimizado

## Ejemplo 1 — Lazy loading de rutas (code splitting)

Cada ruta del proyecto se carga con `import()` dinámico, de modo que el navegador solo descarga el código (JavaScript y estilos) del módulo cuando el usuario navega a él. Esto reduce el tamaño inicial de la aplicación.

Archivo: `src/router/index.ts`

```ts
{
  path: '/enrollments/:id',
  name: 'enrollment-detail',
  component: () => import('@/modules/enrollment/pages/enrollment-detail/EnrollmentDetailPage.vue'),
  meta: { layout: 'dashboard' },
},
```

**Optimización:** code splitting automático por módulo de negocio — bundle inicial mínimo, carga bajo demanda.

---

## Ejemplo 2 — Layouts dinámicos desacoplados

El componente raíz lee la propiedad `meta.layout` de la ruta activa y renderiza el layout correspondiente (público, autenticación o dashboard). Agregar un layout nuevo no obliga a modificar ninguna ruta.

Archivo: `src/app/App.vue`

```vue
<template>
  <component :is="currentLayout">
    <router-view />
  </component>
</template>

<script setup lang="ts">
const layouts: Record<string, Component> = {
  app: AppLayout,
  auth: AuthLayout,
  dashboard: DashboardLayout,
}

const currentLayout = computed(() => {
  const layoutName = (route.meta?.layout as string) || 'app'
  return layouts[layoutName] || AppLayout
})
</script>
```

**Optimización:** desacoplamiento entre el shell visual y las pantallas — el sistema crece por adición, no por modificación.

---

## Ejemplo 3 — Permisos por rol centralizados (una sola fuente de verdad)

La matriz de permisos vive en el store de autenticación (Pinia). El layout y las páginas la consumen desde un único punto: cambiar una regla de autorización implica modificar un solo archivo.

Archivo: `src/stores/auth.store.ts`

```ts
const permissions = computed(() => {
  const role = userRole.value

  return {
    // Directora - acceso total
    canAccessEnrollment: role === 'directora',
    canAccessAttendance: role === 'directora' || role === 'docente',
    canAccessGrades: role === 'directora' || role === 'docente',
    canViewReport: role === 'directora',
    canMarkChildAttendance: role === 'docente',
    canMarkTeacherAttendance: role === 'docente' || role === 'directora',
    canUploadExcel: role === 'directora',
    canDownloadExcel: role === 'directora',
    canEvaluateGrades: role === 'docente' || role === 'directora',
    canAccessConsultation: role === 'padre',
  }
})
```

**Optimización:** autorización declarativa y centralizada — sin reglas dispersas en la UI, roles tipados (`directora`, `docente`, `padre`).

---

# Evidencia técnica

## B.1 — Verificación estática de tipos (TypeScript)

El proyecto usa TypeScript estricto verificado con `vue-tsc`. Ejecutar:

```sh
pnpm type-check
```

> **Resultado esperado:** sin errores de tipos. Garantiza que las interfaces de datos (roles, permisos, opciones de componentes) son correctas en tiempo de diseño.

[IMAGEN: terminal con la salida de pnpm type-check sin errores]

---

## B.2 — Compilación de producción y code splitting

Ejecutar:

```sh
pnpm build
```

> **Resultado esperado:** la tabla de chunks de Vite muestra un chunk separado por módulo (auth, enrollment, attendance, grades, consultation), confirmando el lazy loading implementado en el Ejemplo 1.

[IMAGEN: terminal con la salida de pnpm build mostrando los chunks por módulo]

---

## B.3 — Ejecución de la aplicación

Ejecutar:

```sh
pnpm dev
```

> **Resultado esperado:** la aplicación se levanta en el navegador. Capturar el flujo real: pantalla de Login → Dashboard → barra de navegación inferior con las secciones permitidas según el rol.

[IMAGEN: pantalla de Login]
[IMAGEN: Dashboard con bottom nav según rol autenticado]

---

## B.4 — Verificación de calidad de código (opcional)

Ejecutar:

```sh
pnpm lint
```

> **Resultado esperado:** sin errores de imports no utilizados ni violaciones de estilo (ESLint + oxlint + Prettier configurados).

[IMAGEN: terminal con la salida de pnpm lint limpia]

---

## B.5 — Stack tecnológico

| Tecnología | Versión | Propósito |
|---|---|---|
| Vue 3 (Composition API) | ^3.5.40 | Framework de UI |
| TypeScript | ~6.0.0 | Tipado estático |
| Vite | ^8.1.5 | Bundler y servidor de desarrollo |
| Pinia | ^4.0.2 | Estado global |
| Vue Router | ^5.2.0 | Navegación |
| Tailwind CSS | ^4.3.3 | Estilos y design tokens |
| Tabler Icons | ^3.46.0 | Iconografía |
| VeeValidate + Zod | ^4.15.1 | Validación de formularios |
| Axios | ^1.20.0 | Cliente HTTP |
| motion-v | ^2.4.2 | Animaciones |

---

## B.6 — Trazabilidad del desarrollo

Ejecutar:

```sh
git log --oneline -20
```

> **Resultado esperado:** commits organizados por funcionalidad (módulos, layouts, autenticación, componentes base, mejoras de estilo), demostrando desarrollo incremental y ordenado.

[IMAGEN: salida de git log mostrando el historial de commits]