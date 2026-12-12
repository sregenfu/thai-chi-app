import http from 'node:http'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getWorkout, programs, selectedWorkout } from './src/workouts.js'
import { foods } from './src/foods.js'
import { activityLevels, ageOn, trainingTypes } from './src/calories.js'
import { weekStart } from './src/statistics.js'

const root = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT || 5190)
const listenHost = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')
const dataDir = process.env.TAICHI_DATA_DIR || path.join(root, 'data')
const configuredHosts = (process.env.ALLOWED_HOSTS || '').split(',').map(host => host.trim().toLowerCase()).filter(Boolean)
const allowedHosts = configuredHosts.length ? configuredHosts : process.env.NODE_ENV === 'production' ? ['*'] : ['127.0.0.1', 'localhost']
mkdirSync(dataDir, { recursive: true })
const db = new DatabaseSync(path.join(dataDir, 'taichi.sqlite'))
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    salt TEXT NOT NULL, password_hash TEXT NOT NULL, weight REAL, height REAL
  );
  CREATE TABLE IF NOT EXISTS progress (
    user_id INTEGER NOT NULL REFERENCES users(id), workout TEXT NOT NULL,
    next_step INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id, workout)
  );
  CREATE TABLE IF NOT EXISTS workout_selections (
    user_id INTEGER NOT NULL REFERENCES users(id), program TEXT NOT NULL,
    selection TEXT NOT NULL, PRIMARY KEY (user_id, program)
  );
  CREATE TABLE IF NOT EXISTS completions (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    workout TEXT NOT NULL, completed_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS daily_steps (
    user_id INTEGER NOT NULL REFERENCES users(id), day TEXT NOT NULL,
    count INTEGER NOT NULL, PRIMARY KEY (user_id, day)
  );
  CREATE TABLE IF NOT EXISTS step_goal_history (
    user_id INTEGER NOT NULL REFERENCES users(id), week TEXT NOT NULL,
    goal INTEGER, PRIMARY KEY (user_id, week)
  );
  CREATE TABLE IF NOT EXISTS daily_training (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    day TEXT NOT NULL, name TEXT NOT NULL, minutes INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS weight_entries (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    day TEXT NOT NULL, weight REAL NOT NULL, date_unknown INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS goals (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL, completed INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS meals (
    id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
    day TEXT NOT NULL, name TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS meal_ingredients (
    id INTEGER PRIMARY KEY, meal_id INTEGER NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
    name TEXT NOT NULL, grams REAL NOT NULL, kcal_per_100 REAL NOT NULL
  );
`)
for (const [table, columns] of Object.entries({
  users: [['birth_date', 'TEXT'], ['energy_formula', 'TEXT'], ['activity_level', 'TEXT'], ['step_goal', 'INTEGER']],
  daily_training: [['activity', 'TEXT']],
})) {
  const existing = new Set(db.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name))
  for (const [name, type] of columns) {
    if (!existing.has(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`)
  }
}
db.prepare(`INSERT INTO weight_entries (user_id, day, weight, date_unknown)
  SELECT id, ?, weight, 1 FROM users
  WHERE weight IS NOT NULL AND NOT EXISTS (SELECT 1 FROM weight_entries WHERE user_id = users.id)`).run(today().day)
db.prepare(`INSERT INTO step_goal_history (user_id, week, goal)
  SELECT id, ?, step_goal FROM users
  WHERE step_goal IS NOT NULL AND NOT EXISTS (SELECT 1 FROM step_goal_history WHERE user_id = users.id)`).run(weekStart(today().day))
const sessions = new Map()
const sessionLifetime = 12 * 60 * 60 * 1000

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

function respond(res, status, value, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers })
  res.end(JSON.stringify(value))
}

async function body(req) {
  let text = ''
  for await (const chunk of req) {
    text += chunk
    if (text.length > 16384) throw new HttpError(413, 'Die Anfrage ist zu groß.')
  }
  let value
  try { value = JSON.parse(text) } catch { throw new HttpError(400, 'Ungültige Anfrage.') }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new HttpError(400, 'Ungültige Anfrage.')
  return value
}

function userFromRequest(req) {
  const token = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith('taichi_session='))?.slice('taichi_session='.length)
  const session = sessions.get(token)
  if (!session) return null
  if (session.expires <= Date.now()) { sessions.delete(token); return null }
  return userById(session.userId)
}

