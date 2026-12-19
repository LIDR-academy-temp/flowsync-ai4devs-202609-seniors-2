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

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
Instala la instrumentación oficial de OpenTelemetry en el backend de flowsync, y añade a `compose.yaml` un servicio llamado **`observability`** con la imagen `grafana/otel-lgtm`, publicando el 3000 (la interfaz), el 4317 y el 4318 (la recepción). El nombre del servicio importa: `docker compose up -d observability` es lo que lo levanta solo a él, sin tocar las bases de datos.

    Restricciones: no toques el frontend, no arregles a mano lo que salga, y no instales la instrumentación a mano: usa el comando del framework @adonisjs/otel, que se instala desde backend/ con `node ace add @adonisjs/otel`.
```

**Qué salió:** instaló con `node ace add` y añadió el servicio a la primera (puertos solo en loopback); el instalador dejó `APP_NAME=adonisjs_app`, 4 errores de lint y las variables nuevas fuera de `.env.test` y de la CI.

## Prompt 2

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
el nombre APP_NAME = flowsync-api y recuerdo que las nuevas variables debe est en en @backend/.env.test tambien y fija el destino OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318 en backend/.env
```

**Qué salió:** con `APP_NAME=flowsync-api` y el endpoint en el 4318 las trazas llegaron a Tempo con el servicio `flowsync-api`; tests en verde.

## Prompt 3

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
busca las trazas del service flowsync-api cuantas hay y cual es la mas lenta en graphana
```

**Qué salió:** 33 trazas; la más lenta, `POST /api/v1/auth/signup` con 117 ms, de los que solo 7 ms eran SQL.

## Prompt 4

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
cuantas trazas hay , tramo consumio en la mas lenta ( cuanta las trazas con distinto trace I)
```

**Qué salió:** confirmó 33 trace ID distintos y los 4 tramos de la más lenta; el que más consume es el raíz (la petición HTTP), y el resto no tiene tramo propio.

## Prompt 5

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
    Escribe un objetivo de nivel de servicio en `docs/slo/api.md` para el backend de flowsync, con los números que mediste en la Parte A `HALLAZGOS.md` (1 y 2) El objetivo tiene que incluir:
    - el indicador escrito como fracción, con numerador y denominador, a partir de lo que la instrumentación ya guarda de cada petición: su ruta, su código de respuesta y su duración;
    - el objetivo con su ventana;
    - el presupuesto en peticiones, con el volumen supuesto escrito como supuesto que se sustituye por el real;
    - una única alerta, escrita como síntoma que nota quien usa el producto y no como causa interna: se avisa cuando el ritmo al que se gasta el presupuesto lo agotaría antes de cerrar la ventana.

    Restricciones: la búsqueda de tareas por parecido queda fuera del objetivo, porque llama a un proveedor externo y merece un objetivo aparte con su propio presupuesto.
```

**Qué salió:** el prompt no daba los valores (500 ms, 99 %, 28 días, 20.000) y el agente los sacó del `README.md`; la búsqueda por parecido aún no existe como ruta, así que quedó excluida para cuando aparezca.

## Prompt 6

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
revisa @HALLAZGOS.md para contestar el punto 3 con el presupuesto de error, todos los indicicios parece que es razonable hay margen
```

**Qué salió:** escribió el punto 3 (200 peticiones en 28 días, razonable y con margen) y avisó de que la muestra es de desarrollo y el volumen supuesto.

## Prompt 7

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
ok haz commit
```

**Qué salió:** el hook `datos-que-no-salen` bloqueó dos veces el commit por un correo real en el aviso de obsolescencia de `glob` dentro de `package-lock.json`; se sustituyó por uno de `example.com` y se commiteó.

## Prompt 8

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
rellena los @prompts.md teniendo en cuenta que se usa effort high
```

**Qué salió:** este archivo.

## Prompt 9

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
haz push y abre el pr contra el upstream s14/start
```

**Qué salió:** push al fork y PR #45 contra `s14/start`; la revisión adversarial encontró que el despliegue en Railway se rompía por las variables nuevas, una alerta ruidosa, una exclusión que no estaba en la consulta, la imagen sin versión fija y el correo de quien hace la petición que podía acabar en las trazas.

## Prompt 10

**Modelo:** Opus 5.5, effort high
**Herramienta:** Claude Code

```text
corrige lo que se indica en la pr usar Imagen otel-contrib:0.162.0 + config debug en vez de otel-lgtm
```

**Qué salió:** `observability` pasa a `otel/opentelemetry-collector-contrib:0.162.0` con exportador `debug` en `detailed`; variables en Railway, `userContext: false`, alerta a 24 h con mínimo de 100 peticiones y exclusiones escritas en la regla del indicador.
