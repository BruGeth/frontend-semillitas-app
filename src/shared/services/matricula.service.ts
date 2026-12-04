import type {
  ApoderadoResponse,
  Matricula,
  Nino,
  RegistrarApoderadoPayload,
} from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function preinscribirNino(payload: {
  dniNino: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  dniApoderado: string
  salonId?: number | null
}): Promise<{ id: number; codigo: string; estado: string }> {
  const { data } = await api.post('/api/matriculas', payload)
  return data
}

export async function buscarNinos(texto = ''): Promise<Nino[]> {
  const { data } = await api.get('/api/matriculas/ninos', { params: { texto } })
  return data
}

export async function buscarApoderadoPorDni(dni: string): Promise<ApoderadoResponse> {
  const { data } = await api.get(`/api/matriculas/apoderados/${encodeURIComponent(dni)}`)
  return data
}

export async function registrarApoderado(
  payload: RegistrarApoderadoPayload,
): Promise<ApoderadoResponse> {
  const { data } = await api.post('/api/matriculas/apoderados', payload)
  return data
}

export type { ApoderadoResponse, Matricula, RegistrarApoderadoPayload }
