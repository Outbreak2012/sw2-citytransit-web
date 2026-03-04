import { gql } from '../graphql'

// ==================== SUBSCRIPTIONS ====================
// Conectan a GraphQL Subscriptions via WebSocket (/graphql-ws)
// Usan Redis Pub/Sub en el backend para eventos en tiempo real

export const SALDO_ACTUALIZADO_SUBSCRIPTION = gql`
  subscription SaldoActualizado($tarjetaId: ID!) {
    saldoActualizado(tarjetaId: $tarjetaId) {
      tarjetaId
      numeroTarjeta
      saldoAnterior
      saldoNuevo
      montoOperacion
      tipoOperacion
      timestamp
      descripcion
    }
  }
`

export const VEHICULO_ACTUALIZADO_SUBSCRIPTION = gql`
  subscription VehiculoActualizado($vehiculoId: ID!) {
    vehiculoActualizado(vehiculoId: $vehiculoId) {
      vehiculoId
      placa
      tipoVehiculo
      estado
      rutaId
      rutaNombre
      latitud
      longitud
      velocidad
      capacidadActual
      capacidadMaxima
      timestamp
      eventoTipo
    }
  }
`

export const NUEVA_NOTIFICACION_SUBSCRIPTION = gql`
  subscription NuevaNotificacion($usuarioId: ID!) {
    nuevaNotificacion(usuarioId: $usuarioId) {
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

export const TELEMETRIA_ACTUALIZADA_SUBSCRIPTION = gql`
  subscription TelemetriaActualizada($vehiculoId: ID!) {
    telemetriaActualizada(vehiculoId: $vehiculoId) {
      telemetriaId
      vehiculoId
      latitud
      longitud
      timestamp
      velocidad
    }
  }
`
