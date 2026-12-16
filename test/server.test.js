import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import net from 'node:net'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { DatabaseSync } from 'node:sqlite'
import { shiftDay, weekStart } from '../src/statistics.js'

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
    const oldDatabase = new DatabaseSync(path.join(directory, 'taichi.sqlite'))
    oldDatabase.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, password_hash TEXT NOT NULL, weight REAL, height REAL);
      CREATE TABLE daily_training (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL, name TEXT NOT NULL, minutes INTEGER NOT NULL)`)
    oldDatabase.close()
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
    assert.equal(registration.data.user.startWeight, 70)
    assert.equal(registration.data.user.birthDate, null)
    assert.equal(registration.data.user.stepGoal, null)
    const calorieProfile = { ...account, birthDate: '1970-06-15', energyFormula: 'female', activityLevel: 'mixed', stepGoal: 5000 }
    assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: { ...calorieProfile, birthDate: '2025-02-29' } })).status, 400)
    assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: { ...calorieProfile, activityLevel: 'unknown' } })).status, 400)
    for (const stepGoal of [0, -1, 1.5, 200001, '5000']) {
      assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: { ...calorieProfile, stepGoal } })).status, 400)
    }
    const profileSaved = await api('/api/profile', { method: 'PUT', cookie, data: calorieProfile })
    assert.equal(profileSaved.data.user.birthDate, '1970-06-15')
    assert.equal(profileSaved.data.user.energyFormula, 'female')
    assert.equal(profileSaved.data.user.activityLevel, 'mixed')
    assert.equal(profileSaved.data.user.stepGoal, 5000)
    const goalDay = (await api('/api/statistics', { cookie })).data.day
    const currentWeek = weekStart(goalDay)
    const previousWeek = shiftDay(currentWeek, -7)
    const goalFixture = new DatabaseSync(path.join(directory, 'taichi.sqlite'))
    try {
      goalFixture.prepare('UPDATE step_goal_history SET week = ? WHERE user_id = ? AND week = ?').run(previousWeek, registration.data.user.id, currentWeek)
    } finally { goalFixture.close() }
    assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: { ...calorieProfile, stepGoal: 6000 } })).status, 200)
    assert.deepEqual((await api('/api/statistics', { cookie })).data.stepGoals, [{ week: previousWeek, goal: 5000 }, { week: currentWeek, goal: 6000 }])
    assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: { ...calorieProfile, stepGoal: null } })).status, 200)
    assert.deepEqual((await api('/api/statistics', { cookie })).data.stepGoals, [{ week: previousWeek, goal: 5000 }, { week: currentWeek, goal: null }])
    assert.equal((await api('/api/profile', { method: 'PUT', cookie, data: calorieProfile })).status, 200)
    assert.equal((await api('/api/statistics')).status, 401)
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
    await api('/api/daily/weight', { method: 'POST', cookie, data: { weight: 72.5 } })
    assert.equal((await api('/api/session', { cookie })).data.user.weight, 72.5)
    assert.equal((await api('/api/daily/training', { method: 'POST', cookie, data: { name: 'Spaziergang', minutes: 25, activity: 'invalid' } })).status, 400)
    const training = await api('/api/daily/training', { method: 'POST', cookie, data: { name: 'Spaziergang', minutes: 25, activity: 'walking' } })
    assert.equal(training.data.training[0].minutes, 25)
    assert.equal(training.data.training[0].activity, 'walking')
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
      const stats = (await api('/api/statistics', { cookie })).data
      assert.deepEqual(stats.weights.map(item => item.weight), [70, 72.5])
      assert.deepEqual(stats.steps.map(item => item.count), [123, 200])
      assert.deepEqual(stats.training.map(item => item.minutes), [10, 25])
      assert.equal(stats.completions.reduce((sum, item) => sum + item.count, 0), 2)
      fixture.prepare('DELETE FROM completions WHERE user_id = ? AND workout = ?').run(registration.data.user.id, 'walking')
      fixture.prepare("INSERT INTO users (name, email, salt, password_hash, weight, height, step_goal) SELECT 'Alt', 'legacy@example.test', salt, password_hash, 80, height, 4000 FROM users WHERE id = ?").run(registration.data.user.id)
    } finally { fixture.close() }
    const second = await api('/api/register', { method: 'POST', data: { name: 'Zweite Person', email: 'other@example.test', password: 'test-password-456' } })
    assert.equal((await api('/api/progress', { cookie: second.cookie })).data.total, 0)
    assert.deepEqual((await api('/api/progress', { cookie: second.cookie })).data.selections, {})
    const secondDaily = (await api('/api/daily', { cookie: second.cookie })).data
    assert.equal(secondDaily.steps, null)
    assert.deepEqual(secondDaily.training, [])
    assert.deepEqual(secondDaily.meals, [])
    assert.deepEqual(secondDaily.goals, [])
    const secondStats = (await api('/api/statistics', { cookie: second.cookie })).data
    assert.deepEqual(secondStats.weights, [])
    assert.deepEqual(secondStats.steps, [])
    assert.deepEqual(secondStats.stepGoals, [])
    assert.deepEqual(secondStats.training, [])
    assert.deepEqual(secondStats.completions, [])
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
    assert.equal(login.data.user.birthDate, '1970-06-15')
    assert.equal(login.data.user.activityLevel, 'mixed')
    assert.equal(login.data.user.stepGoal, 5000)
    assert.deepEqual((await api('/api/statistics', { cookie: login.cookie })).data.stepGoals, [{ week: previousWeek, goal: 5000 }, { week: currentWeek, goal: 5000 }])
    const legacy = await api('/api/login', { method: 'POST', data: { email: 'legacy@example.test', password: account.password } })
    assert.equal(legacy.data.user.startWeight, 80)
    assert.equal(legacy.data.user.startWeightDateUnknown, 1)
    assert.deepEqual((await api('/api/statistics', { cookie: legacy.cookie })).data.stepGoals, [{ week: currentWeek, goal: 4000 }])
    assert.equal((await api('/api/statistics', { cookie: legacy.cookie })).data.weights[0].dateUnknown, 1)
    assert.deepEqual((await api('/api/statistics', { cookie: login.cookie })).data.weights.map(item => item.weight), [70, 72.5])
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
    assert.equal(savedDaily.training[0].activity, 'walking')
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
    assert.equal(updated.data.user.startWeight, 70)
    assert.equal(updated.data.user.height, 172)
    assert.equal(updated.data.user.energyFormula, 'female')
    assert.equal(updated.data.user.stepGoal, 5000)
    const reweighed = await api('/api/profile', { method: 'PUT', cookie: login.cookie, data: { name: 'Test', email: account.email, weight: 69, height: 172 } })
    assert.equal(reweighed.data.user.startWeight, 70)
    assert.deepEqual((await api('/api/statistics', { cookie: login.cookie })).data.weights.map(item => item.weight), [70, 72.5, 69])
    const correction = { name: 'Test', email: account.email, startWeight: 75.5, weight: 69, height: 172 }
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: login.cookie, data: { ...correction, startWeight: 10, weight: 68 } })).status, 400)
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: login.cookie, data: { ...correction, startWeight: null } })).status, 400)
    const corrected = await api('/api/profile', { method: 'PUT', cookie: login.cookie, data: correction })
    assert.equal(corrected.data.user.startWeight, 75.5)
    assert.equal(corrected.data.user.weight, 69)
    assert.deepEqual((await api('/api/statistics', { cookie: login.cookie })).data.weights.map(item => item.weight), [75.5, 72.5, 69])
    const legacyCorrection = await api('/api/profile', { method: 'PUT', cookie: legacy.cookie, data: { name: 'Alt', email: 'legacy@example.test', startWeight: 85, weight: 80, height: 170 } })
    assert.equal(legacyCorrection.data.user.startWeight, 85)
    assert.equal(legacyCorrection.data.user.startWeightDateUnknown, 1)
    assert.equal(legacyCorrection.data.user.weight, 80)
    assert.deepEqual((await api('/api/statistics', { cookie: legacy.cookie })).data.weights.map(item => item.weight), [85, 80])
    const secondLogin = await api('/api/login', { method: 'POST', data: { email: 'other@example.test', password: 'test-password-456' } })
    const secondProfile = { name: 'Zweite Person', email: 'other@example.test', startWeight: 90, weight: 85, height: null }
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeight: null, weight: null, startWeightDate: oldDay } })).status, 400)
    assert.equal((await api('/api/session', { cookie: secondLogin.cookie })).data.user.startWeight, null)
    const initialWeights = await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: secondProfile })
    assert.equal(initialWeights.data.user.startWeight, 90)
    assert.equal(initialWeights.data.user.startWeightDateUnknown, 1)
    assert.equal(initialWeights.data.user.weight, 85)
    assert.deepEqual((await api('/api/statistics', { cookie: secondLogin.cookie })).data.weights.map(item => item.weight), [90, 85])
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: '2025-02-29', weight: 84 } })).status, 400)
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: '9999-12-31' } })).status, 400)
    const dated = await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: oldDay } })
    assert.equal(dated.data.user.startWeightDate, oldDay)
    assert.equal(dated.data.user.startWeightDateUnknown, 0)
    assert.equal(dated.data.user.weight, 85)
    const datedStats = (await api('/api/statistics', { cookie: secondLogin.cookie })).data.weights
    assert.equal(datedStats[0].day, oldDay)
    assert.equal(datedStats[0].dateUnknown, 0)
    assert.equal(datedStats[1].weight, 85)
    const earlierDate = new Date(yesterday)
    earlierDate.setDate(earlierDate.getDate() - 3)
    const earlierDay = `${earlierDate.getFullYear()}-${String(earlierDate.getMonth() + 1).padStart(2, '0')}-${String(earlierDate.getDate()).padStart(2, '0')}`
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: earlierDay } })).data.user.startWeightDate, earlierDay)
    const dateFixture = new DatabaseSync(path.join(directory, 'taichi.sqlite'))
    try { dateFixture.prepare('INSERT INTO weight_entries (user_id, day, weight) VALUES (?, ?, ?)').run(secondLogin.data.user.id, oldDay, 88) } finally { dateFixture.close() }
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: datedStats[1].day, weight: 84 } })).status, 400)
    assert.equal((await api('/api/session', { cookie: secondLogin.cookie })).data.user.weight, 85)
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: '' } })).data.user.startWeightDate, null)
    assert.equal((await api('/api/profile', { method: 'PUT', cookie: secondLogin.cookie, data: { ...secondProfile, startWeightDate: oldDay } })).data.user.startWeightDate, oldDay)
    assert.equal((await api('/api/session', { cookie: legacy.cookie })).data.user.startWeightDate, null)
    for (const program of ['gymnastik', 'krafttraining', 'tanzen', 'calisthenics']) {
      assert.equal((await api('/api/workout-selection', { method: 'PUT', cookie: secondLogin.cookie, data: { program, indices: [0, 4, 14] } })).status, 200)
      for (let step = 0; step < 3; step++) {
        const result = await api('/api/progress', { method: 'POST', cookie: secondLogin.cookie, data: { workout: `${program}-custom-0-4-14`, step } })
        assert.equal(result.status, 200)
        assert.equal(result.data.completed, step === 2)
      }
    }
    assert.equal((await api('/api/session', { cookie: login.cookie })).data.user.startWeight, 75.5)
    await api('/api/logout', { method: 'POST', cookie: login.cookie })
    assert.equal((await api('/api/progress', { cookie: login.cookie })).status, 401)
    await stop()
    await start()
    const reopened = await api('/api/login', { method: 'POST', data: { email: 'other@example.test', password: 'test-password-456' } })
    assert.equal(reopened.data.user.startWeightDate, oldDay)
    assert.equal((await api('/api/statistics', { cookie: reopened.cookie })).data.weights[0].day, oldDay)
    const homeProgress = (await api('/api/progress', { cookie: reopened.cookie })).data
    for (const program of ['gymnastik', 'krafttraining', 'tanzen', 'calisthenics']) {
      assert.deepEqual(homeProgress.selections[program], [0, 4, 14])
      assert.ok(homeProgress.completions.some(item => item.workout === `${program}-custom-0-4-14`))
    }
  } finally {
    await stop()
    rmSync(directory, { recursive: true, force: true })
  }
})
