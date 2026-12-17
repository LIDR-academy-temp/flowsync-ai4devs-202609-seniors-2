# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: una Parte A a medias con estas tres líneas escritas vale más que lo contrario, porque
lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuántas trazas y dónde se fue el tiempo

Cuántas trazas distintas llegaron (`docker compose logs observability | grep "Trace ID" | sort -u | wc -l`)
y qué tramo consumió más tiempo en la más lenta, con los datos que anotaste. Si no llegó ninguna, dilo.

- Llegaron 3 trazas de `flowsync-api` (2 POST a /api/v1/auth/login y 1 GET a /api/v1/account/profile); la más lenta fue un POST /api/v1/auth/login de 106 ms (un 400 con credenciales inválidas) y casi todo el tiempo se fue en el propio span HTTP de la petición: el span hijo (consulta a la base de datos) duró solo ~1,6 ms, el resto es proceso de la aplicación (la verificación del hash de la contraseña), no la BD.

## 2. Qué cambiaste para que llegaran

Qué cambiaste para conseguir que llegaran. Si al principio no aparecieron, explica cuál era el
problema. Si funcionó al primer intento, indícalo también.

- La instrumentación funcionó al primer intento (import en primera línea de server.ts, las tres variables APP_* en los tres .env, destino OTLP en el 4318 y arranque con make start después de instrumentar); mi único tropiezo no fue de trazas sino de consulta: en la pestaña TraceQL de Tempo hay que envolver la condición entre llaves ({ service.name = "flowsync-api" }), y sin ellas Tempo responde un 400 "parse error" que parece que no ha llegado nada.

## 3. Tu presupuesto de error

Cuánto presupuesto de error obtuviste, en peticiones, y si te parece mucho o poco para un mes de
uso real de FlowSync.

- 200 peticiones (1 % de las 20 000 supuestas en 28 días, unas 7 falladas al día): me parece un punto de partida razonable pero poco para un producto real, porque cada petición fallida es una acción de usuario perdida; el volumen es una hipótesis y habrá que sustituirlo por el uso medido antes de fiarse de ese número.
