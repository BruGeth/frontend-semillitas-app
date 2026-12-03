import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import type { LoginResponse, User, UserRole } from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export type { User, UserRole }

// ============================================
// STORE
// ============================================
export const useAuthStore = defineStore('auth', () => {
  // Estado
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const isLoading = ref(false)

  // Getters
  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const userRole = computed(() => user.value?.role || null)
  const userName = computed(() => user.value?.name || '')

  // Permisos por rol
  const permissions = computed(() => {
    const role = userRole.value

    return {
      // Directora - acceso total
      canAccessEnrollment: role === 'directora',
      canManageSalones: role === 'directora',
      canAccessAttendance: role === 'directora' || role === 'docente',
      canAccessGrades: role === 'directora' || role === 'docente',
      canViewReport: role === 'directora',
      canMarkChildAttendance: role === 'docente',
      canMarkTeacherAttendance: role === 'docente' || role === 'directora',
      canUploadExcel: role === 'directora',
      canDownloadExcel: role === 'directora',
      canEvaluateGrades: role === 'docente' || role === 'directora',
      canAccessConsultation: role === 'padre',
      // Padre solo lee
      canEdit: role !== 'padre',
    }
  })

  // Actions
  async function login(dni: string, password: string): Promise<boolean> {
    isLoading.value = true

    try {
      const { data } = await api.post<LoginResponse>('/api/auth/login', { dni, password })

      user.value = {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email ?? '',
        role: data.user.role,
        section: data.user.section ?? undefined,
      }
      token.value = data.token

      // Guardar en localStorage para persistir
      localStorage.setItem('auth_user', JSON.stringify(user.value))
      localStorage.setItem('auth_token', data.token)

      return true
    } catch {
      return false
    } finally {
      isLoading.value = false
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('auth_user')
    localStorage.removeItem('auth_token')
  }

  function isJwtExpired(jwt: string): boolean {
    try {
      const payloadSegment = jwt.split('.')[1]
      if (!payloadSegment) return true
      const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/')
      const payload = JSON.parse(atob(base64)) as { exp?: number }
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now()
    } catch {
      return true
    }
  }

  function restoreSession() {
    const savedUser = localStorage.getItem('auth_user')
    const savedToken = localStorage.getItem('auth_token')

    if (savedUser && savedToken && !isJwtExpired(savedToken)) {
      user.value = JSON.parse(savedUser)
      token.value = savedToken
    } else if (savedUser || savedToken) {
      logout()
    }
  }

  // Verificar si tiene permiso para acceder a una ruta
  function canAccessRoute(routeName: string): boolean {
    const role = userRole.value

    // Rutas públicas - todos pueden acceder
    const publicRoutes = ['home', 'login', 'forgot-password', 'not-found']
    if (publicRoutes.includes(routeName)) return true

    // Si no está autenticado, no puede acceder a rutas protegidas
    if (!isAuthenticated.value) return false

    // Verificar permisos por rol
    const routePermissions: Record<string, UserRole[]> = {
      'dashboard-home': ['directora', 'docente', 'padre'],
      'enrollments-list': ['directora'],
      'enrollment-create': ['directora'],
      'enrollment-detail': ['directora'],
      salones: ['directora'],
      attendance: ['directora', 'docente'],
      'teacher-history': ['directora', 'docente'],
      'mark-child-attendance': ['docente'],
      'attendance-report': ['directora'],
      grades: ['directora', 'docente'],
      'grade-evaluation': ['directora', 'docente'],
      'grade-download': ['directora'],
      consultation: ['padre'],
    }

    const allowedRoles = routePermissions[routeName]
    if (!allowedRoles) return true // Si no está definido, permitir

    return allowedRoles.includes(role as UserRole)
  }

  return {
    // Estado
    user,
    token,
    isLoading,
    // Getters
    isAuthenticated,
    userRole,
    userName,
    permissions,
    // Actions
    login,
    logout,
    restoreSession,
    canAccessRoute,
  }
})
