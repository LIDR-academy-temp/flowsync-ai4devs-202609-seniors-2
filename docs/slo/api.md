# SLO de la API: tareas

Objetivo de nivel de servicio de las rutas de `/api/v1/tasks`.

| | |
|---|---|
| **Indicador** | Peticiones que responden con un código inferior a 500 **y** en menos de 500 ms |
| **Objetivo** | Al menos el 99 % |
| **Ventana** | Móvil, de 28 días |
| **Presupuesto de error** | 200 peticiones, con un volumen **supuesto** de 20.000 |

## 1. Indicador (SLI)

```text
        peticiones a /api/v1/tasks con código < 500 Y duración < 500 ms
SLI = ───────────────────────────────────────────────────────────────────
                    todas las peticiones a /api/v1/tasks
```

Una petición tiene que cumplir **las dos condiciones** para contar como buena. Un 200 que tarda 800 ms es malo, y un 500 que tarda 20 ms también. Si incumple las dos, cuenta como un solo fallo.

Los 4xx rápidos son buenos: un 401, un 404 o un 422 indican que la API ha respondido correctamente a una petición que no podía atender.

Los datos salen del tramo de servidor (`Kind: Server`) de cada petición:

| Dato | De dónde sale |
|---|---|
| Ruta | `http.route`: `/api/v1/tasks` o cualquiera que empiece por `/api/v1/tasks/` |
| Código | `http.response.status_code` |
| Duración | `End time` − `Start time` del tramo |

Se cuentan tramos de servidor, no trazas ni tramos de base de datos: una petición produce un solo tramo de servidor y varias consultas.

## 2. Objetivo

**Al menos el 99 %** de las peticiones cumple el indicador durante una **ventana móvil de 28 días**.

Cada día se evalúan los 28 anteriores. No hay un reinicio a principio de mes: un fallo deja de contar a los 28 días de ocurrir. Son cuatro semanas justas, así que la ventana siempre contiene los mismos días laborables y fines de semana.

## 3. Presupuesto de error

```text
20.000 peticiones × (100 % − 99 %) = 200 peticiones
```

En 28 días pueden incumplir el indicador **200 peticiones como máximo**, y las otras 19.800 tienen que cumplirlo. Las lentas y las que fallan gastan del mismo presupuesto.

> **Las 20.000 peticiones son un supuesto, no una medición.** Cuando haya 28 días de datos se sustituyen por el volumen real y se recalculan el presupuesto y las cifras de la alerta. El objetivo del 99 % no cambia.

## 4. Alerta

Hay una sola alerta, y mide lo que nota quien usa FlowSync: sus tareas no cargan, no se guardan o tardan demasiado.

> **Al ritmo actual, el presupuesto de error se agotará antes de que termine la ventana.**

El ritmo de consumo compara los fallos que hay con los que el objetivo permite:

```text
ritmo = (peticiones malas ÷ peticiones totales) ÷ 1 %
```

Con ritmo 1, el presupuesto dura exactamente los 28 días. Con ritmo 2, dura 14.

**Salta cuando el ritmo es mayor que 1 en los últimos 3 días y también en las últimas 6 horas.**

- **Los 3 días** evitan avisar por un par de fallos sueltos. Con el volumen supuesto son unas 2.143 peticiones, así que hacen falta al menos 22 malas, cerca del 11 % del presupuesto.
- **Las 6 horas** confirman que el problema sigue ocurriendo, y apagan la alerta unas horas después de resolverlo.

Si fallara todo, con tráfico medio (unas 30 peticiones por hora) saltaría en unos 45 minutos.

No hay alertas por CPU, memoria, conexiones a la base ni consultas lentas. Son causas posibles que se miran al investigar; si no afectan a las peticiones, no justifican avisar a nadie.

## 5. Qué queda fuera

El objetivo cubre solo `/api/v1/tasks` y lo que cuelga de ella, incluidos la papelera (`/trash`), el estado, la fecha de vencimiento y los comentarios. Queda fuera todo lo demás:

- `/api/v1/auth/signup` y `/api/v1/auth/login` (registro e inicio de sesión)
- `/api/v1/account/profile` y `/api/v1/account/logout`
- `/health`, `/` y la documentación (`/api`, `/api.json`, `/api.yaml`)

Sus peticiones no suman ni en el numerador ni en el denominador. Si hace falta medir alguna, tendrá su propio objetivo y su propio presupuesto. Por tanto, una caída del inicio de sesión **no** hace saltar esta alerta.

## 6. Qué falta para medirlo

Hoy el SLO está definido, pero todavía no se puede calcular ni hay ninguna alerta activa:

- El recolector local (`observability`) escribe las trazas en su registro y no las guarda. Hace falta un destino que conserve al menos 28 días y permita consultarlas.
- En producción OpenTelemetry está apagado (`OTEL_SDK_DISABLED` en `.railway/railway.ts`).
- Una petición que no llega a la API no genera tramo, así que una caída completa del proceso no aparece en este indicador.
- Si algún día se muestrean las trazas, el recuento dejará de ser exacto. Hoy se envían todas.
