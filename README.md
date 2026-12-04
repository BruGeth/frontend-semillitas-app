# Frontend — Sistema Semillitas

Aplicación web en Vue 3, TypeScript, Vite y Tailwind CSS para la gestión escolar del colegio inicial Semillitas.

## Requisitos e Instalación Local

```sh
pnpm install
```

Configurar el endpoint del backend en `.env.local` (opcional en desarrollo si corre en localhost):

```sh
VITE_API_URL=https://backend-semillitas-app-fmjo.onrender.com
```

### Desarrollo, Validación y Compilación

```sh
pnpm dev        # Servidor local de desarrollo
pnpm build      # Verificación TypeScript (vue-tsc) + build de producción
pnpm lint       # Oxlint + ESLint
```

## Módulos por Rol

- **Directora (`directora`)**: Matrículas (creación con búsqueda/registro de apoderado y asignación de salón), Salones, Asistencia docente y Reporte general (`/attendance/report`), Calificaciones (`/grades`).
- **Docente (`docente`)**: Marcado de asistencia diaria propia y de niños de su salón (`/attendance`), historial docente (`/attendance/history`), registro de calificaciones y conclusiones (`/grades`).
- **Padre / Apoderado (`padre`)**: Consulta de hijos vinculados, salón, docente a cargo, asistencia diaria y calificaciones (`/consultation`).

## Despliegue en Vercel

- `vercel.json` configura el rewrite SPA (`/(.*) -> /index.html`) para permitir recargas directas en cualquier ruta sin errores `404`.
- Variable de entorno requerida en Vercel: `VITE_API_URL` apuntando al servicio backend en Render.
