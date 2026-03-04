import { gql } from '../graphql'

// ==================== AUTENTICACIÓN ====================

export const LOGIN_MUTATION = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      accessToken
      refreshToken
      tokenType
      expiresIn
      user {
        usuarioId
        email
        nombreCompleto
        telefono
        rol
        estado
        fotoPerfilUrl
      }
    }
  }
`

export const REGISTER_MUTATION = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      refreshToken
      tokenType
      expiresIn
      user {
        usuarioId
        email
        nombreCompleto
        telefono
        rol
        estado
      }
    }
  }
`

export const ME_QUERY = gql`
  query Me {
    me {
      usuarioId
      email
      nombreCompleto
      telefono
      rol
      estado
      fotoPerfilUrl
      biometriaHabilitada
      idiomaPreferido
      notificacionesPush
      fechaCreacion
      ultimoAcceso
    }
  }
`

// ==================== USUARIOS ====================

export const USUARIOS_QUERY = gql`
  query Usuarios {
    usuarios {
      usuarioId
      email
      nombreCompleto
      telefono
      rol
      estado
      fotoPerfilUrl
      fechaCreacion
      ultimoAcceso
    }
  }
`

export const USUARIO_QUERY = gql`
  query Usuario($usuarioId: ID!) {
    usuario(usuarioId: $usuarioId) {
      usuarioId
      email
      nombreCompleto
      telefono
      rol
      estado
      fotoPerfilUrl
      biometriaHabilitada
      idiomaPreferido
      notificacionesPush
      fechaCreacion
      ultimoAcceso
    }
  }
`

export const USUARIOS_POR_ROL_QUERY = gql`
  query UsuariosPorRol($rol: String!) {
    usuariosPorRol(rol: $rol) {
      usuarioId
      email
      nombreCompleto
      telefono
      rol
      estado
      fechaCreacion
    }
  }
`

export const CAMBIAR_ESTADO_USUARIO_MUTATION = gql`
  mutation CambiarEstadoUsuario($usuarioId: ID!, $estado: String!) {
    cambiarEstadoUsuario(usuarioId: $usuarioId, estado: $estado)
  }
`

// ==================== TARJETAS ====================

export const MIS_TARJETAS_QUERY = gql`
  query MisTarjetas {
    misTarjetas {
      tarjetaId
      numeroTarjeta
      uidNfc
      tipoTarjeta
      saldo
      estado
      fechaExpiracion
      suscripcionActiva
      planSuscripcion
      fechaEmision
      usuario {
        usuarioId
        nombreCompleto
        email
      }
    }
  }
`

export const TARJETA_QUERY = gql`
  query Tarjeta($tarjetaId: ID!) {
    tarjeta(tarjetaId: $tarjetaId) {
      tarjetaId
      numeroTarjeta
      uidNfc
      tipoTarjeta
      saldo
      estado
      fechaExpiracion
      suscripcionActiva
      planSuscripcion
      fechaEmision
      usuario {
        usuarioId
        nombreCompleto
        email
        telefono
      }
    }
  }
`

export const BALANCE_QUERY = gql`
  query Balance($tarjetaId: ID!) {
    balance(tarjetaId: $tarjetaId) {
      saldo
      ultimoMovimiento
      tarjetaId
    }
  }
`

export const RECARGAR_SALDO_MUTATION = gql`
  mutation RecargarSaldo($input: RecargaInput!) {
    recargarSaldo(input: $input) {
      tarjetaId
      saldo
      numeroTarjeta
      estado
    }
  }
`

// ==================== PASAJES ====================

export const HISTORIAL_PASAJES_QUERY = gql`
  query HistorialPasajes($tarjetaId: ID!, $limit: Int, $offset: Int) {
    historialPasajes(tarjetaId: $tarjetaId, limit: $limit, offset: $offset) {
      pasajeId
      fechaHoraValidacion
      monto
      estado
      metodoPago
      descuentoAplicado
      latitudValidacion
      longitudValidacion
      tarjeta {
        numeroTarjeta
        tipoTarjeta
      }
      vehiculo {
        vehiculoId
        placa
        tipoVehiculo
      }
      ruta {
        rutaId
        codigoRuta
        nombre
      }
    }
  }
`

export const PASAJES_POR_FECHA_QUERY = gql`
  query PasajesPorFecha($fechaInicio: String!, $fechaFin: String!) {
    pasajesPorFecha(fechaInicio: $fechaInicio, fechaFin: $fechaFin) {
      pasajeId
      fechaHoraValidacion
      monto
      estado
      metodoPago
      tarjeta {
        numeroTarjeta
      }
      vehiculo {
        placa
      }
      ruta {
        codigoRuta
        nombre
      }
    }
  }
`

export const CONTAR_PASAJES_QUERY = gql`
  query ContarPasajes($fechaInicio: String, $fechaFin: String) {
    contarPasajes(fechaInicio: $fechaInicio, fechaFin: $fechaFin)
  }
`

// ==================== RUTAS ====================

export const RUTAS_QUERY = gql`
  query Rutas {
    rutas {
      rutaId
      codigoRuta
      nombre
      descripcion
      paradasJson
      horarioInicio
      horarioFin
      frecuenciaMinutos
      activa
    }
  }
`

