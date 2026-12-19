# SLO de la API de tareas de FlowSync

Objetivo de nivel de servicio del backend (`flowsync-api`) para las rutas de `/api/v1/tasks`. Los
datos salen de la instrumentación de `@adonisjs/otel`: cada petición deja un tramo de servidor
(`kind = server`) con su ruta (`http.route`), su código de respuesta
(`http.response.status_code`) y su duración.

## Qué cubre y qué no

**Dentro:** las peticiones cuyo `http.route` es `/api/v1/tasks` o empieza por `/api/v1/tasks/`.
Hoy son estas:

| Método | Ruta |
| --- | --- |
| GET, POST | `/api/v1/tasks` |
| GET | `/api/v1/tasks/trash` |
| GET, DELETE | `/api/v1/tasks/:id` |
| POST | `/api/v1/tasks/:id/restore` |
| PATCH | `/api/v1/tasks/:id/status` |
| PUT | `/api/v1/tasks/:id/due-date` |
| GET, POST | `/api/v1/tasks/:id/comments` |

**Fuera**, y si hace falta medirlas tendrán su propio objetivo y su propio presupuesto:

- **Todo lo que no cuelga de `/api/v1/tasks`:** el registro (`POST /api/v1/auth/signup`), el inicio
  de sesión (`POST /api/v1/auth/login`), la cuenta (`/api/v1/account/*`), `/` y `/health`. El
  registro es además la petición más lenta medida (117 ms), casi toda fuera de la base de datos
  (ver `HALLAZGOS.md`). Si entrara aquí, su coste mezclaría dos servicios distintos en un mismo
  número.
- **La búsqueda de tareas por parecido**, aunque su ruta cuelgue de `/api/v1/tasks`. Llama a un
  proveedor externo: su latencia y sus fallos son en buena parte del proveedor. Si compartiera este
  presupuesto, un mal día del proveedor lo gastaría entero y taparía los problemas propios de la
  API. Hoy esa ruta no existe en `start/routes.ts`. Cuando exista, se añade su `http.route` a la
  lista de exclusiones del denominador (sección 1), con lo que sale también del numerador, y se le
  escribe un objetivo aparte.
- **Las peticiones que no casan con ninguna ruta** (404 del enrutador). No llevan `http.route` y
  no se cuentan.

## 1. Indicador (SLI)

```text
                peticiones a /api/v1/tasks con código < 500 y duración < 500 ms
SLI  =  ─────────────────────────────────────────────────────────────────────────────
                          peticiones a /api/v1/tasks
```

- **Denominador:** tramos de servidor de `flowsync-api` con `http.route` dentro del alcance (sin la
  búsqueda por parecido).
- **Numerador:** los del denominador que cumplen a la vez `http.response.status_code < 500` y una
  duración menor de 500 ms.
- **Petición mala:** la que da un 5xx o tarda 500 ms o más. Un 4xx (validación, sin sesión, tarea
  que no existe) cuenta como **buena**: es la API funcionando bien ante una petición incorrecta.

Regla de selección, sobre cada tramo con `Kind: Server` del servicio `flowsync-api`:

```text
denominador:  http.route = "/api/v1/tasks"  o  http.route empieza por "/api/v1/tasks/"
              y  http.route no está en las exclusiones
numerador:    las del denominador
              con  http.response.status_code < 500
              y    End time − Start time < 500 ms

exclusiones:  (ninguna hoy; aquí va la ruta de la búsqueda por parecido cuando exista)
```

El colector local (servicio `observability` de `compose.yaml`, exportador `debug`) imprime esos
cuatro datos de cada tramo en `docker compose logs observability`. Solo los muestra: no los guarda.
Calcular el indicador sobre 28 días exige mandar las mismas trazas a un almacén que las conserve,
y la regla de arriba es la que se aplica allí.

