export function weightChartScale(recorded, startWeight) {
  const values = recorded.map(item => item.value)
  if (startWeight !== null) values.push(startWeight)
  if (!values.length) return { min: 0, max: 0, startY: null }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const startY = startWeight === null ? null : max === min ? 55 : 100 - (startWeight - min) / (max - min) * 90
  return { min, max, startY }
}

function localDate(day) {
  const [year, month, date] = day.split('-').map(Number)
  return new Date(year, month - 1, date, 12)
}

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function shiftDay(day, offset) {
  const date = localDate(day)
  date.setDate(date.getDate() + offset)
  return dateKey(date)
}

export function weekStart(day) {
  const date = localDate(day)
  return shiftDay(day, -((date.getDay() + 6) % 7))
}

export function stepGoalForWeek(day, goals) {
  const start = weekStart(day)
  let latest = null
  for (const item of goals) {
    if (item.week <= start && (latest === null || item.week > latest.week)) latest = item
  }
  return latest === null ? null : latest.goal
}

export function stepWeek(day, steps, goal, today) {
  const start = weekStart(day)
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDay(start, index)
    const count = steps.get(date) ?? null
    return { day: date, count, achieved: goal !== null && count !== null && date <= today && count >= goal }
  })
  return { start, days, goal, achieved: days.filter(item => item.achieved).length }
}

export function stepMonth(month, steps, goals, today) {
  const [year, monthNumber] = month.split('-').map(Number)
  const last = dateKey(new Date(year, monthNumber, 0, 12))
  const first = `${month}-01`
  const weeks = []
  for (let day = weekStart(first); day <= last; day = shiftDay(day, 7)) {
    weeks.push(stepWeek(day, steps, stepGoalForWeek(day, goals), today))
  }
  return weeks
}

export function weeklyWeightChange(day, weights) {
  const start = weekStart(day)
  function lastWeight(from, until) {
    return weights.reduce((last, item) => {
      if (item.dateUnknown || item.day < from || item.day >= until) return last
      return last === null || item.day >= last.day ? item : last
    }, null)
  }
  const previous = lastWeight(shiftDay(start, -7), start)
  const current = lastWeight(start, shiftDay(start, 7))
  if (previous === null || current === null) return null
  return { previous, current, difference: Math.round((current.weight - previous.weight) * 10) / 10 }
}
