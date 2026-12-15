# SLO de la API de tareas (`/api/v1/tasks`)

Alcance: las rutas que cuelgan del prefijo `tasks` dentro del grupo `/api/v1` de `backend/start/routes.ts`, todas tras `middleware.auth()`:

| Método | Patrón de ruta (`http.route`) |
|---|---|
| GET | `/api/v1/tasks` |
| POST | `/api/v1/tasks` |
| GET | `/api/v1/tasks/trash` |
| GET | `/api/v1/tasks/:id` |
| DELETE | `/api/v1/tasks/:id` |
| POST | `/api/v1/tasks/:id/restore` |
| PATCH | `/api/v1/tasks/:id/status` |
| PUT | `/api/v1/tasks/:id/due-date` |
| GET | `/api/v1/tasks/:id/comments` |
| POST | `/api/v1/tasks/:id/comments` |

Si se añade una ruta bajo ese prefijo, entra sola en el SLO; no hay lista que mantener (el filtro es el prefijo, ver abajo).

## SLI

Fracción de peticiones buenas:

```
SLI = peticiones a /api/v1/tasks* con código < 500 Y duración < 500 ms
      ─────────────────────────────────────────────────────────────────
      todas las peticiones a /api/v1/tasks*
```

- **Numerador:** peticiones del denominador con `http.response.status_code < 500` **y** duración del tramo `< 500 ms`.
- **Denominador:** peticiones cuyo tramo Server tiene `http.route` que empieza por `/api/v1/tasks`.

Una petición es mala si falla (≥ 500) **o** es lenta (≥ 500 ms); si hace las dos cosas cuenta una sola vez. Los 4xx (401, 404, 422…) son buenos: son la respuesta correcta a una petición incorrecta, no un fallo del servicio.

### De dónde sale cada dato (lo que emite `@adonisjs/otel` 2.0.0)

El tramo es el **Server** que crea la instrumentación HTTP de OpenTelemetry. `OtelMiddleware` (`start/kernel.ts`, en `router.use`) lo enriquece:

| Qué | Atributo del tramo Server | Notas |
|---|---|---|
| Ruta | `http.route` | Patrón con parámetros, no la URL real: `/api/v1/tasks/:id`, nunca `/api/v1/tasks/42`. El middleware lo fija con `route.pattern` y renombra el tramo a `GET /api/v1/tasks/:id`. |
| Código | `http.response.status_code` | Lo escribe el middleware al terminar `next()`, con `ctx.response.getStatus()`. |
| Duración | **no es un atributo**: es la del tramo (`endTime − startTime`) | Mide desde que Node recibe la petición hasta que se cierra la respuesta. Como métrica equivalente existe `http.server.request.duration`. |

Dos consecuencias que hay que conocer:

1. El middleware solo corre en rutas **casadas**. Una URL desconocida (404 de enrutado) no lleva `http.route` y por tanto no entra en el denominador; está bien, no es de `/api/v1/tasks`.
2. Si una excepción escapa del middleware antes de `next()`, el atributo de código podría no escribirse; en ese caso el código sale del atributo que pone la propia instrumentación HTTP al cerrar la respuesta. Hay que verificarlo en el recolector antes de confiar en la medición (ver «Pendiente»).

## Objetivo

**99 %** de peticiones buenas sobre una **ventana móvil de 28 días**.

## Presupuesto de error

Presupuesto = 1 − 0,99 = **1 %** de las peticiones de la ventana.

Con el volumen supuesto de **20.000 peticiones en 28 días**:

```
presupuesto = 20.000 × 0,01 = 200 peticiones malas en 28 días
```

> **Este volumen es un supuesto.** Se sustituye por el volumen real medido (contando peticiones con `http.route` bajo `/api/v1/tasks` en 28 días) y el presupuesto se recalcula como `volumen_real × 0,01`. Con ~30 peticiones/hora en toda la API saldrían ~20.200 en 28 días, así que el supuesto es razonable, pero las tareas son solo una parte de ese tráfico: el volumen real de esta ruta será probablemente menor y el presupuesto, más pequeño.

