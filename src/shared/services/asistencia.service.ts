import type {
  Asistencia,
  AsistenciaDocente,
  EstadoAsistencia,
  Turno,
} from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function registrarAsistenciaNino(payload: {
  ninoId: number
  salonId: number
  fecha: string
  hora?: string
  turno: Turno
  estado: EstadoAsistencia
}): Promise<Asistencia> {
  const { data } = await api.post('/api/asistencias/ninos', payload)
  return data
}

export async function getAsistenciasPorSalon(
  salonId: number,
  fecha?: string,
): Promise<Asistencia[]> {
  const { data } = await api.get(`/api/asistencias/salon/${salonId}`, {
    params: fecha ? { fecha } : undefined,
  })
  return data
}

export async function getHistorialPorNino(ninoId: number): Promise<Asistencia[]> {
  const { data } = await api.get(`/api/asistencias/nino/${ninoId}`)
  return data
}

export async function marcarAsistenciaDocente(payload: {
  fecha: string
  horaEntrada?: string
  horaSalida?: string
}): Promise<AsistenciaDocente> {
  const { data } = await api.post('/api/asistencias/docente', payload)
  return data
}

export async function getMiAsistenciaHoy(): Promise<AsistenciaDocente | null> {
  const { data } = await api.get('/api/asistencias/docente/hoy', {
    validateStatus: (status) => status === 200 || status === 204,
  })
  if (!data) return null
  return data
}
