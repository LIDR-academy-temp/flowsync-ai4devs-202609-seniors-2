import User from '#models/user'
import { DateTime } from 'luxon'
import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import { TaskFactory } from '#database/factories/task_factory'

/**
 * Cuándo una tarea está vencida. Un test por cada Scenario del requisito
 * «Cuándo una tarea está vencida» de `openspec/specs/tasks/spec.md`:
 *
 *   S1 Fecha del día anterior              S5 Darla por hecha la deja de vencer
 *   S2 Vencer hoy todavía no es estar      S6 Una tarea hecha con la fecha pasada
 *      vencida                             S7 Aplazar resuelve el vencimiento
 *   S3 Fecha futura
 *   S4 Sin fecha no se vence nunca
 *
 * La regla: vencida si, y solo si, tiene fecha, esa fecha es ANTERIOR al día de
 * referencia y su estado no es `done`. Las expectativas salen de esa frase y no
 * de lo que hoy haga el código.
 *
 * Todo pasa por HTTP: la tarea se crea con `POST /api/v1/tasks`, la fecha se pone
 * con `PUT /:id/due-date`, el estado con `PATCH /:id/status` y el vencimiento se
 * lee en el `isOverdue` de `GET /:id` (o de la respuesta del `PUT`). El día de
 * referencia es siempre fijo y explícito: nunca se mira el reloj del sistema.
 */
test.group('Tasks | vencimiento', (group) => {
  group.each.setup(() => testUtils.db().withGlobalTransaction())

  const HOY = '2026-08-13'
  const AYER = '2026-08-12'
  const MANANA = '2026-08-14'

  const con = (token: string) => ({ Authorization: `Bearer ${token}` })

  async function persona(client: any) {
    const email = 'ada@example.com'
    const user = await User.create({ fullName: 'Ada Lovelace', email, password: 'secreto123' })
    const login = await client.post('/api/v1/auth/login').json({ email, password: 'secreto123' })
    login.assertStatus(200)

    return { user, token: login.body().data.token as string }
  }

  /** Crea la tarea por la API y devuelve el identificador que la API le ha dado. */
  async function crearTarea(client: any, token: string) {
    const response = await client
      .post('/api/v1/tasks')
      .headers(con(token))
      .json({ title: 'Revisar el informe' })
    response.assertStatus(201)

    return response.body().data.id as number
  }

  const fijarFecha = (client: any, token: string, id: number, dueDate: string | null) =>
    client.put(`/api/v1/tasks/${id}/due-date`).headers(con(token)).json({ dueDate, today: HOY })

  async function cambiarEstado(client: any, token: string, id: number, status: string) {
    const response = await client
      .patch(`/api/v1/tasks/${id}/status`)
      .headers(con(token))
      .json({ status })
    response.assertStatus(200)
  }

  async function consultar(client: any, token: string, id: number) {
    const response = await client.get(`/api/v1/tasks/${id}`).qs({ today: HOY }).headers(con(token))
    response.assertStatus(200)

    return response.body().data
  }

  /** Crea una tarea y le pone fecha por la API; devuelve su identificador. */
  async function tareaConFecha(client: any, token: string, dueDate: string) {
    const id = await crearTarea(client, token)
    const response = await fijarFecha(client, token, id, dueDate)
    response.assertStatus(200)

    return id
  }

  test('S1 | Fecha del día anterior: llega marcada como vencida', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await tareaConFecha(client, token, AYER)

    const tarea = await consultar(client, token, id)

    assert.equal(tarea.status, 'pending')
    assert.strictEqual(tarea.isOverdue, true)
  })

  test('S2 | Vencer hoy todavía no es estar vencida', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await tareaConFecha(client, token, HOY)

    const tarea = await consultar(client, token, id)

    assert.equal(tarea.status, 'pending')
    assert.strictEqual(tarea.isOverdue, false)
  })

  test('S3 | Fecha futura: no llega marcada como vencida', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await tareaConFecha(client, token, MANANA)

    const tarea = await consultar(client, token, id)

    assert.strictEqual(tarea.isOverdue, false)
  })

  test('S4 | Sin fecha no se vence nunca, por antigua que sea', async ({ client, assert }) => {
    const { user, token } = await persona(client)
    // «Creada hace semanas»: la API no deja elegir la fecha de creación, así que la
    // tarea sale de la factory existente con una creación fija, muy anterior a HOY.
    const creadaHaceSemanas = DateTime.fromISO('2026-06-01T09:00:00.000Z')
    const creada = await TaskFactory.merge({ assigneeId: user.id, createdAt: creadaHaceSemanas })
      .apply('pendiente')
      .apply('sinFecha')
      .create()

    const tarea = await consultar(client, token, creada.id)

    assert.equal(tarea.id, creada.id)
    assert.equal(tarea.status, 'pending')
    assert.isNull(tarea.dueDate)
    assert.isBelow(Date.parse(tarea.createdAt), Date.parse(`${HOY}T00:00:00.000Z`))
    assert.strictEqual(tarea.isOverdue, false)
  })

  test('S5 | Darla por hecha la deja de vencer y conserva su fecha', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await tareaConFecha(client, token, AYER)

    // Precondición del WHEN: es una tarea vencida.
    const antes = await consultar(client, token, id)
    assert.strictEqual(antes.isOverdue, true)

    await cambiarEstado(client, token, id, 'done')

    const despues = await consultar(client, token, id)
    assert.equal(despues.status, 'done')
    assert.strictEqual(despues.isOverdue, false)
    // La fecha sigue siendo la misma que antes del cambio.
    assert.equal(despues.dueDate, antes.dueDate)
  })

  test('S6 | Una tarea hecha con la fecha pasada no está vencida', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await crearTarea(client, token)
    await cambiarEstado(client, token, id, 'done')
    const response = await fijarFecha(client, token, id, AYER)
    response.assertStatus(200)

    const tarea = await consultar(client, token, id)

    assert.equal(tarea.status, 'done')
    assert.strictEqual(tarea.isOverdue, false)
  })

  test('S7 | Aplazar resuelve el vencimiento en la misma respuesta', async ({ client, assert }) => {
    const { token } = await persona(client)
    const id = await crearTarea(client, token)

    // Precondición del WHEN: con la fecha de ayer, la tarea está vencida.
    const vencida = await fijarFecha(client, token, id, AYER)
    vencida.assertStatus(200)
    assert.strictEqual(vencida.body().data.isOverdue, true)

    const aplazada = await fijarFecha(client, token, id, MANANA)

    aplazada.assertStatus(200)
    assert.equal(aplazada.body().data.id, id)
    assert.equal(aplazada.body().data.dueDate, MANANA)
    assert.strictEqual(aplazada.body().data.isOverdue, false)
  })
})