**Lo medido en local** (Parte A, 33 trazas en total, medidas con la primera versión del servicio
`observability`, que guardaba las trazas en Tempo): 24 eran peticiones a `/api/v1/tasks` (18
`GET /api/v1/tasks`, 4 `POST /api/v1/tasks` y 2 `PATCH /api/v1/tasks/:id/status`). Las 24 cumplen
el indicador, así que **SLI = 24 / 24 = 100 %**. La más lenta tardó 69,5 ms y la mediana 17 ms, muy
lejos del umbral de 500 ms. Es una muestra de una sola persona en desarrollo: sirve para comprobar
que el indicador se puede calcular con lo que ya se guarda, no para fijar el objetivo.

## 2. Objetivo y ventana

**Al menos el 99 % de las peticiones a `/api/v1/tasks` cumplen el indicador, medido en una ventana
móvil de 28 días.**

La ventana es móvil: cada día se mira hacia atrás 28 días, no se reinicia a principio de mes. 28
días son cuatro semanas exactas, así que todas las ventanas tienen los mismos días laborables y de
fin de semana.

## 3. Presupuesto de error

```text
presupuesto  =  (1 − 0,99) × volumen de la ventana
             =  0,01 × 20.000
             =  200 peticiones malas en 28 días
```

> **Supuesto:** las **20.000 peticiones en 28 días** son un volumen supuesto, no medido. Se
> sustituye por el real en cuanto haya 28 días de tráfico de producción: es el recuento del
> denominador sobre esa ventana. El presupuesto se recalcula con la misma fórmula, que
> es siempre el 1 % del volumen real.

Como referencia, 20.000 peticiones en 28 días son unas 714 al día, unas 30 por hora de media. A ese
ritmo, el presupuesto se agota exactamente al cerrar la ventana si se gastan unas 7 peticiones malas
al día.

## 4. Alerta

Hay **una sola alerta**:

> **Las tareas fallan o tardan para quien usa FlowSync.**
> Más del 1 % de las peticiones a `/api/v1/tasks` de las últimas 24 horas dieron un error del
> servidor o tardaron 500 ms o más. A ese ritmo, el presupuesto de 200 peticiones se acaba antes de
> que cierre la ventana de 28 días.

**Cuándo salta.** Cuando la tasa de consumo del presupuesto pasa de 1 y la muestra es suficiente:

```text
tasa de consumo  =  (malas / total en las últimas 24 h)  /  (1 − 0,99)
salta si            tasa de consumo > 1
                y   total en las últimas 24 h ≥ 100
```

Una tasa de 1 gasta el presupuesto justo en 28 días. Por encima de 1, se agota antes de que cierre
la ventana, y eso es lo que se avisa. Por ejemplo, con una tasa de 2 se agota en 14 días, y con una
de 4, en 7.

**Por qué 24 horas y un mínimo de 100.** Con el volumen supuesto, 24 horas son unas 714 peticiones,
así que la alerta pide más de 7 malas en un día, el mismo ritmo que agotaría el presupuesto en 28.

- **Con una ventana más corta, la alerta saltaría por ruido.** En 6 horas, unas 180 peticiones, 2
  malas sueltas ya pasan del 1 %, y no gastan más que el 1 % del presupuesto. En una hora bastaría
  una sola.
- **Con 24 horas no se llega tarde a una caída de verdad.** Si fallan todas las peticiones, a unas
  30 por hora, las 8 malas que hacen falta se juntan en unos 16 minutos.
- **El mínimo de 100 peticiones evita el disparo en las horas de poco uso.** Por debajo de 100, una
  sola mala ya es más del 1 %, y eso no dice nada del ritmo.

Los tres números (24 horas, 100 peticiones, el 1 %) se revisan cuando se conozca el volumen real.

**Qué no avisa.** No hay alertas por causas internas: uso de CPU o memoria, latencia de las
consultas a la base de datos, conexiones del pool, reinicios del proceso. Si una de esas cosas no
llega a notarse en las tareas, no gasta presupuesto y no despierta a nadie. Cuando sí se nota, salta
esta alerta, y las trazas de las peticiones malas dicen cuál fue la causa.
