# SLO de la API de tareas (`/api/v1/tasks`)

> **Qué es este documento.** Es la **definición** del objetivo de nivel de servicio: qué se mide, qué se considera bueno, cuánto margen hay y cuándo se avisa. **No es una medición.** No recoge datos históricos ni afirma que hoy se cumpla o se incumpla: el volumen de 20.000 peticiones con el que se calcula el presupuesto es **supuesto**, no observado. Tampoco implementa la monitorización: describe lo que tendrá que calcular cuando exista.

## 1. Ámbito

### Dentro del objetivo

Todas las peticiones HTTP, de cualquier método, cuya ruta sea exactamente `/api/v1/tasks` o empiece por `/api/v1/tasks/`. Hoy son estas (`backend/start/routes.ts`):

| Método | Ruta |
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

Las subrutas que se añadan más adelante bajo `/api/v1/tasks/` entran en el objetivo sin cambiar este documento. La cadena de consulta (`?…`) no cuenta para decidir el ámbito. Una ruta como `/api/v1/tasksfoo` **no** pertenece al ámbito: el prefijo se compara por segmentos, no por texto.

### Fuera del objetivo

Toda ruta que no pertenezca a `/api/v1/tasks`, en particular:

- `POST /api/v1/auth/signup` (registro) y `POST /api/v1/auth/login` (inicio de sesión).
- `GET /api/v1/account/profile` y `POST /api/v1/account/logout`.
- `GET /health` (comprobación de vida de la plataforma).
- `GET /`, y la documentación OpenAPI (`/api`, `/api.json`, `/api.yaml`).

Estas peticiones no suman ni en el numerador ni en el denominador. Si alguna de ellas necesita medirse, tendrá **su propio objetivo y su propio presupuesto de error**; no se mezcla con este.

## 2. Indicador (SLI)

Se mide **por petición**, con tres datos de cada una: su **ruta**, su **código de respuesta HTTP** y su **duración**.

```
                 nº de peticiones del ámbito con código < 500  Y  duración < 500 ms
SLI  =  ────────────────────────────────────────────────────────────────────────────
                         nº total de peticiones del ámbito
```

- **Denominador:** todas las peticiones del ámbito (sección 1) dentro de la ventana, sin filtrar por método ni por código.
- **Numerador:** las del denominador que cumplen **las dos** condiciones a la vez:
  - código de respuesta **menor que 500**;
  - duración **estrictamente inferior a 500 ms**. Una petición que tarda exactamente 500 ms no cumple.
- **Petición mala:** la que está en el denominador y no en el numerador, es decir, la que responde con un 5xx **o** tarda 500 ms o más (o las dos cosas).

### Lo que cuenta como bueno y lo que no

- **Los 4xx cuentan como buenos** si tardan menos de 500 ms. Este SLO no los convierte en fallos: un 401 por falta de sesión, un 404 por una tarea que no existe o un 422 por un dato inválido son respuestas correctas del servicio a una petición incorrecta.
- **Un 4xx lento es malo**, pero por la duración, no por el código.
- **Una petición sin código de respuesta registrado** (por ejemplo, la conexión se corta antes de responder) no puede acreditar un código < 500, así que no entra en el numerador.
- **La duración** es la que ve el servidor: desde que recibe la petición hasta que termina de enviar la respuesta. No incluye la red entre el navegador y la API.

### Fuente prevista de los datos

Cuando se implemente la medición, los tres datos saldrán del tramo de servidor (`Kind: Server`) de cada petición que ya genera la instrumentación con OpenTelemetry: la plantilla de ruta (`http.route`, o la ruta de la URL si la petición no casa con ninguna), el código (`http.response.status_code`) y la duración del tramo. Este documento no configura esa medición.

## 3. Objetivo (SLO)

> **Al menos el 99 % de las peticiones a `/api/v1/tasks` cumplen el indicador, medido sobre una ventana móvil de 28 días.**

- **Ventana móvil:** en cada momento se evalúan las peticiones de los últimos 28 días (672 horas) hasta ese instante. No hay reinicio a principio de mes: las peticiones antiguas salen de la ventana a medida que pasan los días.
- Se cumple si `SLI ≥ 0,99`.
- Si en la ventana no hay ninguna petición del ámbito, el SLI **no está definido** (0/0): se informa como «sin datos», no como 100 % ni como 0 %.

## 4. Presupuesto de error

El presupuesto es la cantidad de peticiones malas que se pueden permitir dentro de la ventana sin incumplir el objetivo:

```
presupuesto = (1 − 0,99) × peticiones del ámbito en la ventana de 28 días
```

Con un volumen **supuesto** de **20.000 peticiones** en 28 días:

| Concepto | Cálculo | Valor |
|---|---|---|
| Peticiones en la ventana (supuesto) | — | 20.000 |
| Peticiones buenas necesarias | 0,99 × 20.000 | 19.800 |
| **Presupuesto de error** | 0,01 × 20.000 | **200 peticiones malas** |
| Ritmo sostenible por día | 200 / 28 | ≈ 7,1 peticiones malas/día |
| Ritmo sostenible por hora | 200 / 672 | ≈ 0,3 peticiones malas/hora |

