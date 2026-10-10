import type { Auditoria } from '@/shared/interfaces/api'
import { api } from '@/shared/services/api'

export async function getUltimosEventos(): Promise<Auditoria[]> {
  const { data } = await api.get('/api/auditoria')
  return data
}
