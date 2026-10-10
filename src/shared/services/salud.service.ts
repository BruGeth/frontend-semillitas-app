import type { ControlSalud } from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function registrarControlSalud(payload: {
  ninoId: number
  tipo: string
  fecha: string
  pesoKg?: number
  tallaCm?: number
  proximaFecha?: string
  alerta?: boolean
  observacion?: string
}): Promise<ControlSalud> {
  const { data } = await api.post('/api/salud', payload)
  return data
}

export async function getControlesPorNino(ninoId: number): Promise<ControlSalud[]> {
  const { data } = await api.get(`/api/salud/nino/${ninoId}`)
  return data
}

export async function getAlertasSalud(): Promise<ControlSalud[]> {
  const { data } = await api.get('/api/salud/alertas')
  return data
}

export async function getProximosControles(dias = 30): Promise<ControlSalud[]> {
  const { data } = await api.get('/api/salud/proximos', { params: { dias } })
  return data
}
