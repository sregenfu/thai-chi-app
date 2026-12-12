import { foods } from './foods.js'
import { getWorkout, programs, selectedWorkout } from './workouts.js'
import { activityLevels, trainingTypes } from './calories.js'
import { weekStart } from './statistics.js'

const storageKey = 'still-and-stark-v1'

function localDay() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

function load() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey))
    if (value && typeof value === 'object') return value
  } catch {}
  return null
}

function initialState() {
  return {
    profile: { name: 'Mein Profil', email: null, weight: null, height: null, birthDate: null, energyFormula: null, activityLevel: null, stepGoal: null, startWeight: null, startWeightDate: null, startWeightDateUnknown: false },
    progress: { steps: {}, selections: {}, completions: [], total: 0 },
    weights: [],
    dailySteps: {},
    stepGoals: [],
    training: [],
    goals: [],
    meals: {},
  }
}

let state = load() || initialState()

function save() {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

function numberValue(value, min, max, label, integer = false) {
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) {
    throw new Error(`Bitte ${label} gültig eingeben.`)
  }
  return number
}

function user() {
  return { ...state.profile }
}

function progress() {
  return { ...state.progress, completions: [...state.progress.completions], selections: { ...state.progress.selections }, steps: { ...state.progress.steps } }
}

function statistics() {
  const day = localDay()
  const trainingByDay = new Map()
  for (const item of state.training) {
    trainingByDay.set(item.day, (trainingByDay.get(item.day) || 0) + item.minutes)
  }
  const completionsByDay = new Map()
  for (const item of state.progress.completions) {
    const dayOfCompletion = item.completedAt.slice(0, 10)
    completionsByDay.set(dayOfCompletion, (completionsByDay.get(dayOfCompletion) || 0) + 1)
  }
  return {
    day,
    weights: state.weights.map(item => ({ day: item.day, weight: item.weight, dateUnknown: item.dateUnknown })),
    steps: Object.entries(state.dailySteps).map(([day, count]) => ({ day, count })).sort((a, b) => a.day.localeCompare(b.day)),
    stepGoals: [...state.stepGoals].sort((a, b) => a.week.localeCompare(b.week)),
    training: [...trainingByDay].map(([day, minutes]) => ({ day, minutes })).sort((a, b) => a.day.localeCompare(b.day)),
    completions: [...completionsByDay].map(([day, count]) => ({ day, count })).sort((a, b) => a.day.localeCompare(b.day)),
  }
}

function daily() {
  const day = localDay()
  const meals = (state.meals[day] || []).map(meal => ({
    ...meal,
    kcal: meal.ingredients.reduce((sum, item) => sum + item.grams * item.kcalPer100 / 100, 0),
  }))
  return {
    day,
    steps: state.dailySteps[day] ?? null,
    weight: state.profile.weight,
    training: state.training.filter(item => item.day === day),
    workouts: state.progress.completions.filter(item => item.completedAt.slice(0, 10) === day),
    goals: state.goals.map(item => ({ ...item })),
    meals,
    user: user(),
  }
}

function recordWeight(weight) {
  if (weight === null) return
  const day = localDay()
  const index = state.weights.findIndex(item => item.day === day)
  if (index >= 0) state.weights[index] = { day, weight, dateUnknown: false }
  else state.weights.push({ day, weight, dateUnknown: false })
}

function parseBody(options) {
  return options?.body ? JSON.parse(options.body) : {}
}