Con ese volumen, la petición mala número 201 dentro de una misma ventana de 28 días rompe el objetivo.

> **Las 20.000 peticiones son una hipótesis para fijar el orden de magnitud, no un dato.** Cuando haya medición, el presupuesto se calculará siempre con el **volumen real** de peticiones del ámbito en la ventana (redondeando hacia abajo a peticiones enteras), y se recalculará de forma continua porque la ventana se desplaza. Con más tráfico el presupuesto en peticiones crece; con menos, se reduce. El porcentaje (1 %) es lo que no cambia.

## 5. Alerta

Hay **una sola alerta**, y describe un problema que percibe quien usa FlowSync: las peticiones a sus tareas fallan o van lentas a un ritmo que, si sigue así, agota el presupuesto antes de que termine la ventana. **No hay alertas sobre causas internas** (CPU, memoria, base de datos, colas, despliegues): esas causas solo importan si llegan a notarse en el indicador, y entonces ya las cubre esta alerta.

### Nombre

**«Tareas: el presupuesto de error se agota antes de 28 días»**

### Criterio de cálculo

Se usa el **ritmo de consumo** (*burn rate*): cuántas veces más rápido de lo sostenible se está gastando el presupuesto.

```
                  peticiones malas en el periodo / peticiones del ámbito en el periodo
ritmo de consumo = ─────────────────────────────────────────────────────────────────────
                                            1 − 0,99
```

- Ritmo = 1 → el presupuesto se agota justo al terminar la ventana de 28 días.
- Ritmo > 1 → se agota **antes**: en 28 / ritmo días. Con ritmo 2, en 14 días; con ritmo 4, en 7.

La alerta **dispara cuando se cumplen a la vez** estas dos condiciones:

1. **Proyección (últimas 24 horas):** las peticiones malas de las últimas 24 h, proyectadas a 28 días, superan el presupuesto de la ventana:

   ```
   malas_24h × 28  >  presupuesto
   ```

   Equivale a un ritmo de consumo mayor que 1 sobre las últimas 24 h. Con el volumen supuesto (presupuesto de 200), salta con **8 o más peticiones malas en 24 h** (8 × 28 = 224 > 200). Se compara con el presupuesto en peticiones, no solo con el porcentaje del día, para que un día de poco tráfico con una única petición mala no proyecte por sí solo el agotamiento.

2. **Sigue ocurriendo (última hora):** el ritmo de consumo de la última hora es mayor que 1, es decir, más del 1 % de las peticiones del ámbito de esa hora son malas.

La primera condición dice que el ritmo de consumo agota el presupuesto antes de que termine la ventana; la segunda evita que la alerta siga activa durante horas cuando el problema ya ha pasado. Las dos forman **una única alerta**, no dos.

- **Evaluación:** cada 5 minutos.
- **Se resuelve** en cuanto deja de cumplirse cualquiera de las dos condiciones.
- **El aviso incluye**, para que quien lo recibe vea el impacto sin abrir nada más: el ritmo de consumo de las últimas 24 h y de la última hora, el presupuesto que queda en la ventana de 28 días y los días que tardaría en agotarse al ritmo actual (`presupuesto restante / (malas_24h por día)`).

Cuando haya volumen real, el umbral de la condición 1 se deriva del presupuesto real (`presupuesto / 28` peticiones malas por día); los 8 de arriba solo valen para el supuesto de 20.000.

### Ausencia de tráfico

- **Sin peticiones del ámbito en la última hora:** la condición 2 no se puede cumplir (no hay peticiones malas que contar), así que la alerta **no dispara** y, si estaba activa, se resuelve. El ritmo de consumo de un periodo sin tráfico no se calcula como 0/0 ni se trata como fallo.
- **Sin peticiones en las últimas 24 horas:** la condición 1 tampoco se cumple; la alerta no dispara.
- **Sin peticiones en toda la ventana de 28 días:** el presupuesto es 0 y el SLI no está definido; la alerta no se evalúa y el estado se muestra como «sin datos».
- **Las horas sin tráfico no consumen presupuesto ni lo amplían:** no suman peticiones buenas ni malas.
- **Límite conocido:** desde este indicador no se distingue «nadie está usando las tareas» de «la API no recibe peticiones porque está caída antes de responder» o «no llegan los datos de medición». Este SLO no cubre ese caso y no se le añade una alerta para ello; si hiciera falta, sería otro objetivo con su propio indicador.

## 6. Resumen

| Elemento | Valor |
|---|---|
| Ámbito | `/api/v1/tasks` y sus subrutas; nada más |
| SLI | peticiones del ámbito con código < 500 **y** duración < 500 ms ÷ peticiones del ámbito |
| Objetivo | ≥ 99 % |
| Ventana | móvil, 28 días |
| Presupuesto de error | 1 % del volumen real; **200 peticiones** con el supuesto de 20.000 |
| Alerta | una: el ritmo de consumo proyecta agotar el presupuesto antes de 28 días (24 h) y el problema sigue activo (1 h) |
| Fuera | registro, inicio de sesión, cuenta, `/health`, `/` y documentación OpenAPI |
