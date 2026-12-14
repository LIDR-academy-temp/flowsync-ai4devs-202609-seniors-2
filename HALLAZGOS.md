# Hallazgos — Módulo 11

1. Tras aislar el requisito, fallaron 2 de los 7 tests funcionales nuevos y las 40 pruebas originales siguieron en verde. De los 6 tests unitarios nuevos, fallaron 2 y pasaron 4.

2. Pasaron S2, S3, S4, S6 y S7. S2, S3 y S6 pueden ser falsos verdes porque la comparación entre Date y string devuelve false incluso cuando la tarea debería estar vencida. S4 pasa correctamente por la validación de fecha nula. S7 demuestra que el PUT devuelve el vencimiento esperado antes y después del aplazamiento. Los tests unitarios confirmaron la incompatibilidad de tipos y la ausencia de validación del estado done.

3. La primera ejecución funcional produjo 5 fallos, 4 de ellos por la serialización de dueDate como timestamp ISO. Refiné las aserciones para aislar el requisito de vencimiento. No pude comprobar la transición completa de S5 porque falla su precondición. No modifiqué la implementación.
