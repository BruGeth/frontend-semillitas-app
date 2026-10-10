import type { Matricula, Nino } from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function preinscribirNino(payload: {
  dniNino: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  dniApoderado: string
}): Promise<{ id: number; codigo: string; estado: string }> {
  const { data } = await api.post('/api/matriculas', payload)
  return data
}

export async function buscarNinos(texto = ''): Promise<Nino[]> {
  const { data } = await api.get('/api/matriculas/ninos', { params: { texto } })
  return data
}

export type { Matricula }
