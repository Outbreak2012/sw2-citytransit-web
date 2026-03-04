// ==================== TYPES & INTERFACES ====================

export interface Usuario {
  usuarioId: string
  email: string
  nombreCompleto: string
  telefono?: string
  rol: RolUsuario
  estado: EstadoUsuario
  fotoPerfilUrl?: string
  biometriaHabilitada: boolean
  idiomaPreferido: string
  notificacionesPush: boolean
  fechaCreacion: string
  ultimoAcceso?: string
}

export interface Tarjeta {
  tarjetaId: string
  usuario: Usuario
  numeroTarjeta: string
  uidNfc?: string
  tipoTarjeta: TipoTarjeta
  saldo: number
  estado: EstadoTarjeta
  fechaExpiracion?: string
  suscripcionActiva: boolean
  planSuscripcion?: string
  fechaEmision: string
}

export interface Pasaje {
  pasajeId: string
  tarjeta: Tarjeta
  vehiculo: Vehiculo
  ruta?: Ruta
  fechaHoraValidacion: string
  monto: number
  estado: EstadoPasaje
  latitudValidacion?: number
  longitudValidacion?: number
  metodoPago: string
  descuentoAplicado?: number
}

export interface Notificacion {
  notificacionId: string
  usuarioId: string
  titulo: string
  mensaje: string
  fechaHoraEnvio: string
  fechaHoraLeido?: string
  estado: EstadoNotificacion
}

export interface TelemetriaGPS {
  telemetriaId: string
  vehiculoId: string
  placaVehiculo: string
  latitud: number
  longitud: number
  timestamp: string
  velocidad?: number
}

export interface Transaccion {
  transaccionId: string
  tarjetaId: string
  tipoTransaccion: TipoTransaccion
  monto: number
  fechaHora: string
  descripcion?: string
}

export interface DemandPrediction {
  rutaId: string
  pasajerosPredichos: number
  confianza: number
  ocupacionPredicha: number
  nivelDemanda: string
  recomendacion: string
}

export interface Vehiculo {
  vehiculoId: string
  placa: string
  tipoVehiculo: TipoVehiculo
  modelo: string
  capacidad: number
  anioFabricacion?: number
  dispositivoGpsId?: string
  estadoOperativo: string
  ultimaMantenimiento?: string
}

export interface Ruta {
  rutaId: string
  codigoRuta: string
  nombre: string
  descripcion?: string
  paradasJson?: string
  horarioInicio?: string
  horarioFin?: string
  frecuenciaMinutos?: number
  activa: boolean
}

export interface AuthPayload {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
  user: Usuario
}

export interface BalanceInfo {
  saldo: number
  ultimoMovimiento?: string
  tarjetaId: string
}

// ==================== ENUMS ====================

export enum RolUsuario {
  PASAJERO = 'PASAJERO',
  CONDUCTOR = 'CONDUCTOR',
  ADMIN = 'ADMIN',
  OPERADOR = 'OPERADOR',
}

export enum EstadoUsuario {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
  BLOQUEADO = 'BLOQUEADO',
  PENDIENTE_VERIFICACION = 'PENDIENTE_VERIFICACION',
}

export enum TipoTarjeta {
  ESTANDAR = 'ESTANDAR',
  ESTUDIANTE = 'ESTUDIANTE',
  TERCERA_EDAD = 'TERCERA_EDAD',
  DISCAPACITADO = 'DISCAPACITADO',
  CORPORATIVA = 'CORPORATIVA',
}

export enum EstadoTarjeta {
  ACTIVA = 'ACTIVA',
  BLOQUEADA = 'BLOQUEADA',
  PERDIDA = 'PERDIDA',
  VENCIDA = 'VENCIDA',
}

export enum EstadoPasaje {
  VALIDADO = 'VALIDADO',
  CANCELADO = 'CANCELADO',
  REEMBOLSADO = 'REEMBOLSADO',
}

export enum TipoVehiculo {
  BUS = 'BUS',
  METRO = 'METRO',
  TREN_LIGERO = 'TREN_LIGERO',
  TRANVIA = 'TRANVIA',
}

export enum EstadoNotificacion {
  NO_LEIDO = 'NO_LEIDO',
  LEIDO = 'LEIDO',
}

export enum TipoTransaccion {
  RECARGA = 'RECARGA',
  PAGO_PASAJE = 'PAGO_PASAJE',
  REEMBOLSO = 'REEMBOLSO',
  TRANSFERENCIA = 'TRANSFERENCIA',
  AJUSTE = 'AJUSTE',
}

// ==================== INPUT TYPES ====================

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  email: string
  password: string
  nombreCompleto: string
  telefono?: string
  rol?: RolUsuario
  idiomaPreferido?: string
}

export interface RecargaInput {
  tarjetaId: string
  monto: number
  metodoPago: string
}
