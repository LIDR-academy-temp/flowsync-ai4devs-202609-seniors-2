# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: una Parte A a medias con estas tres líneas escritas vale más que lo contrario, porque
lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuántas trazas y dónde se fue el tiempo

Cuántas trazas distintas llegaron (`docker compose logs observability | grep "Trace ID" | sort -u | wc -l`)
y qué tramo consumió más tiempo en la más lenta, con los datos que anotaste. Si no llegó ninguna, dilo.

- 33 trazas la mas lenta es una de registro POST /api/v1/auth/signup, lo más lento fue la peticion entera. Las operaciones de base de datos son una fraccion pequeña del tiempo total de la petición, pero no se puede determinar que tramo fue más lento que otro, ya que el tiempo de otras operaciones no se registró.

## 2. Qué cambiaste para que llegaran

Qué cambiaste para conseguir que llegaran. Si al principio no aparecieron, explica cuál era el
problema. Si funcionó al primer intento, indícalo también.

- Al principio habia puesto un APP_NAME distinto a flowsync-api, y no llegaban las trazas con ese nombre. Cambié el nombre del servicio en backend/.env y backend/.env.example a flowsync-api y ya llegaron.

## 3. Tu presupuesto de error

Cuánto presupuesto de error obtuviste, en peticiones, y si te parece mucho o poco para un mes de
uso real de FlowSync.

- 200 peticiones malas en 28 días (el 1 % de las 20.000 supuestas, unas 7 al día), y me parece razonable y con margen: en lo medido las 24 peticiones a /api/v1/tasks cumplieron el indicador y la más lenta tardó 69,5 ms frente al umbral de 500 ms, así que hoy no se gastaría casi nada; aun así, la muestra es mía y en desarrollo, y el volumen es supuesto, así que hay que recalcularlo con el tráfico real.
