import { defineConfig } from '@adonisjs/otel'
import env from '#start/env'

export default defineConfig({
  serviceName: env.get('APP_NAME'),
  serviceVersion: env.get('APP_VERSION'),
  environment: env.get('APP_ENV'),
  // Sin esto el middleware añade a cada tramo el id, el correo y el rol de quien
  // hace la petición, y el correo de cada persona usuaria acabaría en el colector.
  // Hoy no pasa solo porque el middleware va antes que la autenticación en
  // start/kernel.ts; con `false` no depende de ese orden.
  userContext: false,
})