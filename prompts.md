# Prompts — Módulo 14

---

## Prompt 1 — 02-parte-a

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
Realiza la Parte A del ejercicio oficial del Módulo 14 de README.md, instrumentación de la API, sin modificar frontend ni lógica de negocio. Desde backend/ instala el paquete oficial mediante EXACTAMENTE node ace add @adonisjs/otel (no npm install manual). Usa el instalador del framework y verifica que import '../otel.js' sea la primera importación ejecutable de backend/bin/server.ts, antes de reflect-metadata y del framework. Configura las tres nuevas variables APP_NAME=flowsync-api, APP_VERSION y APP_ENV apropiadas en backend/.env (ignorado, no muestres sus valores secretos), backend/.env.example, backend/.env.test y el bloque env existente de .github/workflows/openapi.yml; conserva los demás workflows y su configuración. En backend/.env configura OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 y el protocolo HTTP compatible con el paquete si es necesario. Añade a compose.yaml el servicio observability con imagen otel/opentelemetry-collector-contrib:0.162.0, puertos 4317 y 4318 publicados solo en loopback, archivo de configuración montado de solo lectura, receptor otlp con grpc y http escuchando en 0.0.0.0 dentro del contenedor, exportador debug verbosity: detailed y pipeline traces. No modifiques los servicios db y db-test ni sus puertos oficiales. El orquestador usa los puertos locales de M14 54440/54441, API 3336 y frontend 5176 mediante una configuración ignorada, y hará las pruebas reales después. No cambies esos valores de desarrollo que ya están en backend/.env, ni edites .m14-local-compose.yaml. No arranques servidores o contenedores, no ejecutes tests que necesiten base, no leas logs del collector, no abras backups, no envíes datos a destinos externos ni reproduzcas secretos. No hagas push ni PR, no crees subagente auditor ni modifiques CI aparte de las tres variables pedidas. Mantén los guardarraíles del repositorio y cierra el cambio en la rama slo-jfc. Si el instalador pregunta, elige la configuración mínima de trazas local. No hagas todavía el SLO ni HALLAZGOS. No preguntes salvo bloqueo imprescindible.
```

---

## Prompt 2 — 05-parte-b

**Modelo:** claude-opus-5-5

**Herramienta:** Claude Code (CLI)

```
Realiza exclusivamente la Parte B del ejercicio oficial M14 de README.md. Escribe docs/slo/api.md para las rutas /api/v1/tasks (incluidas sus subrutas, no auth, ni health, ni registro ni login). Define el SLI como numerador de peticiones de ese ámbito con código HTTP menor que 500 Y duración estrictamente inferior a 500 ms, dividido entre el total de peticiones del ámbito; no conviertas los 4xx en fallos por tu cuenta. Objetivo de al menos 99 % en ventana móvil de 28 días. Calcula el error budget en número de peticiones a partir de 20.000 peticiones hipotéticas; explica que se reemplazará por volumen real. Define una sola alerta basada en impacto percibido por el usuario, cuando el ritmo de consumo del presupuesto proyecte agotarlo antes de acabar la ventana, indicando el criterio de cálculo y el tratamiento de ausencia de tráfico. No confundas la definición del SLO con una medición histórica real ni añadas alertas internas. No implementes monitorización, no leas ni resumas logs del recolector ni evidencias locales, no abras backups, no crees subagentes ni modifiques código, configuración, CI o frontend. No hagas push ni PR. Conserva los guardarraíles. Trabaja en slo-jfc. Solo docs/slo/api.md; no edites HALLAZGOS ni prompts.md. No hagas preguntas salvo bloqueo imprescindible.
```
