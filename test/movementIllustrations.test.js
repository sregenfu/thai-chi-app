import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { programs } from '../src/workouts.js'
import { movementIllustrationFor } from '../src/movementIllustrations.js'

test('every non-calisthenics movement maps to an available transparent illustration', () => {
  for (const program of programs.filter(item => item.id !== 'calisthenics')) {
    for (const step of program.steps) {
      const illustration = movementIllustrationFor(step)
      assert.ok(
        existsSync(new URL(`../public/${illustration}.png`, import.meta.url)),
        `${program.title}: ${step.title} has no illustration at ${illustration}.png`,
      )
    }
  }
})

test('related standing motions reuse the same illustration', () => {
  assert.equal(
    movementIllustrationFor({ pose: 'stand', motion: 'shoulders' }),
    movementIllustrationFor({ pose: 'stand', motion: 'wrists' }),
  )
})
