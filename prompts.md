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



---

## Prompt 1

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
Instrumenta el backend de FlowSync con OpenTelemetry y prepara un destino local.
No arranques la aplicación y no toques el frontend: todo el trabajo está en backend/ y compose.yaml.

1. Instalación: añade el paquete oficial del framework con `node ace add @adonisjs/otel` desde la carpeta `backend/`. No uses `npm install`, que no genera ni los archivos ni la configuración necesarios.

2. Punto de entrada: el import del archivo de instrumentación (p. ej. `import '../otel.js'`) debe seguir siendo la PRIMERA línea de `backend/bin/server.ts`, antes de cualquier otro import. Si mueves o reorganizas los imports, mantén este al principio del archivo: de lo contrario la instrumentación no se engancha, sin ningún error.

3. Variables de entorno: el paquete añade APP_NAME, APP_VERSION y APP_ENV a la validación. Rellénalas en los TRES archivos: `backend/.env`, `backend/.env.example` y `backend/.env.test` (una variable que falte hace fallar el arranque correspondiente, tests incluidos). Usa APP_NAME=flowsync-api.

4. Destino: en `backend/.env`, pon OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 (el puerto 4318 recibe OTLP por HTTP; el 4317 es para gRPC, no los confundas).

5. compose.yaml: añade un servicio llamado exactamente `observability` con la imagen `grafana/otel-lgtm`, que publique los puertos 3000 (interfaz), 4317 y 4318 (recepción). El nombre del servicio debe permitir arrancarlo solo con `docker compose up -d observability` sin tocar las bases de datos.

Al final, lístame con precisión los archivos modificados y los comandos que debo lanzar yo mismo para arrancar el destino y luego la aplicación, y qué debo comprobar en la interfaz (http://localhost:3000, usuario admin, contraseña admin).
```

**Qué salió:** funcionó a la primera. Tuve que corregir yo mismo los duplicados que el paquete dejó en `.env.example`; la traza llegó a Tempo con los spans HTTP y SQL.

## Prompt 2

**Modelo:** Sonnet 5.5
**Herramienta:** Claude Code

```
Redacta el documento docs/slo/api.md que define el objetivo de nivel de servicio de la API de FlowSync, solo para las rutas /api/v1/tasks (lístalas desde backend/start/routes.ts, incluidas las subrutas :id, trash, restore, status, due-date, comments). No cubras ni la auth, ni el perfil, ni la búsqueda de tareas por similitud.

El documento debe contener exactamente estos 4 elementos:

1. El SLI escrito como una fracción, con numerador y denominador, a partir de lo que la instrumentación ya recoge para cada petición: su ruta, su código de respuesta y su duración. SLI: fracción de las peticiones a estas rutas que responden con un código HTTP inferior a 500 Y en menos de 500 milisegundos.

2. El objetivo: 99 % de esta fracción, medido sobre una ventana deslizante de 28 días.

3. El presupuesto de error expresado en número de peticiones, no solo en porcentaje: 20 000 peticiones supuestas en la ventana, es decir, un presupuesto de 200 peticiones. Escribe claramente que el volumen de 20 000 es una hipótesis que hay que sustituir por el volumen real medido.

4. Una sola alerta, formulada como un síntoma que nota el usuario del producto (no como una causa interna): se dispara cuando el ritmo de consumo del presupuesto de error lo agotaría antes del final de la ventana de 28 días. Propón el umbral de disparo y justifícalo en una frase.

Termina el documento con una sección «Fuera de alcance» que declare explícitamente que la búsqueda de tareas por similitud queda excluida: llama a un proveedor externo y merece su propio objetivo con su propio presupuesto.
```

**Qué salió:** funcionó a la primera. Verificó los nombres de métricas reales en Prometheus antes de escribir las consultas; eligió un burn rate de 6 sobre 6 horas porque con ~30 peticiones/hora una ventana de 1 hora saltaría por 2 fallos.
