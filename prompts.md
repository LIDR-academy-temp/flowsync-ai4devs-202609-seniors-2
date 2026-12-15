# Prompts

Aquí van **todos los prompts que lanzaste** para hacer el ejercicio, en el orden en que los
lanzaste, con el modelo y la herramienta de cada uno.

Esto no es papeleo. Lo que se revisa es **cómo pediste las cosas**, no solo lo que salió: un
resultado flojo con un prompt bueno y un resultado flojo con un prompt vago necesitan feedback
distinto, y sin este archivo no se distinguen.

## Cómo rellenarlo

- Un apartado `## Prompt N` por cada prompt.
- **Pega el prompt tal cual lo lanzaste**, dentro del bloque de código, aunque ocupe diez líneas
  y aunque tenga faltas. No lo reescribas para que quede bien: el que arreglaste mentalmente
  después no es el que lanzaste.
- Incluye también los que **no funcionaron**. Suelen ser los más útiles de leer.
- `Modelo` y `Herramienta` en todos. Si cambiaste de una a otra a mitad, se nota aquí.

Borra el ejemplo de abajo cuando escribas el primero.

---

## Prompt 1

**Modelo:** Opus 5.5 medium
**Herramienta:** Claude Code

```
Contexto: rama slo-ipsv sobre s14/start. Trabaja SOLO en backend/, compose.yaml,
un fichero de config nuevo para el recolector y .github/workflows/openapi.yml.
No toques frontend/ bajo ningún concepto.

Tarea: instrumenta el backend con el paquete oficial de AdonisJS y añade un
recolector local.

1. Desde backend/, ejecuta `node ace add @adonisjs/otel`. No uses npm install.
2. Verifica que `import '../otel.js'` queda como PRIMERA importación de
   backend/bin/server.ts. No la muevas ni metas nada antes.
3. El instalador añade APP_NAME, APP_VERSION y APP_ENV a start/env.ts. Ponlas en
   backend/.env, backend/.env.example, backend/.env.test y en el bloque env: de
   .github/workflows/openapi.yml, con APP_NAME=flowsync-api. Revisa qué valores
   admite APP_ENV antes de elegir el de .env.test.
4. En backend/.env pon OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
   (OTLP/HTTP, no el 4317 de gRPC) y déjalo documentado en .env.example.
5. Añade a compose.yaml un servicio `observability` con la imagen
   otel/opentelemetry-collector-contrib:0.162.0, publicando 4317 y 4318, montando
   un fichero de configuración con receptor otlp (grpc y http en 0.0.0.0) y
   exportador debug con verbosity: detailed en la tubería de traces.

Criterios de éxito antes de darlo por hecho: `make test` en verde,
`docker compose config -q` sin errores, `npm run lint` y `npm run typecheck` en
verde dentro de backend/, y `git diff --stat frontend/` vacío. Si el instalador
deja algo que no cuadra con esto, dímelo en vez de arreglarlo en silencio.
```

**Qué salió:** funcionó a la primera, con tres cosas que no cuadraban y que se dijeron en vez de arreglarlas en silencio.

- `node ace add @adonisjs/otel` instaló el paquete y creó `otel.ts` y `config/otel.ts`. También registró el provider en `adonisrc.ts`, el middleware en `start/kernel.ts` y las variables en `start/env.ts`. `import '../otel.js'` quedó como primera importación de `bin/server.ts` (con un comentario encima, sin código antes).
- `APP_NAME=flowsync-api`, `APP_VERSION=0.0.1` y `APP_ENV=development` están en `.env`, `.env.example`, `.env.test` y en el bloque `env:` de `openapi.yml`. `OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318` está en `.env` y documentado en `.env.example`.
- Servicio `observability` en `compose.yaml` (`otel/opentelemetry-collector-contrib:0.162.0`, puertos 4317 y 4318) con la config nueva en `observability/otel-collector.yaml`: receptor otlp grpc y http en `0.0.0.0` y exportador `debug` con `verbosity: detailed` en traces. `make db-up` solo levanta `db` y `db-test`, así que el recolector no se arranca con los tests.
- `make test` 70/70, `docker compose config -q`, `npm run lint` y `npm run typecheck` en verde; `git diff --stat frontend/` vacío.

