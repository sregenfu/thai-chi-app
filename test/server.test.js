import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'

async function availablePort() {
  const listener = net.createServer()
  listener.listen(0, '127.0.0.1')
  await once(listener, 'listening')
  const port = listener.address().port
  await new Promise(resolve => listener.close(resolve))
  return port
}

test('local accounts isolate saved steps, completed workouts and profile data', async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'taichi-test-'))
  const port = await availablePort()
  const base = `http://127.0.0.1:${port}`
  let child
  let output = ''
  async function start() {
    child = spawn(process.execPath, ['server.js'], { cwd: process.cwd(), env: { ...process.env, PORT: String(port), TAICHI_DATA_DIR: directory }, stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.on('data', chunk => { output += chunk })
    child.stderr.on('data', chunk => { output += chunk })
    for (let i = 0; i < 100; i++) {
      if (child.exitCode !== null) throw new Error(`Server exited: ${output}`)
      try { if ((await fetch(`${base}/api/session`)).ok) return } catch { await new Promise(resolve => setTimeout(resolve, 50)) }
    }
    throw new Error(`Server did not start: ${output}`)
  }
  async function stop() {
    if (child && child.exitCode === null) {
      const exited = once(child, 'exit')
      child.kill()
      await exited
    }
  }
  async function api(endpoint, { method = 'GET', data, cookie, origin = base } = {}) {
    const response = await fetch(`${base}${endpoint}`, {
      method,
      headers: { ...(method !== 'GET' ? { Origin: origin } : {}), ...(data ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
      ...(data ? { body: JSON.stringify(data) } : {}),
    })
    return { status: response.status, cookie: response.headers.get('set-cookie')?.split(';')[0], data: await response.json() }
  }
  try {
    await start()
    assert.equal((await api('/api/progress')).status, 401)
    assert.equal((await api('/api/register', { method: 'POST', origin: 'http://example.test', data: {} })).status, 403)
    const invalidBody = await fetch(`${base}/api/register`, { method: 'POST', headers: { Origin: base, 'Content-Type': 'application/json' }, body: 'null' })
    assert.equal(invalidBody.status, 400)
    const account = { name: 'Testperson', email: 'test@example.test', password: 'test-password-123', weight: 70, height: 170 }
    assert.equal((await api('/api/register', { method: 'POST', data: { ...account, password: 'short' } })).status, 400)
    const registration = await api('/api/register', { method: 'POST', data: account })
    assert.equal(registration.status, 200)
    const cookie = registration.cookie
    assert.equal((await api('/api/login', { method: 'POST', data: { email: account.email, password: 'incorrect' } })).status, 401)
    assert.equal((await api('/api/progress', { method: 'POST', cookie, data: { workout: 'tai-chi', step: 1 } })).status, 409)
    for (let step = 0; step < 5; step++) {
      const result = await api('/api/progress', { method: 'POST', cookie, data: { workout: 'tai-chi', step } })
      assert.equal(result.status, 200)
      assert.equal(result.data.completed, step === 4)
    }
    assert.equal((await api('/api/progress', { cookie })).data.total, 1)
    assert.equal((await api('/api/progress', { method: 'POST', cookie, data: { workout: 'walking', step: 0 } })).data.steps.walking, 1)
    assert.equal((await api('/api/workout-selection', { method: 'PUT', cookie, data: { program: 'walking', indices: [1, 1] } })).status, 400)
    assert.equal((await api('/api/workout-selection', { method: 'PUT', cookie, data: { program: 'walking', indices: [0, 5, 14] } })).status, 200)
    assert.equal((await api('/api/progress', { method: 'POST', cookie, data: { workout: 'walking-custom-0-5-14', step: 0 } })).data.steps['walking-custom-0-5-14'], 1)
    assert.equal((await api('/api/progress', { method: 'POST', cookie, data: { workout: 'walking-custom-1-0', step: 0 } })).status, 400)
    assert.equal((await api('/api/workout-selection', { method: 'PUT', cookie, data: { program: 'chair-yoga', indices: [0, 15, 22] } })).status, 200)
    assert.equal((await api('/api/progress', { method: 'POST', cookie, data: { workout: 'chair-yoga-custom-0-15-22', step: 0 } })).data.steps['chair-yoga-custom-0-15-22'], 1)
    assert.equal((await api('/api/daily')).status, 401)
    assert.equal((await api('/api/daily/steps', { method: 'POST', cookie, data: { count: -1 } })).status, 400)
    assert.equal((await api('/api/daily/steps', { method: 'POST', cookie, data: { count: 100 } })).data.steps, 100)
    assert.equal((await api('/api/daily/steps', { method: 'POST', cookie, data: { count: 200 } })).data.steps, 200)
    assert.equal((await api('/api/daily/weight', { method: 'POST', cookie, data: { weight: 72.5 } })).data.weight, 72.5)
    assert.equal((await api('/api/session', { cookie })).data.user.weight, 72.5)
    const training = await api('/api/daily/training', { method: 'POST', cookie, data: { name: 'Spaziergang', minutes: 25 } })
    assert.equal(training.data.training[0].minutes, 25)
    assert.equal(training.data.workouts.length, 1)
    const goal = await api('/api/daily/goals', { method: 'POST', cookie, data: { title: 'Eine Übung' } })
    const goalId = goal.data.goals[0].id
    assert.equal((await api(`/api/daily/goals/${goalId}`, { method: 'PATCH', cookie, data: { completed: true } })).data.goals[0].completed, true)
    const badMeal = await api('/api/daily/meals', { method: 'POST', cookie, data: { name: 'Test', ingredients: [{ foodId: 'missing', grams: 100 }] } })
    assert.equal(badMeal.status, 400)
    const meal = await api('/api/daily/meals', { method: 'POST', cookie, data: { name: 'Frühstück', ingredients: [{ foodId: 'apple', grams: 150 }, { foodId: 'egg', grams: 60 }, { foodId: 'custom', name: 'Eigenes', grams: 50, kcalPer100: 200 }] } })
    assert.equal(meal.status, 200)
    assert.equal(meal.data.meals.length, 1)
    assert.equal(meal.data.meals[0].kcal, 258)
    assert.equal(meal.data.meals[0].ingredients.length, 3)
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 2)
    const oldDay = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`
    const fixture = new DatabaseSync(path.join(directory, 'taichi.sqlite'))
    try {
      fixture.prepare('INSERT INTO daily_steps (user_id, day, count) VALUES (?, ?, ?)').run(registration.data.user.id, oldDay, 123)
      fixture.prepare('INSERT INTO daily_training (user_id, day, name, minutes) VALUES (?, ?, ?, ?)').run(registration.data.user.id, oldDay, 'Früheres Training', 10)
      fixture.prepare('INSERT INTO meals (user_id, day, name) VALUES (?, ?, ?)').run(registration.data.user.id, oldDay, 'Frühere Mahlzeit')
      fixture.prepare('INSERT INTO completions (user_id, workout, completed_at) VALUES (?, ?, ?)').run(registration.data.user.id, 'walking', yesterday.toISOString())
      const todays = (await api('/api/daily', { cookie })).data
      assert.equal(todays.steps, 200)
      assert.equal(todays.training.length, 1)
      assert.equal(todays.meals.length, 1)
      assert.equal(todays.workouts.length, 1)
      fixture.prepare('DELETE FROM completions WHERE user_id = ? AND workout = ?').run(registration.data.user.id, 'walking')
    } finally { fixture.close() }
    const second = await api('/api/register', { method: 'POST', data: { name: 'Zweite Person', email: 'other@example.test', password: 'test-password-456' } })
    assert.equal((await api('/api/progress', { cookie: second.cookie })).data.total, 0)
    assert.deepEqual((await api('/api/progress', { cookie: second.cookie })).data.selections, {})
    const secondDaily = (await api('/api/daily', { cookie: second.cookie })).data
    assert.equal(secondDaily.steps, null)
    assert.deepEqual(secondDaily.training, [])
    assert.deepEqual(secondDaily.meals, [])
    assert.deepEqual(secondDaily.goals, [])
    assert.equal((await api(`/api/daily/goals/${goalId}`, { method: 'DELETE', cookie: second.cookie })).status, 404)
    assert.equal((await api(`/api/daily/meals/${meal.data.meals[0].id}`, { method: 'DELETE', cookie: second.cookie })).status, 404)
    assert.equal((await api('/api/progress', { method: 'POST', cookie: second.cookie, data: { workout: 'tai-chi-20', step: 0 } })).status, 400)
    for (const minutes of [10, 15]) {
      for (let step = 0; step < minutes; step++) {
        const result = await api('/api/progress', { method: 'POST', cookie: second.cookie, data: { workout: `tai-chi-${minutes}`, step } })
        assert.equal(result.status, 200)
        assert.equal(result.data.completed, step === minutes - 1)
      }
    }
    const longer = (await api('/api/progress', { cookie: second.cookie })).data
    assert.equal(longer.total, 2)
    assert.deepEqual(longer.completions.map(item => item.workout), ['tai-chi-15', 'tai-chi-10'])
    assert.equal(longer.steps['tai-chi-10'], 0)
    assert.equal(longer.steps['tai-chi-15'], 0)
    assert.equal((await api('/api/progress', { cookie })).data.total, 1)
    await stop()
    await start()
    assert.equal((await api('/api/session', { cookie })).data.user, null)
    const login = await api('/api/login', { method: 'POST', data: { email: account.email, password: account.password } })
    assert.equal(login.status, 200)
    const saved = (await api('/api/progress', { cookie: login.cookie })).data
    assert.equal(saved.total, 1)
    assert.equal(saved.steps.walking, 1)
    assert.deepEqual(saved.selections.walking, [0, 5, 14])
    assert.equal(saved.steps['walking-custom-0-5-14'], 1)
    assert.deepEqual(saved.selections['chair-yoga'], [0, 15, 22])
    assert.equal(saved.steps['chair-yoga-custom-0-15-22'], 1)
    assert.equal(saved.completions[0].workout, 'tai-chi')
    const savedDaily = (await api('/api/daily', { cookie: login.cookie })).data
    assert.equal(savedDaily.steps, 200)
    assert.equal(savedDaily.weight, 72.5)
    assert.equal(savedDaily.training[0].name, 'Spaziergang')
    assert.equal(savedDaily.goals[0].completed, true)
    assert.equal(savedDaily.meals[0].kcal, 258)
    assert.equal((await api('/api/progress', { method: 'POST', cookie: login.cookie, data: { workout: 'walking-custom-0-5-14', step: 1 } })).data.completed, false)
    assert.equal((await api('/api/progress', { method: 'POST', cookie: login.cookie, data: { workout: 'walking-custom-0-5-14', step: 2 } })).data.completed, true)
    assert.equal((await api('/api/progress', { method: 'POST', cookie: login.cookie, data: { workout: 'chair-yoga-custom-0-15-22', step: 1 } })).data.completed, false)
    assert.equal((await api('/api/progress', { method: 'POST', cookie: login.cookie, data: { workout: 'chair-yoga-custom-0-15-22', step: 2 } })).data.completed, true)
    assert.equal((await api('/api/progress', { cookie: login.cookie })).data.steps.walking, 1)
    assert.equal((await api('/api/workout-selection', { method: 'PUT', cookie: login.cookie, data: { program: 'walking', indices: [] } })).status, 200)
    assert.deepEqual((await api('/api/progress', { cookie: login.cookie })).data.selections.walking, [])
    assert.equal((await api(`/api/daily/meals/${savedDaily.meals[0].id}`, { method: 'DELETE', cookie: login.cookie })).data.meals.length, 0)
    assert.equal((await api(`/api/daily/training/${savedDaily.training[0].id}`, { method: 'DELETE', cookie: login.cookie })).data.training.length, 0)
    assert.equal((await api(`/api/daily/goals/${goalId}`, { method: 'DELETE', cookie: login.cookie })).data.goals.length, 0)
    const updated = await api('/api/profile', { method: 'PUT', cookie: login.cookie, data: { name: 'Test', email: account.email, weight: null, height: 172 } })
    assert.equal(updated.data.user.weight, null)
    assert.equal(updated.data.user.height, 172)
    await api('/api/logout', { method: 'POST', cookie: login.cookie })
    assert.equal((await api('/api/progress', { cookie: login.cookie })).status, 401)
  } finally {
    await stop()
    rmSync(directory, { recursive: true, force: true })
  }
})