## Alerta (una sola)

**Síntoma que nota quien usa el producto:**

> En las últimas 6 horas, más del 6 % de las peticiones de tareas han fallado o han tardado más de medio segundo. A este ritmo, el presupuesto de error de 28 días se agota en menos de 5 días.

Definición:

```
ritmo de consumo (burn rate) = (1 − SLI en las últimas 6 h) / 0,01

AVISAR si  ritmo de consumo ≥ 6   durante la ventana de 6 h
      Y    peticiones en esas 6 h ≥ 100
```

- Ritmo 1 consume el presupuesto justo al cerrar la ventana de 28 días; ritmo 6 lo agota en 28 / 6 ≈ 4,7 días. Cualquier ritmo sostenido por encima de 1 lo agotaría antes de cerrar la ventana; 6 es el umbral a partir del cual quien usa el producto ya lo nota y alguien tiene que mirarlo hoy.
- Solo mide el SLI (código + duración). No hay alertas de CPU, memoria ni base de datos: si causan síntomas, aparecen aquí.

### ¿Afecta el volumen bajo (~30 peticiones/hora)? Sí, bastante

- **Una ventana corta no sirve.** A 30 peticiones/hora, una ventana de 5 minutos tiene ~2,5 peticiones: un solo fallo es un 40 % de errores (ritmo 40). Una de 1 hora tiene 30: un fallo es 3,3 % (ritmo 3,3). Las ventanas rápidas típicas (5 min / 1 h) darían alertas por un único error suelto.
- **Por eso 6 h y mínimo de 100 peticiones.** En 6 h hay ~180 peticiones: hacen falta ~11 malas para llegar a ritmo 6 (un fallo suelto es ritmo 0,6 y no avisa). El mínimo de 100 evita que de noche, con 3 peticiones y un fallo, salte «33 % de errores».
- **Coste:** la detección es lenta. Con una caída total y tráfico constante, el aviso llega tras ~11 peticiones fallidas, unos 22 minutos si hay 30/hora, y ese rato ya ha consumido ~5 % del presupuesto (11 de 200). Con tráfico nocturno casi nulo, una caída de madrugada **no se detecta hasta que haya peticiones**: sin tráfico no hay denominador ni síntoma que medir.
- **Un solo mal día ya pesa.** Con 200 peticiones de presupuesto, una caída total de unas 7 horas a 30/hora (≈ 200 peticiones) lo agota entero.
- Si el volumen real de tareas es menor que el supuesto, todo lo anterior se agrava: revisar el umbral de 100 y la ventana cuando se tenga el dato real.

## Queda fuera de este SLO

- **Resto de rutas:** `auth` (`/api/v1/auth/signup`, `/api/v1/auth/login`), `account` (`/api/v1/account/profile`, `/api/v1/account/logout`), `health` (`/health`), `/` y la documentación OpenAPI (`/api`, `/api.json`, `/api.yaml`). No entran en el denominador porque su `http.route` no empieza por `/api/v1/tasks`. Si hace falta, cada grupo tendrá su propio SLO.
- **Búsqueda de tareas por parecido:** llama a un proveedor externo, así que su disponibilidad y su latencia no dependen de nosotros y no se pueden prometer con el mismo 99 % / 500 ms. Necesita su **propio SLO** (otro SLI, otro umbral de duración, tratamiento de los fallos del proveedor). Hoy esa ruta **no existe** en `backend/start/routes.ts`; cuando se cree, tiene que colgar de un prefijo distinto de `/api/v1/tasks` (p. ej. `/api/v1/search`) o excluirse explícitamente del denominador, porque si no entraría en este SLO sin que nadie lo decida.

## Pendiente antes de dar el SLO por medido

- No hay todavía ningún sistema que evalúe el SLI ni la alerta: hoy el recolector (`observability` en `compose.yaml`) solo imprime trazas con el exportador `debug`. Esto es la definición; falta el backend que calcule la fracción y dispare el aviso.
- Comprobar con trazas reales que `http.route`, `http.response.status_code` y la duración del tramo salen como aquí se describe, incluido un 5xx provocado.
