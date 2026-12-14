# Prompts

---

## Prompt 1

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Actúa como Senior Software Engineer especializado en Spec-Driven Development, Test-Driven Development y Contract Testing.

OBJETIVO

Implementa exclusivamente la Parte A del ejercicio del Módulo 11 de FlowSync.

FUENTE DE VERDAD

Lee el Requirement "Cuándo una tarea está vencida" de openspec/specs/tasks/spec.md. La especificación determina el comportamiento esperado, no la implementación actual.

Antes de escribir los tests, analiza las convenciones, mecanismos de autenticación, fixtures y estrategias de aislamiento existentes en backend/tests/functional/.

ALCANCE

Crea un único archivo de pruebas funcionales que cubra, mediante peticiones HTTP reales, exactamente los siete Scenarios del Requirement:

1. Fecha del día anterior.
2. Vencer hoy todavía no es estar vencida.
3. Fecha futura.
4. Sin fecha no se vence nunca.
5. Darla por hecha la deja de vencer.
6. Una tarea hecha con la fecha pasada.
7. Aplazar resuelve el vencimiento.

RESTRICCIONES OBLIGATORIAS

- Solo puedes crear o modificar archivos dentro de backend/tests/.
- No modifiques modelos, controladores, transformers, rutas, configuración, dependencias ni especificaciones.
- No implementes todavía pruebas unitarias.
- No corrijas ningún defecto de la implementación.
- No adaptes las expectativas de los tests al comportamiento incorrecto del código existente.
- Comprueba el campo isOverdue en el cuerpo de las respuestas HTTP mediante aserciones booleanas estrictas.
- Utiliza fechas deterministas: today=2026-08-13, fecha anterior=2026-08-12 y fecha futura=2026-08-14.
- Proporciona explícitamente el parámetro today en las peticiones que informen del vencimiento.
- No utilices el reloj del sistema.
- Sigue los mecanismos de aislamiento existentes.
- No utilices identificadores hardcodeados.
- Utiliza los identificadores devueltos durante la creación de las tareas.
- En el escenario 4, establece una fecha de creación antigua y determinista mediante los mecanismos de fixtures existentes, si es necesario.
- En el escenario 5, comprueba también que la fecha de vencimiento permanece intacta.
- En el escenario 7, comprueba isOverdue en la propia respuesta HTTP del cambio de fecha.
- No simules mediante mocks el comportamiento que se pretende validar.
- No deshabilites ni modifiques las pruebas existentes.
- No crees ramas, commits ni realices push.
- No ejecutes todavía la suite de pruebas. La ejecución se realizará por separado para conservar la evidencia completa.

CRITERIOS DE ACEPTACIÓN

- Un único archivo nuevo de pruebas funcionales.
- Siete casos trazables a los siete Scenarios de OpenSpec.
- Aserciones derivadas del contrato, independientes de los defectos de implementación.
- Pruebas deterministas, aisladas y reproducibles.
- Ningún cambio en la implementación.

ENTREGABLE

Al terminar, informa:
1. Archivo creado.
2. Correspondencia entre cada Scenario y su test.
3. Estrategia de aislamiento utilizada.
4. Supuestos o dificultades encontradas.
5. Archivos modificados.