export const RUTA_QUERY = gql`
  query Ruta($rutaId: ID!) {
    ruta(rutaId: $rutaId) {
      rutaId
      codigoRuta
      nombre
      descripcion
      paradasJson
      horarioInicio
      horarioFin
      frecuenciaMinutos
      activa
    }
  }
`

export const RUTAS_ACTIVAS_QUERY = gql`
  query RutasActivas {
    rutasActivas {
      rutaId
      codigoRuta
      nombre
      descripcion
      horarioInicio
      horarioFin
      frecuenciaMinutos
      activa
    }
  }
`

// ==================== VEHÍCULOS ====================

export const VEHICULOS_QUERY = gql`
  query Vehiculos {
    vehiculos {
      vehiculoId
      placa
      tipoVehiculo
      modelo
      capacidad
      anioFabricacion
      dispositivoGpsId
      estadoOperativo
      ultimaMantenimiento
    }
  }
`

export const VEHICULO_QUERY = gql`
  query Vehiculo($vehiculoId: ID!) {
    vehiculo(vehiculoId: $vehiculoId) {
      vehiculoId
      placa
      tipoVehiculo
      modelo
      capacidad
      anioFabricacion
      dispositivoGpsId
      estadoOperativo
      ultimaMantenimiento
    }
  }
`

export const VEHICULOS_POR_RUTA_QUERY = gql`
  query VehiculosPorRuta($rutaId: ID!) {
    vehiculosPorRuta(rutaId: $rutaId) {
      vehiculoId
      placa
      tipoVehiculo
      modelo
      capacidad
      estadoOperativo
    }
  }
`

export const VEHICULOS_POR_ESTADO_QUERY = gql`
  query VehiculosPorEstado($estado: String!) {
    vehiculosPorEstado(estado: $estado) {
      vehiculoId
      placa
      tipoVehiculo
      modelo
      capacidad
      estadoOperativo
      ultimaMantenimiento
    }
  }
`

// ==================== TRANSACCIONES ====================

export const TRANSACCIONES_POR_TARJETA_QUERY = gql`
  query TransaccionesPorTarjeta($tarjetaId: ID!, $limit: Int) {
    transaccionesPorTarjeta(tarjetaId: $tarjetaId, limit: $limit) {
      transaccionId
      tipoTransaccion
      monto
      fechaHora
      descripcion
    }
  }
`

export const TRANSACCIONES_POR_TIPO_QUERY = gql`
  query TransaccionesPorTipo($tipoTransaccion: String!) {
    transaccionesPorTipo(tipoTransaccion: $tipoTransaccion) {
      transaccionId
      tipoTransaccion
      monto
      fechaHora
      descripcion
      tarjetaId
    }
  }
`

export const TOTAL_TRANSACCIONES_QUERY = gql`
  query TotalTransacciones($fechaInicio: String, $fechaFin: String) {
    totalTransacciones(fechaInicio: $fechaInicio, fechaFin: $fechaFin)
  }
`

// ==================== NOTIFICACIONES ====================

export const NOTIFICACIONES_BY_USUARIO_QUERY = gql`
  query NotificacionesByUsuario($usuarioId: ID!) {
    notificacionesByUsuario(usuarioId: $usuarioId) {
      notificacionId
      usuarioId
      titulo
      mensaje
      fechaHoraEnvio
      fechaHoraLeido
      estado
    }
  }
`

export const CONTAR_NOTIFICACIONES_NO_LEIDAS_QUERY = gql`
  query ContarNotificacionesNoLeidas($usuarioId: ID!) {
    contarNotificacionesNoLeidas(usuarioId: $usuarioId)
  }
`

export const MARCAR_NOTIFICACION_LEIDA_MUTATION = gql`
  mutation MarcarNotificacionLeida($notificacionId: ID!) {
    marcarNotificacionLeida(notificacionId: $notificacionId)
  }
`

// ==================== TELEMETRÍA GPS ====================

export const TELEMETRIA_BY_VEHICULO_QUERY = gql`
  query TelemetriaByVehiculo($vehiculoId: ID!) {
    telemetriaByVehiculo(vehiculoId: $vehiculoId) {
      telemetriaId
      vehiculoId
      placaVehiculo
      latitud
      longitud
      timestamp
      velocidad
    }
  }
`

export const ULTIMA_TELEMETRIA_VEHICULO_QUERY = gql`
  query UltimaTelemetriaVehiculo($vehiculoId: ID!) {
    ultimaTelemetriaVehiculo(vehiculoId: $vehiculoId) {
      telemetriaId
      vehiculoId
      placaVehiculo
      latitud
      longitud
      timestamp
      velocidad
    }
  }
`

export const TELEMETRIA_BY_RUTA_QUERY = gql`
  query TelemetriaByRuta($rutaId: ID!) {
    telemetriaByRuta(rutaId: $rutaId) {
      telemetriaId
      vehiculoId
      placaVehiculo
      latitud
      longitud
      timestamp
      velocidad
    }
  }
`

// ==================== MACHINE LEARNING ====================

export const PREDICT_DEMAND_QUERY = gql`
  query PredictDemand($rutaId: ID!, $fechaHora: String) {
    predictDemand(rutaId: $rutaId, fechaHora: $fechaHora) {
      rutaId
      pasajerosPredichos
      confianza
      ocupacionPredicha
      nivelDemanda
      recomendacion
    }
  }
`

export const IS_ML_MODEL_TRAINED_QUERY = gql`
  query IsMLModelTrained {
    isMLModelTrained
  }
`
