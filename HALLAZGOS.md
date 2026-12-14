# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: un cambio de motor a medias con estas tres líneas escritas vale más que lo contrario,
porque lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Las filas que cambian y la rama

Cuántas filas cambian de valor en tu cambio de esquema, medido con una consulta, y en qué rama del
árbol de reversibilidad cae. Si tu migración no toca datos, dilo tal cual: también es una respuesta.

- 0 filas cambian de valor porque el cambio no migra datos: crea un esquema nuevo y vacío en PostgreSQL re-ejecutando las 4 migraciones sin tocarlas (`select count(*)` por tabla: SQLite `users`/`auth_access_tokens`/`tasks` = 0/0/0 y 0 con `due_date`, PostgreSQL dev = 0/0/0, `adonis_schema` = 4 en ambos), así que no hay nada transferido ni actualizado, y el SQLite original queda intacto (mismo sha256 antes y después); no asigno rama del árbol de reversibilidad porque su definición no está en el repo y no la tengo.

## 2. Lo que la batería de pruebas no podía ver

Una cosa que la batería de pruebas no podía ver. Si no encontraste ninguna, escribe qué buscaste y dónde.

- `isOverdueOn` deja de detectar tareas vencidas: en PostgreSQL `due_date` (tipo `date`) llega del driver `pg` como `Date` aunque `schema.ts` sigue declarando `string` (lo fija la regla de `schema_rules.ts`), `Date < '2026-08-20'` da `false`, y una tarea con vencimiento 2026-08-10 sale `isOverdue:false` y `dueDate:"2026-08-10T00:00:00.000Z"` en `GET /api/v1/tasks/1?today=2026-08-20` justo después de que el `PUT` de esa misma fecha respondiera `isOverdue:true`; con 23/23 en verde y el typecheck limpio, porque ninguna prueba relee una fecha desde la base.

## 3. Tu duda

De qué dudaste, o qué no pudiste comprobar.

- Que en SQLite la comparación funcionaba lo medí en una copia del fichero con `node:sqlite` (`typeof(due_date)` = `text`, llega como `string`), no a través de `better-sqlite3` y el modelo de la rama original; y el 0 de filas mide mi entorno local, no producción: no cargué `backups/produccion-2026-10-02.dump`, así que no sé cuántas tareas con fecha reales quedarían mal marcadas.
