import type {
  AsistenciaFamilia,
  Calificacion,
  DocenteResumen,
  EstadoMatricula,
  EvaluacionItem,
  HijoFamilia,
  NinoAcademico,
} from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function getDocentesActivos(): Promise<DocenteResumen[]> {
  const { data } = await api.get('/api/academico/docentes')
  return data
}

export async function getNinosPorSalon(salonId: number): Promise<NinoAcademico[]> {
  const { data } = await api.get(`/api/academico/salones/${salonId}/ninos`)
  return data
}

export async function getDetalleNino(ninoId: number): Promise<NinoAcademico> {
  const { data } = await api.get(`/api/academico/ninos/${ninoId}`)
  return data
}

export async function asignarSalonNino(
  ninoId: number,
  payload: { salonId: number | null; estadoMatricula?: EstadoMatricula },
): Promise<NinoAcademico> {
  const { data } = await api.patch(`/api/academico/ninos/${ninoId}/asignacion`, payload)
  return data
}

export async function getEvaluaciones(
  salonId: number,
  area?: string,
  periodo?: string,
): Promise<EvaluacionItem[]> {
  const { data } = await api.get('/api/academico/evaluaciones', {
    params: { salonId, ...(area ? { area } : {}), ...(periodo ? { periodo } : {}) },
  })
  return data
}

export async function guardarEvaluacion(payload: {
  ninoId: number
  area: string
  periodo: string
  calificacion: Calificacion
  conclusion?: string
}): Promise<EvaluacionItem> {
  const { data } = await api.post('/api/academico/evaluaciones', payload)
  return data
}

export async function actualizarEvaluacion(
  id: number,
  payload: { calificacion: Calificacion; conclusion?: string },
): Promise<EvaluacionItem> {
  const { data } = await api.put(`/api/academico/evaluaciones/${id}`, payload)
  return data
}

export async function getMisHijos(): Promise<HijoFamilia[]> {
  const { data } = await api.get('/api/familia/hijos')
  return data
}

export async function getAsistenciasHijo(ninoId: number): Promise<AsistenciaFamilia[]> {
  const { data } = await api.get(`/api/familia/hijos/${ninoId}/asistencias`)
  return data
}

export async function getEvaluacionesHijo(ninoId: number): Promise<EvaluacionItem[]> {
  const { data } = await api.get(`/api/familia/hijos/${ninoId}/evaluaciones`)
  return data
}
