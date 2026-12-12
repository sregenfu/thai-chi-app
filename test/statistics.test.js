import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shiftDay, stepGoalForWeek, stepMonth, stepWeek, weekStart, weeklyWeightChange, weightChartScale } from '../src/statistics.js'

test('weight chart includes the starting weight in its scale even without a dated measurement', () => {
  assert.deepEqual(weightChartScale([{ value: 101.5 }], 110), { min: 101.5, max: 110, startY: 10 })
  assert.deepEqual(weightChartScale([{ value: 110 }], 101.5), { min: 101.5, max: 110, startY: 100 })
  assert.deepEqual(weightChartScale([], 110), { min: 110, max: 110, startY: 55 })
  assert.deepEqual(weightChartScale([{ value: 101.5 }], null), { min: 101.5, max: 101.5, startY: null })
  assert.deepEqual(weightChartScale([], null), { min: 0, max: 0, startY: null })
})

test('step stars distinguish missing data and exclude future days', () => {
  const steps = new Map([['2024-12-30', 4999], ['2024-12-31', 5000], ['2025-01-01', 6000], ['2025-01-02', 9000]])
  assert.equal(weekStart('2025-01-01'), '2024-12-30')
  assert.equal(shiftDay('2024-12-31', 1), '2025-01-01')
  const week = stepWeek('2025-01-01', steps, 5000, '2025-01-01')
  assert.equal(week.achieved, 2)
  assert.equal(week.days[0].achieved, false)
  assert.equal(week.days[1].achieved, true)
  assert.equal(week.days[3].achieved, false)
  assert.equal(week.days[4].count, null)
  assert.equal(stepWeek('2025-01-01', steps, null, '2025-01-01').achieved, 0)
  assert.equal(stepWeek('2025-01-01', steps, 6000, '2025-01-01').achieved, 1)
})

test('month calendar includes complete Monday-to-Sunday weeks across month and year boundaries', () => {
  const steps = new Map([['2024-11-25', 1000], ['2024-12-01', 1000], ['2025-01-01', 1000]])
  const goals = [{ week: '2024-11-25', goal: 1000 }]
  const weeks = stepMonth('2024-12', steps, goals, '2025-01-02')
  assert.equal(weeks.length, 6)
  assert.equal(weeks[0].start, '2024-11-25')
  assert.equal(weeks[0].achieved, 2)
  assert.equal(weeks[5].days[6].day, '2025-01-05')
  assert.equal(weeks[5].achieved, 1)
  assert.equal(stepMonth('2024-02', new Map(), [], '2024-02-29')[4].days[3].day, '2024-02-29')
})

test('weekly goal changes preserve earlier stars and continue until changed or cleared', () => {
  const goals = [{ week: '2025-01-06', goal: 6000 }, { week: '2024-12-30', goal: 5000 }, { week: '2025-01-20', goal: null }]
  const steps = new Map([['2024-12-30', 5500], ['2025-01-06', 5500], ['2025-01-13', 6000], ['2025-01-20', 10000]])
  assert.equal(stepGoalForWeek('2024-12-29', goals), null)
  assert.equal(stepGoalForWeek('2025-01-01', goals), 5000)
  assert.equal(stepGoalForWeek('2025-01-13', goals), 6000)
  assert.equal(stepGoalForWeek('2025-01-27', goals), null)
  const weeks = stepMonth('2025-01', steps, goals, '2025-01-31')
  assert.deepEqual(weeks.map(item => item.achieved), [1, 0, 1, 0, 0])
})

test('weekly weight compares the last dated measurements of adjacent weeks only', () => {
  const weights = [
    { day: '2024-12-29', weight: 99, dateUnknown: 0 },
    { day: '2024-12-31', weight: 100, dateUnknown: 0 },
    { day: '2025-01-05', weight: 99, dateUnknown: 0 },
    { day: '2025-01-02', weight: 95, dateUnknown: 0 },
    { day: '2025-01-07', weight: 98, dateUnknown: 0 },
    { day: '2025-01-12', weight: 97.5, dateUnknown: 0 },
    { day: '2025-01-12', weight: 97, dateUnknown: 0 },
    { day: '2025-01-12', weight: 110, dateUnknown: 1 },
    { day: '2025-01-14', weight: 98, dateUnknown: 0 },
    { day: '2025-01-21', weight: 98, dateUnknown: 0 },
    { day: '2025-02-04', weight: 96, dateUnknown: 0 },
  ]
  const loss = weeklyWeightChange('2025-01-08', weights)
  assert.equal(loss.previous.day, '2025-01-05')
  assert.equal(loss.current.weight, 97)
  assert.equal(loss.difference, -2)
  assert.equal(weeklyWeightChange('2025-01-19', weights).difference, 1)
  assert.equal(weeklyWeightChange('2025-01-22', weights).difference, 0)
  assert.equal(weeklyWeightChange('2025-02-04', weights), null)
})
