import Task, { type TaskStatus } from '#models/task'
import { test } from '@japa/runner'

/**
 * La regla de «vencida», sola: `Task#isOverdueOn`, sin servidor, sin base de datos
 * y sin reloj. Cubre el requisito «Cuándo una tarea está vencida» de
 * `openspec/specs/tasks/spec.md`:
 *
 *   vencida ⇔ tiene fecha  ∧  fecha < día de referencia  ∧  estado ≠ done
 *
 * Los cinco primeros casos son los bordes de esa frase. El sexto no sale de la spec:
 * comprueba que la regla dé lo mismo reciba la fecha como texto o como objeto de
 * fecha, porque el tipo declarado y el que llega de la base no coinciden (ver abajo).
 *
 * Las tareas se instancian en memoria y nunca se guardan: no hay `save`, ni `create`,
 * ni consulta alguna.
 */
test.group('Task#isOverdueOn', () => {
  const HOY = '2026-08-13'
  const AYER = '2026-08-12'
  const MANANA = '2026-08-14'

  /** Una tarea en memoria, sin persistir. */
  function tarea(status: TaskStatus, dueDate: string | null): Task {
    const task = new Task()
    task.title = 'Revisar el informe'
    task.status = status
    task.dueDate = dueDate
    return task
  }

  test('1 | fecha anterior al día de referencia y sin hacer: vencida', ({ assert }) => {
    assert.strictEqual(tarea('pending', AYER).isOverdueOn(HOY), true)
  })

  test('2 | fecha exactamente igual al día de referencia: no vencida', ({ assert }) => {
    assert.strictEqual(tarea('pending', HOY).isOverdueOn(HOY), false)
  })

  test('3 | fecha posterior al día de referencia: no vencida', ({ assert }) => {
    assert.strictEqual(tarea('pending', MANANA).isOverdueOn(HOY), false)
  })

  test('4 | sin fecha de vencimiento: no vencida', ({ assert }) => {
    assert.strictEqual(tarea('pending', null).isOverdueOn(HOY), false)
  })

  test('5 | hecha con la fecha anterior al día de referencia: no vencida', ({ assert }) => {
    assert.strictEqual(tarea('done', AYER).isOverdueOn(HOY), false)
  })

  /**
   * El tipo declarado de `dueDate` es `string | null` (regla `due_date` de
   * `database/schema_rules.ts`, que fija el `tsType` del esquema generado). Pero esa
   * regla solo cambia el tipo de TypeScript: la columna es `date` en PostgreSQL y no
   * hay ningún `setTypeParser` en el proyecto, así que el driver `pg` la entrega como
   * un `Date` nativo de JavaScript a medianoche **local** (`new Date(año, mes, día)`),
   * y el `@column()` sin `consume` no lo transforma. Ese `Date` es lo que tiene la
   * tarea cuando se lee de la base.
   *
   * Para reproducirlo sin base de datos, el `Date` se construye igual que lo haría el
   * driver y se asigna con un cast explícito (`as unknown as string`), limitado a este
   * test. No se convierte a texto antes de llamar al método: eso ocultaría justo lo
   * que se quiere comprobar.
   */
  test('6 | la misma fecha anterior, como texto o como Date, está vencida igual', ({ assert }) => {
    const comoTexto = tarea('pending', AYER)

    const comoObjeto = tarea('pending', null)
    // 12 de agosto de 2026 a medianoche local, como lo construye `pg` para un `date`.
    // El mes de `Date` empieza en 0: 7 es agosto.
    const ayerComoDate = new Date(2026, 7, 12)
    comoObjeto.dueDate = ayerComoDate as unknown as string

    const resultadoTexto = comoTexto.isOverdueOn(HOY)
    const resultadoObjeto = comoObjeto.isOverdueOn(HOY)

    assert.strictEqual(resultadoTexto, true)
    assert.strictEqual(resultadoObjeto, true)
    assert.strictEqual(resultadoObjeto, resultadoTexto)
  })
})
