import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STEP_DURATION_MS, formatTime, remainingTime } from '../src/timer.js'

test('a step counts down for exactly 60 seconds and never below zero', () => {
  const start = 10_000
  const deadline = start + STEP_DURATION_MS
  assert.equal(formatTime(remainingTime(deadline, start)), '01:00')
  assert.equal(formatTime(remainingTime(deadline, start + 59_000)), '00:01')
  assert.equal(remainingTime(deadline, start + 59_999), 1)
  assert.equal(formatTime(remainingTime(deadline, start + 60_000)), '00:00')
  assert.equal(remainingTime(deadline, start + 90_000), 0)
})

test('a paused remainder can resume without counting paused time', () => {
  const remaining = remainingTime(60_000, 20_000)
  const resumedAt = 100_000
  assert.equal(remainingTime(resumedAt + remaining, resumedAt + 10_000), 30_000)
  assert.equal(formatTime(125_000), '02:05')
})
