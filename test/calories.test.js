import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ageOn, dailyCalories, extraCalories, restingCalories } from '../src/calories.js'

test('resting estimate changes on the birthday and requires explicit profile inputs', () => {
  const user = { weight: 70, height: 170, birthDate: '1990-06-15', energyFormula: 'female' }
  assert.equal(ageOn(user.birthDate, '2025-06-14'), 34)
  assert.equal(ageOn(user.birthDate, '2025-06-15'), 35)
  assert.equal(restingCalories(user, '2025-06-15'), 1426.5)
  assert.equal(restingCalories({ ...user, energyFormula: 'male' }, '2025-06-15'), 1592.5)
  assert.equal(restingCalories({ ...user, energyFormula: null }, '2025-06-15'), null)
  assert.equal(restingCalories({ ...user, weight: null }, '2025-06-15'), null)
})

test('daily balance adds estimated steps and activities and subtracts recorded food', () => {
  const user = { weight: 70, height: 170, birthDate: '1990-06-15', energyFormula: 'female', activityLevel: 'sitting' }
  const daily = {
    day: '2025-06-15', steps: 6000, meals: [{ kcal: 500 }],
    training: [{ minutes: 60, activity: 'walking' }, { minutes: 20, activity: null }],
    workouts: [{ workout: 'tai-chi' }],
  }
  const result = dailyCalories(user, daily)
  assert.equal(result.base, 1711.8)
  assert.equal(result.steps, 140)
  assert.ok(Math.abs(result.training[0] - 126) < 1e-10)
  assert.equal(result.training[1], null)
  assert.ok(Math.abs(result.workouts[0] - extraCalories(70, 5, 3.3)) < 1e-10)
  assert.ok(Math.abs(result.balance - (1711.8 + 140 + 126 + 13.416666666666666 - 500)) < 1e-10)
  assert.equal(dailyCalories({ ...user, activityLevel: null }, daily).balance, null)
  assert.equal(dailyCalories(user, { ...daily, steps: null }).steps, null)
  assert.equal(dailyCalories(user, { ...daily, workouts: [{ workout: 'unknown' }] }).workouts[0], null)
  assert.ok(Math.abs(dailyCalories(user, { ...daily, workouts: [{ workout: 'calisthenics' }] }).workouts[0] - extraCalories(70, 5, 3.8)) < 1e-10)
})
