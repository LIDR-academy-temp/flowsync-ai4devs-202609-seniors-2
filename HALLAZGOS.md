# Hallazgos

Aquí van **las tres líneas** del ejercicio, una por cada punto de abajo. Es lo único que hay que
traer hecho: una Parte A a medias con estas tres líneas escritas vale más que lo contrario, porque
lo que se discute en el directo es dónde te chocaste.

Escribe **una sola línea por punto**, con tus palabras y con lo que mediste, no con lo que suponías.

## 1. Cuántas trazas y dónde se fue el tiempo

Cuántas trazas distintas llegaron (`docker compose logs observability | grep "Trace ID" | sort -u | wc -l`)
y qué tramo consumió más tiempo en la más lenta, con los datos que anotaste. Si no llegó ninguna, dilo.

1.  6 trazas distintas (30 tramos) con flowsync-api. La más lenta fue el registro (177 ms, 8 ms de BD) y, de tareas, el primer POST (84 ms, 7 ms de BD): el tiempo está en la petición, no en la base de datos.

-

## 2. Qué cambiaste para que llegaran

Qué cambiaste para conseguir que llegaran. Si al principio no aparecieron, explica cuál era el
problema. Si funcionó al primer intento, indícalo también.

2.  A la primera llegaron, pero como adonisjs_app. Cambié APP_NAME en .env, .env.example, .env.test y openapi.yml (sin ellas, Missing environment variable "APP_NAME") y fijé el endpoint al 4318 (con el 4317, 0 trazas y ningún error).

-

## 3. Tu presupuesto de error

Cuánto presupuesto de error obtuviste, en peticiones, y si te parece mucho o poco para un mes de
uso real de FlowSync.

3.  200 peticiones en 28 días: holgado para un proyecto de curso (20 de 20 buenas, máximo 97 ms), pero a ~30 peticiones por hora una caída de una tarde se lo come entero.
-
