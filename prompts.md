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

**Modelo:** Opus 5.5 xMedium
**Herramienta:** Claude Code

```
Necesitamos instrumentar el backend con OpenTelemetry con el paquete oficial, envía las trazas a un servicio llamado observability que se ejecuta en Docker.
La imagen Docker a implementar en el archivo compose.yml es 'otel/opentelemetry-collector-contrib:0.162.0'.
Debe publicar los puertos 4317 y 4318 y tener un archivo de configuración con un receptor otlp para ambos protocolos y un exportador debug con verbosity: detailed en la pipeline.

No modifiques el frontend.
No hagas commit, ni crees branch.

```

**Qué salió:**  funcionó a la primera.


## Prompt 2

**Modelo:** Opus 5.5 xMedium
**Herramienta:** Claude Code

```
escribe el SLO de la API en docs/slo/api.md
```

**Qué salió:**  funcionó a la primera.