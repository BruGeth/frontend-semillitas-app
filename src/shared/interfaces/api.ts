export type UserRole = 'directora' | 'docente' | 'padre'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  section?: string // Solo para docentes
}

export interface LoginResponse {
  token: string
  user: {
    id: string
    name: string
    email: string | null
    role: UserRole
    section?: string | null
  }
}

export interface Rol {
  id: number
  nombre: 'DIRECTORA' | 'DOCENTE' | 'PADRE'
}

export interface Usuario {
  id: number
  dni: string
  nombres: string
  apellidos: string
  telefono: string | null
  email: string | null
  direccion?: string | null
  seccion: string | null
  rol: Rol
  activo: boolean
}

export interface ApoderadoResponse {
  id: number
  dni: string
  nombres: string
  apellidos: string
  telefono: string | null
  email: string | null
  direccion: string | null
  activo: boolean
}

export interface RegistrarApoderadoPayload {
  dni: string
  nombres: string
  apellidos: string
  telefono: string
  email: string
  direccion: string
  password?: string
}

export interface Nino {
  id: number
  dni: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  salonId: number | null
  apoderadoId: number
}

export type Turno = 'MANANA' | 'TARDE'

export interface Salon {
  id: number
  nombre: string
  edad: number
  turno: Turno
  capacidad: number
  docente: Usuario | null
}

export type EstadoAsistencia = 'ASISTIO' | 'TARDANZA' | 'FALTA' | 'JUSTIFICADO'

export interface Asistencia {
  id: number
  nino: Nino
  salon: Salon
  fecha: string
  hora: string
  turno: Turno
  estado: EstadoAsistencia
  registradoPor: Usuario
}

export interface AsistenciaDocente {
  id: number
  docente: Usuario
  fecha: string
  horaEntrada: string | null
  horaSalida: string | null
}

export interface ControlSalud {
  id: number
  nino: Nino
  tipo: string
  fecha: string
  pesoKg: number | null
  tallaCm: number | null
  proximaFecha: string | null
  alerta: boolean
  observacion: string | null
}

export interface Auditoria {
  id: number
  usuarioDni: string | null
  tabla: string
  registroId: number
  accion: 'INSERT' | 'UPDATE' | 'LOGIN_OK' | 'LOGIN_FAIL'
  valorAnterior: string | null
  valorNuevo: string | null
  fecha: string
}

export type EstadoMatricula = 'PREINSCRITO' | 'MATRICULADO' | 'TRASLADADO' | 'RETIRADO'

export interface Matricula {
  id: number
  codigo: string | null
  ninoId: number
  anio: number
  estado: EstadoMatricula
  creadoEn: string
}

export interface DocenteResumen {
  id: number
  dni: string
  nombres: string
  apellidos: string
  email: string | null
  telefono: string | null
  seccion: string | null
}

export interface NinoAcademico {
  id: number
  dni: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  salonId: number | null
  salonNombre: string | null
  salonTurno: Turno | null
  apoderadoId: number
  apoderadoNombre: string | null
  apoderadoDni: string | null
  apoderadoTelefono: string | null
  matriculaCodigo: string | null
  matriculaEstado: EstadoMatricula | null
}

export type Calificacion = 'AD' | 'A' | 'B' | 'C'

export interface EvaluacionItem {
  id: number
  ninoId: number
  ninoNombre: string
  ninoDni: string
  docenteId: number
  docenteNombre: string
  area: string
  periodo: string
  calificacion: Calificacion
  conclusion: string | null
  fecha: string
}

export interface HijoFamilia {
  id: number
  dni: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  salonId: number | null
  salonNombre: string | null
  salonEdad: number | null
  salonTurno: Turno | null
  docenteNombre: string | null
  docenteEmail: string | null
  docenteTelefono: string | null
  matriculaCodigo: string | null
  matriculaEstado: EstadoMatricula | null
}

export interface AsistenciaFamilia {
  id: number
  fecha: string
  hora: string
  turno: Turno
  estado: EstadoAsistencia
  salonNombre: string | null
}
