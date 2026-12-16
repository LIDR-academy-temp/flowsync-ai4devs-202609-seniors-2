import env from '#start/env'
import { defineConfig } from '@adonisjs/otel'

/**
 * El destino no se escribe aquí: el exportador lee la variable estándar
 * `OTEL_EXPORTER_OTLP_ENDPOINT` (en local, el servicio `observability` de
 * `compose.yaml`). Con `NODE_ENV=test` el paquete no arranca el SDK.
 */
export default defineConfig({
  serviceName: env.get('APP_NAME'),
  serviceVersion: env.get('APP_VERSION'),
  environment: env.get('APP_ENV'),

  /**
   * Solo trazas. Sin estas dos listas vacías, el SDK exportaría también
   * métricas y registros por OTLP, y el colector solo tiene tubería de trazas.
   */
  metricReaders: [],
  logRecordProcessors: [],

  /**
   * El middleware puede añadir a cada tramo el id y el correo de la persona
   * autenticada. Son datos personales y no hacen falta en las trazas.
   */
  userContext: false,
})