export async function localRequest(url, options = {}) {
  const parsed = new URL(url, 'http://local')
  const input = parseBody(options)
  try {
    if (parsed.pathname === '/api/session' && (!options.method || options.method === 'GET')) return { user: user() }
    if (parsed.pathname === '/api/progress' && (!options.method || options.method === 'GET')) return progress()
    if (parsed.pathname === '/api/statistics' && (!options.method || options.method === 'GET')) return statistics()
    if (parsed.pathname === '/api/profile' && options.method === 'PUT') {
      const name = typeof input.name === 'string' ? input.name.trim() : ''
      if (!name || name.length > 80) throw new Error('Bitte gib einen Namen mit höchstens 80 Zeichen ein.')
      const weight = input.weight === '' || input.weight == null ? null : numberValue(input.weight, 20, 500, 'das Gewicht in kg')
      const height = input.height === '' || input.height == null ? null : numberValue(input.height, 80, 250, 'die Größe in cm')
      const stepGoal = input.stepGoal === '' || input.stepGoal == null ? null : numberValue(input.stepGoal, 1, 200000, 'das Tagesschrittziel', true)
      const startWeight = input.startWeight === '' || input.startWeight == null ? null : numberValue(input.startWeight, 20, 500, 'das Startgewicht in kg')
      const birthDate = input.birthDate === '' ? null : input.birthDate
      const energyFormula = input.energyFormula === '' ? null : input.energyFormula
      const activityLevel = input.activityLevel === '' ? null : input.activityLevel
      if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) throw new Error('Bitte gib ein gültiges Geburtsdatum ein.')
      if (energyFormula && !['female', 'male'].includes(energyFormula)) throw new Error('Bitte wähle eine gültige Formel für den Ruheumsatz.')
      if (activityLevel && !activityLevels.some(level => level.id === activityLevel)) throw new Error('Bitte wähle ein gültiges Aktivitätsniveau.')
      if (state.profile.startWeight !== null && startWeight === null) throw new Error('Das Startgewicht kann nicht entfernt werden, solange ein Gewichtsverlauf vorhanden ist.')
      const previousStart = state.profile.startWeight
      state.profile = { ...state.profile, name, weight, height, birthDate, energyFormula, activityLevel, stepGoal, startWeight, startWeightDate: input.startWeightDate || null }
      if (startWeight !== null && previousStart !== startWeight) {
        if (state.weights.length) state.weights[0] = { ...state.weights[0], weight: startWeight }
        else state.weights.push({ day: localDay(), weight: startWeight, dateUnknown: true })
      }
      if (weight !== null) recordWeight(weight)
      if (stepGoal !== null) {
        const week = weekStart(localDay())
        const index = state.stepGoals.findIndex(item => item.week === week)
        if (index >= 0) state.stepGoals[index].goal = stepGoal
        else state.stepGoals.push({ week, goal: stepGoal })
      } else {
        const week = weekStart(localDay())
        const index = state.stepGoals.findIndex(item => item.week === week)
        if (index >= 0) state.stepGoals[index].goal = null
        else state.stepGoals.push({ week, goal: null })
      }
      save()
      return { user: user() }
    }
    if (parsed.pathname === '/api/workout-selection' && options.method === 'PUT') {
      const program = programs.find(item => item.id === input.program)
      const workout = selectedWorkout(program, input.indices)
      if (!workout) throw new Error('Ungültige Übungsauswahl.')
      state.progress.selections[program.id] = workout.indices
      save()
      return { program: program.id, indices: workout.indices }
    }
    if (parsed.pathname === '/api/progress' && options.method === 'POST') {
      const workout = getWorkout(input.workout)
      if (!workout || !Number.isInteger(input.step)) throw new Error('Ungültiger Übungsschritt.')
      const current = state.progress.steps[workout.id] ?? 0
      if (input.step !== current) throw new Error('Der Übungsstand hat sich geändert.')
      const completed = current === workout.steps.length - 1
      state.progress.steps[workout.id] = completed ? 0 : current + 1
      if (completed) {
        state.progress.completions.unshift({ workout: workout.id, completedAt: new Date().toISOString() })
        state.progress.total = state.progress.completions.length
      }
      save()
      return { ...progress(), completed }
    }
    if (parsed.pathname === '/api/daily' && (!options.method || options.method === 'GET')) return daily()
    if (parsed.pathname === '/api/daily/steps' && options.method === 'POST') {
      state.dailySteps[localDay()] = numberValue(input.count, 0, 200000, 'die Schrittzahl', true)
      save()
      return daily()
    }
    if (parsed.pathname === '/api/daily/weight' && options.method === 'POST') {
      const weight = numberValue(input.weight, 20, 500, 'das Gewicht in kg')
      state.profile.weight = weight
      recordWeight(weight)
      save()
      return daily()
    }
    if (parsed.pathname === '/api/daily/training' && options.method === 'POST') {
      const name = typeof input.name === 'string' ? input.name.trim() : ''
      if (!name || name.length > 100) throw new Error('Bitte einen Trainingsnamen mit höchstens 100 Zeichen eingeben.')
      const minutes = numberValue(input.minutes, 1, 1440, 'die Trainingsdauer in Minuten', true)
      if (input.activity && !trainingTypes.some(type => type.id === input.activity)) throw new Error('Bitte wähle eine gültige Trainingsart.')
      state.training.unshift({ id: Date.now(), day: localDay(), name, minutes, activity: input.activity || null })
      save()
      return daily()
    }
    if (parsed.pathname === '/api/daily/goals' && options.method === 'POST') {
      const title = typeof input.title === 'string' ? input.title.trim() : ''
      if (!title || title.length > 100) throw new Error('Bitte ein Ziel mit höchstens 100 Zeichen eingeben.')
      state.goals.unshift({ id: Date.now(), title, completed: false })
      save()
      return daily()
    }
    const goalMatch = parsed.pathname.match(/^\/api\/daily\/goals\/(\d+)$/)
    if (goalMatch && options.method === 'PATCH') {
      const goal = state.goals.find(item => item.id === Number(goalMatch[1]))
      if (!goal) throw new Error('Ziel nicht gefunden.')
      goal.completed = Boolean(input.completed)
      save()
      return daily()
    }
    if (goalMatch && options.method === 'DELETE') {
      state.goals = state.goals.filter(item => item.id !== Number(goalMatch[1]))
      save()
      return daily()
    }
    if (parsed.pathname === '/api/daily/meals' && options.method === 'POST') {
      const name = typeof input.name === 'string' ? input.name.trim() : ''
      if (!name || name.length > 100) throw new Error('Bitte einen Mahlzeitnamen mit höchstens 100 Zeichen eingeben.')
      if (!Array.isArray(input.ingredients) || input.ingredients.length < 1 || input.ingredients.length > 20) throw new Error('Bitte 1 bis 20 Zutaten eingeben.')
      const ingredients = input.ingredients.map(item => {
        const grams = numberValue(item.grams, 0.1, 10000, 'die Menge in Gramm')
        if (item.foodId === 'custom') {
          const customName = typeof item.name === 'string' ? item.name.trim() : ''
          if (!customName || customName.length > 100) throw new Error('Bitte einen Lebensmittelnamen eingeben.')
          return { name: customName, grams, kcalPer100: numberValue(item.kcalPer100, 0, 1000, 'kcal pro 100 g') }
        }
        const food = foods.find(foodItem => foodItem.id === item.foodId)
        if (!food) throw new Error('Das gewählte Lebensmittel ist nicht verfügbar.')
        return { name: food.name, grams, kcalPer100: food.kcal * 100 / food.portion }
      })
      const day = localDay()
      state.meals[day] ||= []
      state.meals[day].unshift({ id: Date.now(), name, ingredients })
      save()
      return daily()
    }
    const mealMatch = parsed.pathname.match(/^\/api\/daily\/meals\/(\d+)$/)
    if (mealMatch && options.method === 'DELETE') {
      const id = Number(mealMatch[1])
      const day = localDay()
      state.meals[day] = (state.meals[day] || []).filter(item => item.id !== id)
      save()
      return daily()
    }
    const trainingMatch = parsed.pathname.match(/^\/api\/daily\/training\/(\d+)$/)
    if (trainingMatch && options.method === 'DELETE') {
      state.training = state.training.filter(item => item.id !== Number(trainingMatch[1]))
      save()
      return daily()
    }
    throw new Error('Nicht gefunden.')
  } catch (error) {
    throw error instanceof Error ? error : new Error('Ein Fehler ist aufgetreten.')
  }
}
