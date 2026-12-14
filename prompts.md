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

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code

```
Actúa como Senior Software Engineer especializado en AdonisJS, Lucid ORM, PostgreSQL, Docker y TypeScript.

Estamos realizando el Módulo 10 de AI4Devs de LIDR Academy: "Cambia el motor y averigua qué se ha perdido".

CONTEXTO VERIFICADO:
- Proyecto: FlowSync.
- Rama de partida: upstream/s10/start.
- Rama de trabajo: motor-jfc.
- Docker funcionando.
- Node.js v24.21.0.
- GNU Make 4.4.1.
- make setup completado.
- 23 pruebas originales del backend aprobadas con SQLite.
- Backend y frontend originales arrancados y comprobados por el usuario.

TRAZABILIDAD OBLIGATORIA:

Antes de modificar código, registra literalmente este prompt completo en prompts.md, dentro de su propio bloque de código, indicando el modelo real utilizado y Claude Code como herramienta.

No resumas, reconstruyas ni omitas el prompt. Al finalizar añade los resultados concretos obtenidos.

Lee íntegramente README.md, CLAUDE.md, HALLAZGOS.md y las configuraciones relevantes. El README oficial constituye la fuente de verdad del ejercicio.

PARTE A — CAMBIAR EL MOTOR

Migra el proyecto de SQLite a PostgreSQL respetando todas estas restricciones:

1. Crea compose.yaml en la raíz.
2. Los servicios deben llamarse db y db-test.
3. Ambos deben utilizar pgvector/pgvector:pg17.
4. Puerto 54410 para desarrollo.
5. Puerto 54411 para pruebas.
6. La base de pruebas debe funcionar en memoria mediante tmpfs, sin volumen persistente.
7. Ambos servicios deben tener healthchecks efectivos.
8. El arranque debe esperar a que las bases estén saludables antes de ejecutar migraciones.
9. No incluyas la clave version en compose.yaml.
10. Configura AdonisJS y Lucid para utilizar PostgreSQL.
11. Configura backend/.env.test para apuntar exclusivamente a la base de pruebas.
12. Actualiza las dependencias necesarias y sus lockfiles.
13. Añade al Makefile comandos para levantar las bases, detenerlas, migrar ambas y ejecutar las pruebas.
14. Mantén funcionales los comandos existentes de preparación y arranque del proyecto, incluyendo la configuración de un entorno nuevo y el entorno local existente.
15. No incorpores secretos reales ni archivos .env locales al repositorio.

RESTRICCIÓN ABSOLUTA:

No modifiques ninguna migración existente.

Si encuentras una incompatibilidad que aparentemente requiere modificar una migración, documenta el problema, pero no modifiques dicha migración.

PARTE B — AVERIGUAR QUÉ SE HA PERDIDO

Esta parte es central para la evaluación. No consideres terminado el ejercicio solamente porque las pruebas pasen.

1. Ejecuta las migraciones sobre ambas bases.

2. Ejecuta la batería completa de pruebas del backend sobre PostgreSQL y compara sus resultados con las 23 pruebas originales.

3. Ejecuta:
   (cd backend && npm run typecheck)

   Conserva el resultado real, incluyendo errores si existen.

4. Compara backend/database/schema.ts contra upstream/s10/start.

   Si existen diferencias, identifica cada declaración cuyo tipo cambió y describe el tipo anterior y el nuevo.

   Si no existen diferencias, investiga las reglas de generación de esquema que mantienen los tipos originales y explica por qué.

   No edites manualmente schema.ts.

5. Examina backend/app/models/task.ts, específicamente isOverdueOn y el comentario que explica la comparación de fechas.

6. Comprueba empíricamente ese comportamiento mediante una tarea persistida en PostgreSQL cuya fecha de vencimiento sea anterior a un día de referencia explícito.

   Registra:
   - Fecha almacenada.
   - Tipo real del valor recibido desde la base.
   - Tipo declarado en TypeScript.
   - Día de referencia.
   - Resultado esperado.
   - Resultado observado.
   - Si el comentario del código sigue siendo verdadero.

   No te limites a inspeccionar el código.

   Utiliza datos sintéticos y elimina únicamente los datos temporales creados para la prueba al finalizar.

   No corrijas automáticamente la lógica de vencimiento: conserva y documenta el comportamiento observado porque es parte del experimento.

7. Comprueba mediante consultas el impacto del cambio sobre los datos. Registra las consultas y sus resultados.

   Distingue entre filas modificadas, datos no transferidos y creación de un esquema nuevo.

   Si el ejercicio no modifica datos existentes, indícalo expresamente. No confundas ausencia de actualizaciones con una migración de datos exitosa.

   Clasifica el cambio según el árbol de reversibilidad del curso, si tienes acceso a su definición. Si no la tienes, indica esa limitación sin inventar categorías.

8. Detén y vuelve a levantar las bases. Comprueba que:
   - Los healthchecks funcionan.
   - Las migraciones no fallan por conexiones prematuras.
   - La base de desarrollo conserva sus datos.
   - La base de pruebas es efímera.
   - Las pruebas no utilizan la base de desarrollo.

9. Comprueba que ninguna migración existente ha sido modificada.

Realiza la Parte B incluso si la Parte A queda parcialmente completada, tal como exige el README.

PARTE C — HALLAZGOS

Completa HALLAZGOS.md respetando exactamente su plantilla original y escribiendo una sola línea de respuesta debajo de cada apartado:

1. Cuántas filas cambian de valor, cómo se midió y clasificación según reversibilidad.
2. Un comportamiento concreto que la batería de pruebas original no podía detectar.
3. Una duda real, limitación o aspecto que no pudo comprobarse.

Las tres respuestas deben basarse en resultados observados, no en suposiciones.

AUDITORÍA FINAL:

Contrasta individualmente cada requisito del README oficial con los resultados obtenidos.

Ejecuta git diff --check y revisa el diff completo contra upstream/s10/start, incluyendo los archivos nuevos.

Comprueba que:
- Ninguna migración existente fue modificada.
- No existen archivos innecesarios.
- No se incluyen secretos.
- prompts.md contiene literalmente este prompt, modelo, herramienta y resultados.
- HALLAZGOS.md contiene exactamente las tres respuestas requeridas.
- La rama continúa siendo motor-jfc.

ENTREGA DEL RESULTADO:

Presenta:
1. Archivos modificados y motivo.
2. Resultados reales de las pruebas antes y después.
3. Resultado del typecheck.
4. Diff del esquema generado y su explicación.
5. Evidencia de la prueba de vencimiento.
6. Consultas realizadas y resultados.
7. Contenido completo de HALLAZGOS.md.
8. Tabla de cumplimiento de todos los requisitos del README, indicando cumplido, fallido o no comprobado.
9. Resultado de git diff --check y git status --short.

No inventes evidencias ni ocultes fallos.

No realices commits, push ni pull requests todavía. Espera nuestra revisión final.

No modifiques las ramas ni las carpetas de trabajo de otros módulos.
```

