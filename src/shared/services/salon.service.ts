import type { Salon, Turno } from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function getSalones(): Promise<Salon[]> {
  const { data } = await api.get('/api/salones')
  return data
}

export async function getSalon(id: number): Promise<Salon> {
  const { data } = await api.get(`/api/salones/${id}`)
  return data
}

export async function createSalon(payload: {
  nombre: string
  edad: number
  turno: Turno
  capacidad: number
  docenteId?: number
}): Promise<Salon> {
  const { data } = await api.post('/api/salones', payload)
  return data
}