function userById(id) {
  return db.prepare(`SELECT id, name, email, weight, height, birth_date AS birthDate, step_goal AS stepGoal,
    energy_formula AS energyFormula, activity_level AS activityLevel,
    (SELECT weight FROM weight_entries WHERE user_id = users.id ORDER BY id LIMIT 1) AS startWeight,
    (SELECT CASE WHEN date_unknown = 0 THEN day ELSE NULL END FROM weight_entries WHERE user_id = users.id ORDER BY id LIMIT 1) AS startWeightDate,
    (SELECT date_unknown FROM weight_entries WHERE user_id = users.id ORDER BY id LIMIT 1) AS startWeightDateUnknown
    FROM users WHERE id = ?`).get(id) || null
}

function recordWeight(userId, weight) {
  if (weight !== null) db.prepare('INSERT INTO weight_entries (user_id, day, weight) VALUES (?, ?, ?)').run(userId, today().day, weight)
}

function updateWeight(user, weight) {
  if (weight === user.weight) return
  db.prepare('UPDATE users SET weight = ? WHERE id = ?').run(weight, user.id)
  recordWeight(user.id, weight)
}

function createSession(res, user) {
  const token = randomBytes(32).toString('hex')
  sessions.set(token, { userId: user.id, expires: Date.now() + sessionLifetime })
  respond(res, 200, { user }, { 'Set-Cookie': `taichi_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionLifetime / 1000}` })
}

function validateProfile(input) {
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  if (!name || name.length > 80) throw new HttpError(400, 'Bitte gib einen Namen mit höchstens 80 Zeichen ein.')
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Bitte gib eine gültige E-Mail-Adresse ein.')
  function number(value, min, max, label) {
    if (value === '' || value === null || value === undefined) return null
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) throw new HttpError(400, `Bitte gib ${label} gültig ein.`)
    return value
  }
  return { name, email, weight: number(input.weight, 20, 500, 'das Gewicht in kg'), height: number(input.height, 80, 250, 'die Größe in cm') }
}

function requireUser(req) {
  const user = userFromRequest(req)
  if (!user) throw new HttpError(401, 'Bitte melde dich erneut an.')
  return user
}

function isAllowedHost(hostHeader) {
  const [hostname] = String(hostHeader || '').toLowerCase().split(':')
  return allowedHosts.includes('*') || allowedHosts.includes(hostname)
}

function progressFor(userId) {
  return {
    steps: Object.fromEntries(db.prepare('SELECT workout, next_step FROM progress WHERE user_id = ?').all(userId).map(row => [row.workout, row.next_step])),
    selections: Object.fromEntries(db.prepare('SELECT program, selection FROM workout_selections WHERE user_id = ?').all(userId).map(row => [row.program, JSON.parse(row.selection)])),
    completions: db.prepare('SELECT workout, completed_at AS completedAt FROM completions WHERE user_id = ? ORDER BY id DESC LIMIT 100').all(userId),
    total: db.prepare('SELECT COUNT(*) AS count FROM completions WHERE user_id = ?').get(userId).count,
  }
}

function today() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return { day, start: start.toISOString(), end: end.toISOString() }
}

function dailyFor(user) {
  const { day, start, end } = today()
  const meals = db.prepare('SELECT id, name FROM meals WHERE user_id = ? AND day = ? ORDER BY id DESC').all(user.id, day)
  const ingredients = db.prepare('SELECT name, grams, kcal_per_100 AS kcalPer100 FROM meal_ingredients WHERE meal_id = ? ORDER BY id')
  return {
    day,
    steps: db.prepare('SELECT count FROM daily_steps WHERE user_id = ? AND day = ?').get(user.id, day)?.count ?? null,
    weight: db.prepare('SELECT weight FROM users WHERE id = ?').get(user.id).weight,
    training: db.prepare('SELECT id, name, minutes, activity FROM daily_training WHERE user_id = ? AND day = ? ORDER BY id DESC').all(user.id, day),
    workouts: db.prepare('SELECT workout, completed_at AS completedAt FROM completions WHERE user_id = ? AND completed_at >= ? AND completed_at < ? ORDER BY id DESC').all(user.id, start, end),
    goals: db.prepare('SELECT id, title, completed FROM goals WHERE user_id = ? ORDER BY id DESC').all(user.id).map(goal => ({ ...goal, completed: Boolean(goal.completed) })),
    meals: meals.map(meal => {
      const items = ingredients.all(meal.id)
      return { ...meal, ingredients: items, kcal: items.reduce((sum, item) => sum + item.grams * item.kcalPer100 / 100, 0) }
    }),
  }
}

