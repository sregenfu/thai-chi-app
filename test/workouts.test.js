import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { durations, getWorkout, programs, selectedWorkout, workouts, workoutTitle } from '../src/workouts.js'

test('each duration provides distinct named movements and keeps the original five-minute IDs', () => {
  for (const program of programs) {
    assert.equal(program.steps.length, program.id === 'chair-yoga' ? 26 : program.id === 'calisthenics' ? 16 : program.defaultRepetitions ? 15 : 30)
    assert.equal(new Set(program.steps.map(step => step.title)).size, program.steps.length)
    assert.ok(program.chinese)
    for (const step of program.steps) {
      assert.ok(step.chinese && step.instruction && step.repeat)
      assert.ok(['Leicht', 'Mittel', 'Schwer'].includes(step.level), `${program.title}: ${step.title} has invalid level`)
    }
    for (const minutes of durations) {
      const id = minutes === 5 ? program.id : `${program.id}-${minutes}`
      const workout = workouts.find(item => item.id === id)
      assert.equal(workout.steps.length, minutes)
      assert.deepEqual(workout.steps, program.steps.slice(0, minutes))
    }
  }
})

test('all cool-down sections avoid heavy difficulty spikes', () => {
  for (const program of programs) {
    const sections = program.sections ?? [{ title: '', start: 0 }]
    const coolDownStart = sections[sections.length - 1].start
    for (const step of program.steps.slice(coolDownStart)) {
      assert.notEqual(step.level, 'Schwer', `${program.title}: ${step.title} should not be heavy in cool-down`)
    }
  }
})

test('chair exercises retain legacy indices and add ordered phases and strength levels', () => {
  const chair = programs.find(program => program.id === 'chair-yoga')
  assert.equal(chair.steps[0].title, 'Fußspitzen anheben')
  assert.equal(chair.steps[14].title, 'Hände zum Herzen')
  assert.deepEqual(chair.sections.map(section => section.start), [0, 5, 22])
  assert.ok(chair.steps.slice(15, 22).some(step => step.level === 'Mittel'))
  assert.ok(chair.steps.slice(15, 22).some(step => step.level === 'Schwer'))
  const workout = selectedWorkout(chair, [0, 15, 21, 22])
  assert.deepEqual(getWorkout(workout.id).steps, [chair.steps[0], chair.steps[15], chair.steps[21], chair.steps[22]])
  assert.equal(selectedWorkout(chair, Array.from({ length: 15 }, (_, index) => index)).id, 'chair-yoga-15')
})

test('Yoga is available as a 30-movement program with gentle warm-up and cool-down sections', () => {
  const yoga = programs.find(program => program.id === 'yoga')
  assert.ok(yoga)
  assert.equal(yoga.steps.length, 30)
  assert.deepEqual(yoga.sections.map(section => section.title), ['Aufwärmen', 'Training', 'Cool Down'])
  assert.deepEqual(yoga.sections.map(section => section.start), [0, 5, 24])
  assert.ok(yoga.steps.slice(0, 5).every(step => step.level === 'Leicht'))
  assert.ok(yoga.steps.slice(5, 24).some(step => step.level === 'Mittel'))
  assert.ok(yoga.steps.slice(5, 24).some(step => step.level === 'Schwer'))
  assert.ok(yoga.steps.slice(24).every(step => step.level === 'Leicht'))
  assert.ok(yoga.steps.filter(step => step.pose.startsWith('floor-')).length >= 20)
  assert.ok(['floor-table', 'floor-child', 'floor-prone', 'floor-supine', 'floor-bridge'].every(pose => yoga.steps.some(step => step.pose === pose)))
  assert.equal(selectedWorkout(yoga, [0, 5, 29]).id, 'yoga-custom-0-5-29')
})

test('tai chi and walking include warmup/training/cool-down sections with all levels', () => {
  for (const id of ['tai-chi', 'walking']) {
    const program = programs.find(item => item.id === id)
    assert.deepEqual(program.sections.map(section => section.title), ['Aufwärmen', 'Training', 'Cool Down'])
    assert.deepEqual(program.sections.map(section => section.start), [0, 5, 24])
    assert.ok(program.steps.some(step => step.level === 'Leicht'))
    assert.ok(program.steps.some(step => step.level === 'Mittel'))
    assert.ok(program.steps.filter(step => step.level === 'Schwer').length > 1)
  }
})

