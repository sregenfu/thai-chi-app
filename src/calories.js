import { getWorkout } from './workouts.js'

export const activityLevels = [
  { id: 'sitting', label: 'Hauptsächlich sitzend', factor: 1.2 },
  { id: 'mixed', label: 'Sitzen und Bewegung gemischt', factor: 1.55 },
  { id: 'active', label: 'Viel Bewegung', factor: 1.75 },
]

export const trainingTypes = [
  { id: 'tai-chi', label: 'Tai Chi', met: 3.3 },
  { id: 'walking', label: 'Langsames Gehen', met: 2.8 },
  { id: 'chair-yoga', label: 'Übungen im Sitzen', met: 2.5 },
  { id: 'yoga', label: 'Sanftes Yoga', met: 2.3 },
  { id: 'gymnastik', label: 'Leichte Gymnastik', met: 2.8 },
  { id: 'krafttraining', label: 'Krafttraining', met: 3.5 },
  { id: 'calisthenics', label: 'Calisthenics', met: 3.8 },
  { id: 'tanzen', label: 'Tanzen', met: 3.5 },
]

export function ageOn(birthDate, day) {
  if (!birthDate || !day) return null
  const [year, month, date] = birthDate.split('-').map(Number)
  const [todayYear, todayMonth, todayDate] = day.split('-').map(Number)
  return todayYear - year - (todayMonth < month || (todayMonth === month && todayDate < date) ? 1 : 0)
}

export function restingCalories(user, day) {
  const age = ageOn(user.birthDate, day)
  if (!user.weight || !user.height || age === null || !['female', 'male'].includes(user.energyFormula)) return null
  const result = 10 * user.weight + 6.25 * user.height - 5 * age + (user.energyFormula === 'female' ? -161 : 5)
  return result > 0 ? result : null
}

export function extraCalories(weight, minutes, met) {
  return (met - 1) * weight * minutes / 60
}

export function dailyCalories(user, daily) {
  const resting = restingCalories(user, daily.day)
  const factor = activityLevels.find(level => level.id === user.activityLevel)?.factor
  const base = resting !== null && factor ? resting * factor : null
  const weight = user.weight
  const steps = weight && daily.steps !== null ? extraCalories(weight, daily.steps / 100, 3) : null
  const training = daily.training.map(item => {
    const type = trainingTypes.find(entry => entry.id === item.activity)
    return weight && type ? extraCalories(weight, item.minutes, type.met) : null
  })
  const workouts = daily.workouts.map(item => {
    const workout = getWorkout(item.workout)
    const type = workout && trainingTypes.find(entry => entry.id === workout.programId)
    return weight && workout && type ? extraCalories(weight, workout.minutes, type.met) : null
  })
  const food = daily.meals.reduce((sum, item) => sum + item.kcal, 0)
  const total = base === null ? null : base + (steps ?? 0)
    + training.reduce((sum, value) => sum + (value ?? 0), 0)
    + workouts.reduce((sum, value) => sum + (value ?? 0), 0)
  return { resting, base, steps, training, workouts, food, total, balance: total === null ? null : total - food }
}