Lo que no cuadraba:
1. `APP_ENV` solo admite `development | staging | production` (no `test`), así que `.env.test` lleva `development`.
2. El instalador deja 4 errores de prettier en lo que genera (`adonisrc.ts`, `config/otel.ts`, `otel.ts`, `start/env.ts`): coma y salto de línea finales. Corregidos con `eslint --fix` solo en esos ficheros.
3. El instalador puso `APP_NAME=adonisjs_app` en `.env` y `.env.example`; lo cambié a `flowsync-api`, como pedía el prompt.

Pendiente: no he arrancado el recolector ni comprobado que llegan trazas (`docker compose up -d observability` y mirar `docker compose logs observability`).

## Prompt 2

**Modelo:** Opus 5.5 medium
**Herramienta:** Claude Code

```
Escribe el SLO en docs/slo/api.md para las rutas de /api/v1/tasks (todas las
que cuelgan de ese prefijo en backend/start/routes.ts). No cambies ni la ruta
ni estos números:

- SLI: fracción de peticiones a esas rutas con código < 500 Y duración < 500 ms.
  Escríbelo como fracción con numerador y denominador, y di de qué atributo del
  tramo Server sale cada cosa (ruta, código, duración), mirando lo que emite de
  verdad @adonisjs/otel.
- Objetivo: 99 % sobre una ventana móvil de 28 días.
- Presupuesto de error en PETICIONES, para un volumen supuesto de 20.000 en la
  ventana, dejando escrito que ese volumen se sustituye por el real.
- UNA sola alerta, escrita como síntoma que nota quien usa el producto, que
  avise cuando el ritmo de consumo del presupuesto lo agotaría antes de cerrar
  la ventana. Nada de CPU, memoria ni base de datos como alerta.
- Una sección explícita de lo que queda fuera: el resto de rutas (auth,
  account, health, docs) y la búsqueda de tareas por parecido, que llama a un
  proveedor externo y necesita su propio SLO.

Ten en cuenta que el volumen es bajo (~30 peticiones/hora) y dime si eso
afecta a la alerta.

Guardalo la salida como el Qué salio del prompt 2 de prompts.md
```

**Qué salió:** creado `docs/slo/api.md`, con la ruta y los números sin tocar. Funcionó a la primera.

- **SLI:** fracción con numerador (código < 500 y duración < 500 ms) y denominador (todas las peticiones con `http.route` bajo `/api/v1/tasks`). Fuentes, mirando el middleware real de `@adonisjs/otel` 2.0.0: la ruta sale de `http.route` (el patrón, p. ej. `/api/v1/tasks/:id`), el código de `http.response.status_code` y la duración **no es un atributo**: es la del tramo Server (fin − inicio).
- **Objetivo y presupuesto:** 99 % en 28 días; con 20.000 peticiones supuestas, 200 peticiones malas. Queda escrito que el volumen se sustituye por el real.
- **Alerta única:** ritmo de consumo ≥ 6 en 6 h (agotaría el presupuesto en ~4,7 días), redactada como síntoma de usuario, con un mínimo de 100 peticiones en la ventana.
- **Volumen bajo (~30/h): sí afecta a la alerta.** Las ventanas cortas (5 min / 1 h) saltarían con un solo fallo (ritmo 40 y 3,3), por eso 6 h y mínimo de 100. Coste: detección lenta (~22 min en una caída total con tráfico constante) y una caída de madrugada sin tráfico no se ve.
- **Fuera:** auth, account, health, `/` y docs, y la búsqueda por parecido con su propio SLO.
- **Lo que no cuadraba:** la búsqueda por parecido **no existe** en `routes.ts` (lo dejé escrito y avisé de que debe colgar de otro prefijo). Tampoco hay aún nada que evalúe el SLI ni la alerta: el recolector solo imprime trazas, así que es la definición, no la medición. Los umbrales de la alerta (6 h, ritmo 6, mínimo 100) son decisión mía, no venían en el prompt.

## Prompt 3

**Modelo:** Opus 5.5 medium
**Herramienta:** Claude Code

```

```

**Qué salió:** 

## Prompt 4

**Modelo:** Opus 5.5 medium
**Herramienta:** Claude Code

```

```

**Qué salió:** 