**Qué salió:**

- Parte A: `compose.yaml` con `db` (54410, volumen `db-data`) y `db-test` (54411, `tmpfs`), los dos con
  `pgvector/pgvector:pg17`, healthcheck `pg_isready` por TCP y sin `version:`. Lucid pasa a la conexión `pg`
  (`config/database.ts`), variables `DB_*` validadas en `start/env.ts`, `.env.example` y `.env.test` (solo
  `db-test`). `pg` sustituye a `better-sqlite3` en `package.json` y `package-lock.json`. Makefile: `db-up`
  (`docker compose up -d --wait`), `db-down`, `db-migrate` (las dos bases), `test`; `setup`/`start` dependen
  de las bases y `env` añade las `DB_*` que falten a un `.env` existente. Ninguna migración tocada.
- Pruebas: 23/23 con SQLite antes; 23/23 con PostgreSQL después, también con el contenedor `db` parado.
- Typecheck: verde (exit 0) antes y después.
- `schema.ts`: diff vacío contra `upstream/s10/start`. Lo fija `database/schema_rules.ts`: sin la regla,
  Lucid declararía `due_date` como `DateTime` con `@column.date()`; con ella es `string` con `@column()` sin
  conversión.
- Vencimiento: tarea sintética con `due_date` 2026-08-10 (columna PG `date`), día de referencia 2026-08-20.
  Esperado `true`; observado `false`. Releída llega como `Date` (`instanceof Date`), declarada `string`.
  Por la API: `PUT .../due-date` responde `isOverdue:true`, el `GET` inmediato `isOverdue:false` y `dueDate`
  `"2026-08-10T00:00:00.000Z"`. El comentario («texto contra texto») ya no es verdad en PostgreSQL.
  En una copia de SQLite el mismo valor es `text`/`string` y la comparación da `true`. Datos sintéticos borrados.
- Datos: 0 filas en `users`/`auth_access_tokens`/`tasks` en SQLite y en PG; esquema nuevo, nada transferido.
- Ciclo `db-down` + `db-migrate`: healthy sin conexiones rechazadas, el marcador en dev sobrevive, el de test
  desaparece. Con un contenedor de sonda se vio la ventana `socket=OK tcp=no` durante la inicialización.
- Incidencia de proceso: la primera versión de `make clean` añadía `docker compose down -v`, que borraba el
  volumen de desarrollo. El usuario lo paró antes de que se ejecutara (ver prompt 2).

## Prompt 2

**Modelo:** Claude Opus 5.5 (`claude-opus-5-5`)
**Herramienta:** Claude Code

Lanzado tras interrumpir la ejecución de `make env && make db-migrate`, al ver que el target
`clean` del Makefile había pasado a borrar el volumen de desarrollo (`docker compose down -v`).

```
Registra literalmente este prompt en prompts.md con el modelo y la herramienta utilizados.

Corrige el target clean del Makefile para que preserve el volumen de PostgreSQL de desarrollo y la base SQLite original.

No ejecutes make clean ni elimines datos existentes.

Conserva todos los demás cambios y continúa con el encargo original del Módulo 10.
```

**Qué salió:** `make clean` ya solo borra `node_modules`: conserva el volumen `db-data` y
`backend/tmp/db.sqlite3` (sha256 sin cambios al final). No se ejecutó `make clean`. Se retomó el encargo
del prompt 1 hasta el final.
