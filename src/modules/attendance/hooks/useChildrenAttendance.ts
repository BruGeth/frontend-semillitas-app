import { computed, reactive, ref } from 'vue'

import { todayISO } from '@/shared/helpers/date'
import type { EstadoAsistencia, NinoAcademico, Salon, Turno } from '@/shared/interfaces/api'
import { getNinosPorSalon } from '@/shared/services/academico.service'
import { getAsistenciasPorSalon, registrarAsistenciaNino } from '@/shared/services/asistencia.service'
import { getSalones } from '@/shared/services/salon.service'

export function useChildrenAttendance() {
  const salones = ref<Salon[]>([])
  const selectedSalonId = ref('')
  const children = ref<NinoAcademico[]>([])
  const estados = reactive<Record<number, EstadoAsistencia>>({})

  const loadingSalones = ref(false)
  const loadingChildren = ref(false)
  const saving = ref(false)
  const savedMessage = ref('')
  const errorMessage = ref('')

  const turno = ref<Turno>('MANANA')

  const total = computed(() => children.value.length)
  const presentes = computed(
    () =>
      children.value.filter((n) => estados[n.id] !== undefined && estados[n.id] !== 'FALTA').length,
  )
  const ausentes = computed(
    () => children.value.filter((n) => estados[n.id] === 'FALTA').length,
  )

  async function loadSalones() {
    loadingSalones.value = true
    try {
      salones.value = await getSalones()
      if (salones.value.length > 0 && !selectedSalonId.value && salones.value[0]) {
        selectedSalonId.value = String(salones.value[0].id)
        await onSalonChange()
      }
    } catch {
      errorMessage.value = 'No se pudieron cargar los salones.'
    } finally {
      loadingSalones.value = false
    }
  }

  async function onSalonChange() {
    errorMessage.value = ''
    savedMessage.value = ''
    if (!selectedSalonId.value) {
      children.value = []
      for (const key of Object.keys(estados)) delete estados[Number(key)]
      return
    }

    const salonId = Number(selectedSalonId.value)
    const salon = salones.value.find((s) => s.id === salonId)
    if (!salon) return
    turno.value = salon.turno

    loadingChildren.value = true
    try {
      const [alumnosSalon, existentes] = await Promise.all([
        getNinosPorSalon(salonId),
        getAsistenciasPorSalon(salonId, todayISO()),
      ])

      children.value = alumnosSalon

      const map: Record<number, EstadoAsistencia> = {}
      for (const n of children.value) map[n.id] = 'ASISTIO'
      for (const a of existentes) if (map[a.nino.id] !== undefined) map[a.nino.id] = a.estado

      for (const key of Object.keys(estados)) delete estados[Number(key)]
      Object.assign(estados, map)
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status
      if (status === 403) {
        errorMessage.value = 'No tienes permiso para acceder a los estudiantes de este salón.'
      } else {
        errorMessage.value = 'No se pudieron cargar los niños del salón.'
      }
    } finally {
      loadingChildren.value = false
    }
  }

  function setEstado(ninoId: number, estado: EstadoAsistencia) {
    estados[ninoId] = estado
  }

  async function save() {
    if (!selectedSalonId.value || children.value.length === 0) return
    saving.value = true
    savedMessage.value = ''
    errorMessage.value = ''

    try {
      const salonId = Number(selectedSalonId.value)
      const fecha = todayISO()
      await Promise.all(
        children.value.map((n) =>
          registrarAsistenciaNino({
            ninoId: n.id,
            salonId,
            fecha,
            turno: turno.value,
            estado: estados[n.id] ?? 'ASISTIO',
          }),
        ),
      )
      savedMessage.value = 'Asistencia guardada correctamente.'
    } catch {
      errorMessage.value = 'Ocurrió un error al guardar la asistencia.'
    } finally {
      saving.value = false
    }
  }

  return {
    salones,
    selectedSalonId,
    children,
    estados,
    turno,
    loadingSalones,
    loadingChildren,
    saving,
    savedMessage,
    errorMessage,
    total,
    presentes,
    ausentes,
    loadSalones,
    onSalonChange,
    setEstado,
    save,
  }
}
