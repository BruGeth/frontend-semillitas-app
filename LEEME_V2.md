# Semillitas del Saber — V2 editorial

Aplicar en la raíz del frontend original o de la V1, en una rama de Git. No cambia API, permisos, store, rutas ni dependencias. La fotografía es generada para el proyecto, no representa alumnos reales. Las fuentes Fraunces y Manrope se cargan desde Google Fonts, con respaldo local/sistema. No se introducen indicadores ficticios; se conservan las estadísticas existentes y los accesos por rol.

## Archivos
- `index.html`
- `src/global.css`
- `public/images/semillitas-aula.webp`
- `src/pages/home/HomePage.vue`
- `src/pages/dashboard/DashboardPage.vue`
- `src/shared/layouts/DashboardLayout.vue`
- `src/modules/attendance/pages/attendance-report/AttendanceReportPage.vue`
- `src/modules/attendance/pages/mark-child-attendance/MarkChildAttendancePage.vue`
- `src/modules/auth/layouts/AuthLayout.vue`
- `src/modules/auth/pages/login/LoginPage.vue`
- `src/modules/auth/pages/forgot-password/ForgotPasswordPage.vue`

## Validación local
1. Guardar cambios previos y crear rama.
2. Extraer el ZIP en la raíz. Si aplicaste V1, puedes eliminar public/images/semillitas-garden.svg (ya no se usa).
3. Conservar la configuración de API que ya funciona.
4. Ejecutar `pnpm install --frozen-lockfile` si faltan dependencias, `pnpm dev` y `pnpm build`.
5. Revisar página pública, login, dashboards de los tres roles, navegación móvil y módulos internos. Repetir Lighthouse después de desplegar.

Validación realizada: comparación estática con el código original. No se pudo compilar ni probar en navegador por falta de dependencias y acceso a red en el entorno de edición.