test('custom selections retain their order, identity and duration without changing standard IDs', () => {
  const program = programs.find(item => item.id === 'walking')
  const custom = selectedWorkout(program, [0, 5, 14])
  assert.equal(custom.id, 'walking-custom-0-5-14')
  assert.deepEqual(custom.steps, [program.steps[0], program.steps[5], program.steps[14]])
  assert.equal(custom.minutes, 3)
  assert.equal(workoutTitle(custom.id), 'Tai Chi Walking · 3 Min.')
  assert.deepEqual(getWorkout(custom.id).indices, [0, 5, 14])
  for (const minutes of durations) {
    const indices = Array.from({ length: minutes }, (_, index) => index)
    assert.equal(selectedWorkout(program, indices).id, minutes === 5 ? 'walking' : `walking-${minutes}`)
  }
  assert.equal(selectedWorkout(program, []).id, null)
  assert.equal(selectedWorkout(program, [1, 1]), null)
  assert.equal(selectedWorkout(program, [30]), null)
  assert.equal(getWorkout('walking-custom-05'), null)
  assert.equal(getWorkout('walking-custom-1-0'), null)
})

test('standing and seated exercises specify their simplified movement', () => {
  for (const program of programs) {
    for (const step of program.steps.filter(item => item.pose === 'stand' || item.pose === 'sit')) {
      assert.ok(step.motion, `${program.title}: ${step.title} has no movement`)
    }
  }
})

test('home programs support selection, progress IDs and an adaptable repetition suggestion above six', () => {
  for (const id of ['gymnastik', 'krafttraining', 'tanzen', 'calisthenics']) {
    const program = programs.find(item => item.id === id)
    assert.ok(program)
    assert.ok(program.defaultRepetitions > 6 && program.defaultRepetitions <= 12)
    const workout = selectedWorkout(program, [0, 4, 14])
    assert.equal(workout.minutes, 3)
    assert.deepEqual(getWorkout(workout.id).steps, workout.steps)
    assert.equal(workoutTitle(workout.id), `${program.title} · 3 Min.`)
    assert.deepEqual(program.sections.map(section => section.start), [0, 3, 12])
  }
})

test('Calisthenics has German instructions and a supplied image for every exercise', () => {
  const calisthenics = programs.find(program => program.id === 'calisthenics')
  assert.ok(calisthenics)
  assert.equal(calisthenics.steps.length, 16)
  assert.deepEqual(calisthenics.sections.map(section => section.title), ['Aufwärmen', 'Training', 'Bodenübungen & Ausklang'])
  assert.ok(calisthenics.steps.every(step => step.instruction && step.pose && step.motion))
  assert.equal(new Set(calisthenics.steps.map(step => step.illustration)).size, calisthenics.steps.length)
  for (const step of calisthenics.steps) {
    assert.ok(existsSync(new URL(`../public/calisthenics/${step.illustration}.png`, import.meta.url)), `${step.title} has no illustration file`)
  }
  assert.ok(calisthenics.steps.some(step => step.title === 'Bergsteiger'))
  assert.ok(calisthenics.steps.some(step => step.title === 'Trizeps-Liegestütze'))
})

test('walking, sideways steps and heel taps use different illustrations', () => {
  const dance = programs.find(program => program.id === 'tanzen')
  const illustration = title => dance.steps.find(step => step.title === title)?.pose
  assert.equal(illustration('Im Takt auf der Stelle gehen'), 'walk')
  assert.equal(illustration('Seitlicher Schritt und zurück'), 'side-step')
  assert.equal(illustration('Schritt und Fuß heranstellen'), 'side-step-together')
  assert.equal(illustration('Ferse zum Takt auftippen'), 'heel-tap')
  const cobra = programs.find(program => program.id === 'yoga').steps.find(step => step.title.startsWith('Kobra'))
  assert.equal(cobra.motion, 'cobra')
})

test('strength illustrations use optional dumbbells only for the weight exercises', () => {
  const strength = programs.find(program => program.id === 'krafttraining')
  const illustratedWithWeights = strength.steps.filter(step => step.dumbbells).map(step => step.title)
  assert.deepEqual(illustratedWithWeights, [
    'Bizeps beugen', 'Abwechselnd Bizeps beugen', 'Rudern im Sitzen',
    'Arme nach vorne anheben', 'Seitliches Armheben klein', 'Hanteln seitlich halten',
  ])
  const rowing = selectedWorkout(strength, [5]).steps[0]
  assert.equal(rowing.pose, 'sit-row')
  assert.equal(rowing.motion, 'row')
  assert.equal(rowing.dumbbells, true)
})