function statisticsFor(userId) {
  const weights = db.prepare('SELECT day, weight, date_unknown AS dateUnknown FROM weight_entries WHERE user_id = ? ORDER BY id').all(userId)
  const steps = db.prepare('SELECT day, count FROM daily_steps WHERE user_id = ? ORDER BY day').all(userId)
  const stepGoals = db.prepare('SELECT week, goal FROM step_goal_history WHERE user_id = ? ORDER BY week').all(userId)
  const training = db.prepare('SELECT day, SUM(minutes) AS minutes FROM daily_training WHERE user_id = ? GROUP BY day ORDER BY day').all(userId)
  const completions = db.prepare("SELECT date(completed_at, 'localtime') AS day, COUNT(*) AS count FROM completions WHERE user_id = ? GROUP BY day ORDER BY day").all(userId)
  return { day: today().day, weights, steps, stepGoals, training, completions }
}

function text(value, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > 100) throw new HttpError(400, `Bitte ${label} mit höchstens 100 Zeichen eingeben.`)
  return value.trim()
}

function boundedNumber(value, min, max, label, integer = false) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) throw new HttpError(400, `Bitte ${label} gültig eingeben.`)
  return value
}

function mealItems(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 20) throw new HttpError(400, 'Bitte 1 bis 20 Zutaten eingeben.')
  return input.map(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new HttpError(400, 'Ungültige Zutat.')
    const grams = boundedNumber(item.grams, 0.1, 10000, 'die Menge in Gramm')
    if (item.foodId === 'custom') {
      return { name: text(item.name, 'einen Lebensmittelnamen'), grams, kcalPer100: boundedNumber(item.kcalPer100, 0, 1000, 'kcal pro 100 g') }
    }
    const food = foods.find(food => food.id === item.foodId)
    if (!food) throw new HttpError(400, 'Das gewählte Lebensmittel ist nicht verfügbar.')
    return { name: food.name, grams, kcalPer100: food.kcal * 100 / food.portion }
  })
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png' }
const server = http.createServer(async (req, res) => {
  try {
    const host = req.headers.host || ''
    if (!isAllowedHost(host)) throw new HttpError(403, 'Ungültiger Host.')
    if (req.method !== 'GET') {
      const origin = req.headers.origin
      if (origin !== `http://${host}` && origin !== `https://${host}`) throw new HttpError(403, 'Ungültiger Ursprung.')
    }
    const url = new URL(req.url, `http://${host}`)
    if (url.pathname === '/api/session' && req.method === 'GET') return respond(res, 200, { user: userFromRequest(req) })
    if (url.pathname === '/api/register' && req.method === 'POST') {
      const input = await body(req)
      const profile = validateProfile(input)
      if (typeof input.password !== 'string' || input.password.length < 10 || input.password.length > 256) throw new HttpError(400, 'Das Passwort muss 10 bis 256 Zeichen lang sein.')
      if (db.prepare('SELECT id FROM users WHERE email = ?').get(profile.email)) throw new HttpError(409, 'Für diese E-Mail-Adresse gibt es bereits ein Konto.')
      const salt = randomBytes(16).toString('hex')
      const hash = scryptSync(input.password, salt, 64).toString('hex')
      db.exec('BEGIN')
      let id
      try {
        const result = db.prepare('INSERT INTO users (name, email, salt, password_hash, weight, height) VALUES (?, ?, ?, ?, ?, ?)').run(profile.name, profile.email, salt, hash, profile.weight, profile.height)
        id = Number(result.lastInsertRowid)
        recordWeight(id, profile.weight)
        db.exec('COMMIT')
      } catch (error) { db.exec('ROLLBACK'); throw error }
      return createSession(res, userById(id))
    }
    if (url.pathname === '/api/login' && req.method === 'POST') {
      const input = await body(req)
      if (typeof input.email !== 'string' || typeof input.password !== 'string' || input.password.length > 256) throw new HttpError(400, 'Bitte gib E-Mail und Passwort ein.')
      const record = db.prepare('SELECT * FROM users WHERE email = ?').get(input.email.trim().toLowerCase())
      if (!record || !timingSafeEqual(scryptSync(input.password, record.salt, 64), Buffer.from(record.password_hash, 'hex'))) throw new HttpError(401, 'E-Mail oder Passwort ist falsch.')
      return createSession(res, userById(record.id))
    }
    if (url.pathname === '/api/logout' && req.method === 'POST') {
      const token = (req.headers.cookie || '').split(';').map(part => part.trim()).find(part => part.startsWith('taichi_session='))?.slice('taichi_session='.length)
      sessions.delete(token)
      return respond(res, 200, { ok: true }, { 'Set-Cookie': 'taichi_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' })
    }
    if (url.pathname === '/api/profile' && req.method === 'PUT') {
      const user = requireUser(req)
      const input = await body(req)
      const profile = validateProfile(input)
      const birthDate = input.birthDate === undefined ? user.birthDate : input.birthDate === '' ? null : input.birthDate
      if (birthDate !== null) {
        const date = typeof birthDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? new Date(`${birthDate}T00:00:00Z`) : new Date(NaN)
        const age = Number.isNaN(date.getTime()) ? null : ageOn(birthDate, today().day)
        if (age === null || date.toISOString().slice(0, 10) !== birthDate || age < 18 || age > 120) throw new HttpError(400, 'Bitte gib ein gültiges Geburtsdatum für Erwachsene zwischen 18 und 120 Jahren ein.')
      }
      const energyFormula = input.energyFormula === undefined ? user.energyFormula : input.energyFormula === '' ? null : input.energyFormula
      if (energyFormula !== null && !['female', 'male'].includes(energyFormula)) throw new HttpError(400, 'Bitte wähle eine gültige Formel für den Ruheumsatz.')
      const activityLevel = input.activityLevel === undefined ? user.activityLevel : input.activityLevel === '' ? null : input.activityLevel
      if (activityLevel !== null && !activityLevels.some(level => level.id === activityLevel)) throw new HttpError(400, 'Bitte wähle ein gültiges Aktivitätsniveau.')
      const stepGoal = input.stepGoal === undefined ? user.stepGoal : input.stepGoal === '' || input.stepGoal === null
        ? null : boundedNumber(input.stepGoal, 1, 200000, 'das Tagesschrittziel', true)
      const startWeight = input.startWeight === undefined ? user.startWeight
        : input.startWeight === null || input.startWeight === '' ? null
          : boundedNumber(input.startWeight, 20, 500, 'das Startgewicht in kg')
      const startWeightDate = input.startWeightDate === '' ? null : input.startWeightDate
      if (startWeightDate !== undefined && startWeightDate !== null) {
        const date = typeof startWeightDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(startWeightDate) ? new Date(`${startWeightDate}T00:00:00Z`) : new Date(NaN)
        if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== startWeightDate || startWeightDate > today().day) throw new HttpError(400, 'Bitte gib ein gültiges Startdatum ein, das nicht in der Zukunft liegt.')
      }
      if (user.startWeight !== null && startWeight === null) throw new HttpError(400, 'Das Startgewicht kann nicht entfernt werden, solange ein Gewichtsverlauf vorhanden ist.')
      const other = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(profile.email, user.id)
      if (other) throw new HttpError(409, 'Für diese E-Mail-Adresse gibt es bereits ein Konto.')
      db.exec('BEGIN')
      try {
        if (startWeight !== null && startWeight !== user.startWeight) {
          const first = db.prepare('SELECT id FROM weight_entries WHERE user_id = ? ORDER BY id LIMIT 1').get(user.id)
          if (first) {
            const count = db.prepare('SELECT COUNT(*) AS count FROM weight_entries WHERE user_id = ?').get(user.id).count
            db.prepare('UPDATE weight_entries SET weight = ? WHERE id = ? AND user_id = ?').run(startWeight, first.id, user.id)
            if (count === 1 && profile.weight === user.weight && user.weight !== null && startWeight !== user.weight) recordWeight(user.id, user.weight)
          } else {
            db.prepare('INSERT INTO weight_entries (user_id, day, weight, date_unknown) VALUES (?, ?, ?, 1)').run(user.id, today().day, startWeight)
          }
        }
        updateWeight(user, profile.weight)
        if (startWeightDate !== undefined && (startWeightDate !== null || user.startWeight !== null)) {
          const first = db.prepare('SELECT id FROM weight_entries WHERE user_id = ? ORDER BY id LIMIT 1').get(user.id)
          if (!first && startWeightDate !== null) throw new HttpError(400, 'Bitte gib für das Startdatum auch ein Gewicht ein.')
          if (first) {
            const earlier = startWeightDate !== null && db.prepare('SELECT 1 FROM weight_entries WHERE user_id = ? AND id != ? AND date_unknown = 0 AND day < ? LIMIT 1').get(user.id, first.id, startWeightDate)
            if (earlier) throw new HttpError(400, 'Das Startdatum darf nicht nach einer anderen Gewichtsmessung liegen.')
            db.prepare('UPDATE weight_entries SET day = ?, date_unknown = ? WHERE id = ? AND user_id = ?').run(startWeightDate ?? today().day, startWeightDate === null ? 1 : 0, first.id, user.id)
          }
        }
        db.prepare('UPDATE users SET name = ?, email = ?, height = ?, birth_date = ?, energy_formula = ?, activity_level = ?, step_goal = ? WHERE id = ?')
          .run(profile.name, profile.email, profile.height, birthDate, energyFormula, activityLevel, stepGoal, user.id)
        if (stepGoal !== user.stepGoal) {
          db.prepare(`INSERT INTO step_goal_history (user_id, week, goal) VALUES (?, ?, ?)
            ON CONFLICT(user_id, week) DO UPDATE SET goal = excluded.goal`).run(user.id, weekStart(today().day), stepGoal)
        }
        db.exec('COMMIT')
      } catch (error) { db.exec('ROLLBACK'); throw error }
      return respond(res, 200, { user: userById(user.id) })
    }
    if (url.pathname === '/api/progress' && req.method === 'GET') return respond(res, 200, progressFor(requireUser(req).id))
    if (url.pathname === '/api/statistics' && req.method === 'GET') return respond(res, 200, statisticsFor(requireUser(req).id))
    if (url.pathname === '/api/workout-selection' && req.method === 'PUT') {
      const user = requireUser(req)
      const input = await body(req)
      const program = programs.find(item => item.id === input.program)
      const workout = selectedWorkout(program, input.indices)
      if (!workout) throw new HttpError(400, 'Ungültige Übungsauswahl.')
      db.prepare('INSERT INTO workout_selections (user_id, program, selection) VALUES (?, ?, ?) ON CONFLICT(user_id, program) DO UPDATE SET selection = excluded.selection').run(user.id, program.id, JSON.stringify(workout.indices))
      return respond(res, 200, { program: program.id, indices: workout.indices })
    }
    if (url.pathname === '/api/progress' && req.method === 'POST') {
      const user = requireUser(req)
      const input = await body(req)
      const workout = getWorkout(input.workout)
      if (!workout || !Number.isInteger(input.step)) throw new HttpError(400, 'Ungültiger Übungsschritt.')
      const current = db.prepare('SELECT next_step FROM progress WHERE user_id = ? AND workout = ?').get(user.id, workout.id)?.next_step ?? 0
      if (input.step !== current) throw new HttpError(409, 'Der Übungsstand hat sich geändert. Bitte lade die Seite neu.')
      const completed = current === workout.steps.length - 1
      db.exec('BEGIN')
      try {
        db.prepare('INSERT INTO progress (user_id, workout, next_step) VALUES (?, ?, ?) ON CONFLICT(user_id, workout) DO UPDATE SET next_step = excluded.next_step').run(user.id, workout.id, completed ? 0 : current + 1)
        if (completed) db.prepare('INSERT INTO completions (user_id, workout, completed_at) VALUES (?, ?, ?)').run(user.id, workout.id, new Date().toISOString())
        db.exec('COMMIT')
      } catch (error) { db.exec('ROLLBACK'); throw error }
      return respond(res, 200, { ...progressFor(user.id), completed })
    }
    if (url.pathname === '/api/daily' && req.method === 'GET') return respond(res, 200, dailyFor(requireUser(req)))
    const dailyAction = url.pathname.match(/^\/api\/daily\/(steps|training|weight|goals|meals)(?:\/(\d+))?$/)
    if (dailyAction) {
      const user = requireUser(req)
      const [, kind, rawId] = dailyAction
      const id = rawId ? Number(rawId) : null
      if (rawId && (!Number.isSafeInteger(id) || id < 1)) throw new HttpError(400, 'Ungültige Eintragsnummer.')
      const { day } = today()
      if (req.method === 'POST' && !id) {
        const input = await body(req)
        if (kind === 'steps') {
          const count = boundedNumber(input.count, 0, 200000, 'die Schrittzahl', true)
          db.prepare('INSERT INTO daily_steps (user_id, day, count) VALUES (?, ?, ?) ON CONFLICT(user_id, day) DO UPDATE SET count = excluded.count').run(user.id, day, count)
        } else if (kind === 'weight') {
          const weight = boundedNumber(input.weight, 20, 500, 'das Gewicht in kg')
          db.exec('BEGIN')
          try { updateWeight(user, weight); db.exec('COMMIT') } catch (error) { db.exec('ROLLBACK'); throw error }
        } else if (kind === 'training') {
          const name = text(input.name, 'einen Trainingsnamen')
          const minutes = boundedNumber(input.minutes, 1, 1440, 'die Trainingsdauer in Minuten', true)
          const activity = input.activity === undefined || input.activity === '' || input.activity === null ? null : input.activity
          if (activity !== null && !trainingTypes.some(type => type.id === activity)) throw new HttpError(400, 'Bitte wähle eine gültige Trainingsart.')
          db.prepare('INSERT INTO daily_training (user_id, day, name, minutes, activity) VALUES (?, ?, ?, ?, ?)').run(user.id, day, name, minutes, activity)
        } else if (kind === 'goals') {
          db.prepare('INSERT INTO goals (user_id, title) VALUES (?, ?)').run(user.id, text(input.title, 'ein Ziel'))
        } else {
          const name = text(input.name, 'einen Mahlzeitnamen')
          const items = mealItems(input.ingredients)
          db.exec('BEGIN')
          try {
            const meal = db.prepare('INSERT INTO meals (user_id, day, name) VALUES (?, ?, ?)').run(user.id, day, name)
            const insert = db.prepare('INSERT INTO meal_ingredients (meal_id, name, grams, kcal_per_100) VALUES (?, ?, ?, ?)')
            for (const item of items) insert.run(meal.lastInsertRowid, item.name, item.grams, item.kcalPer100)
            db.exec('COMMIT')
          } catch (error) { db.exec('ROLLBACK'); throw error }
        }
        return respond(res, 200, { ...dailyFor(user), ...(kind === 'weight' ? { user: userById(user.id) } : {}) })
      }
      if (req.method === 'PATCH' && kind === 'goals' && id) {
        const input = await body(req)
        if (typeof input.completed !== 'boolean') throw new HttpError(400, 'Ungültiger Zielstatus.')
        const result = db.prepare('UPDATE goals SET completed = ? WHERE id = ? AND user_id = ?').run(input.completed ? 1 : 0, id, user.id)
        if (!result.changes) throw new HttpError(404, 'Ziel nicht gefunden.')
        return respond(res, 200, dailyFor(user))
      }
      if (req.method === 'DELETE' && id && ['training', 'goals', 'meals'].includes(kind)) {
        const table = { training: 'daily_training', goals: 'goals', meals: 'meals' }[kind]
        const result = db.prepare(`DELETE FROM ${table} WHERE id = ? AND user_id = ?`).run(id, user.id)
        if (!result.changes) throw new HttpError(404, 'Eintrag nicht gefunden.')
        return respond(res, 200, dailyFor(user))
      }
      throw new HttpError(404, 'Nicht gefunden.')
    }
    if (req.method === 'GET' && !url.pathname.startsWith('/api/')) {
      const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '')
      const target = path.resolve(root, 'dist', relative)
      const base = path.join(root, 'dist')
      if (!target.startsWith(base + path.sep)) throw new HttpError(403, 'Ungültiger Pfad.')
      let contents
      try { contents = readFileSync(target) } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'EISDIR') throw new HttpError(404, 'Datei nicht gefunden. Bitte zuerst npm run build ausführen.')
        throw error
      }
      res.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' })
      return res.end(contents)
    }
    throw new HttpError(404, 'Nicht gefunden.')
  } catch (error) {
    if (!(error instanceof HttpError)) console.error(error)
    respond(res, error.status || 500, { error: error instanceof HttpError ? error.message : 'Ein interner Fehler ist aufgetreten.' })
  }
})

server.listen(port, listenHost, () => console.log(`Still & Stark läuft auf ${listenHost}:${port}`))
process.on('SIGTERM', () => server.close(() => db.close()))
process.on('SIGINT', () => server.close(() => db.close()))