Detente después de crear las pruebas y presentar el informe. No intentes conseguir que los tests pasen modificando la implementación.
```

---

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

````
cat >> prompts.md <<'EOF'

---

## Prompt 2

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
La primera ejecución de las pruebas funcionales produjo 42 casos aprobados y 5 fallidos. Las 40 pruebas originales permanecen en verde.

Los escenarios S1, S2, S3 y S6 fallan porque dueDate se serializa como un timestamp ISO en lugar de AAAA-MM-DD. Esto impide alcanzar las aserciones de isOverdue.

S5 falla porque isOverdue devuelve false cuando debería devolver true, antes de cambiar el estado a done.

S4 y S7 pasan.

Refina exclusivamente backend/tests/functional/tasks/overdue.spec.ts para aislar el comportamiento del Requirement "Cuándo una tarea está vencida".

- Elimina de S1, S2, S3 y S6 las aserciones sobre el formato exacto de dueDate, porque corresponden a otro Requirement.
- En S5 conserva la comprobación de que la fecha permanece intacta antes y después del cambio de estado, sin exigir un formato de serialización concreto.
- Conserva las precondiciones de vencimiento en S5 y S7.
- Conserva las aserciones estrictas de isOverdue.
- Mantén los siete escenarios, las fechas deterministas y el aislamiento existente.
- No modifiques S4 ni S7.
- No modifiques la implementación, configuración, especificaciones ni dependencias.
- No cambies ningún valor esperado de isOverdue.
- No ejecutes las pruebas.
- No realices commits ni push.

El objetivo no es conseguir pruebas verdes, sino evitar que un defecto ajeno al Requirement enmascare el comportamiento que queremos evaluar.

Al finalizar, informa exactamente qué aserciones modificaste y por qué.
```
EOF
````

---

## Prompt 3

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Sí. Aplica ahora los cambios descritos exclusivamente en backend/tests/functional/tasks/overdue.spec.ts.

Conserva las siete pruebas, las precondiciones y todas las aserciones de isOverdue. No modifiques la implementación ni prompts.md. No ejecutes las pruebas, no hagas commits ni push.

Al finalizar, muestra un resumen de los cambios realizados
```

---

## Prompt 4

**Modelo:** Opus 5.5
**Herramienta:** Claude Code

```
Actúa como Senior Software Engineer especializado en Unit Testing, TDD y Spec-Driven Development.OBJETIVOImplementa exclusivamente la Parte B del ejercicio del Módulo 11 de FlowSync.FUENTE DE VERDAD- Requirement "Cuándo una tarea está vencida" de openspec/specs/tasks/spec.md.
- Parte B del README.md.
- Método isOverdueOn de backend/app/models/task.ts.
Analiza también TaskSchema, el tipo declarado de dueDate y la configuración existente de Japa para pruebas unitarias.ALCANCECrea backend/tests/unit/ y un único archivo de pruebas unitarias para isOverdueOn.Implementa exactamente seis casos:1. Fecha anterior al día de referencia y tarea pendiente: true.
2. Fecha exactamente igual al día de referencia: false.
3. Fecha posterior al día de referencia: false.
4. Tarea sin fecha de vencimiento: false.
5. Tarea en estado done con fecha anterior al día de referencia: false.
6. Una misma fecha anterior representada como texto y como objeto de fecha debe producir true en ambos casos.
Utiliza fechas deterministas:- Día de referencia: 2026-08-13.
- Fecha anterior: 2026-08-12.
- Fecha posterior: 2026-08-14.
RESTRICCIONES OBLIGATORIAS- Instancia el modelo Task en memoria y llama directamente a isOverdueOn.
- No guardes registros ni realices consultas a la base de datos.
- No utilices peticiones HTTP, servidor, mocks ni el reloj del sistema.
- Para el sexto caso, identifica el tipo de objeto de fecha que realmente puede recibir el modelo.
- Si existe una incompatibilidad entre el tipo declarado y el tipo recibido en tiempo de ejecución, documéntala y utiliza una conversión de tipos explícita, limitada exclusivamente al test.
- No conviertas el objeto de fecha a texto antes de llamar al método, porque ocultaría el posible defecto.
- En el sexto caso, verifica tanto la igualdad de comportamiento como el resultado esperado true para ambas representaciones.
- Utiliza aserciones booleanas estrictas.
- No modifiques la implementación bajo ninguna circunstancia.
- No adaptes los resultados esperados al comportamiento actual del código.
- No modifiques las pruebas funcionales existentes.
- Solo puedes crear archivos dentro de backend/tests/unit/.
- No modifiques prompts.md.
- No ejecutes todavía las pruebas.
- No crees ramas, commits ni realices push.
ENTREGABLEInforma del archivo creado, los seis casos implementados, los tipos de datos utilizados, las decisiones técnicas y cualquier dificultad encontrada.Detente después de crear las pruebas. Los defectos descubiertos deberán permanecer sin corregir.
```
