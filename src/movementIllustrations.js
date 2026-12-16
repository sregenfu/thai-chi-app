const weightedIllustrations = {
  'stand|hold': 'movement-figures/dumbbell-hold',
  'lift|': 'movement-figures/dumbbell-front-raise',
  'lateral-raise|': 'movement-figures/dumbbell-lateral-raise',
  'sit|curl': 'movement-figures/seated-biceps-curl',
  'sit|curl-alternate': 'movement-figures/seated-biceps-curl',
  'sit-row|row': 'movement-figures/seated-row',
}

const motionIllustrations = {
  'stand|heels': 'movement-figures/walking',
  'stand|side-tap': 'movement-figures/walking',
  'stand|toes': 'movement-figures/walking',
  'sit|knees': 'movement-figures/seated-knee-extension',
  'sit|knees-hold': 'movement-figures/seated-knee-extension',
  'sit|march': 'movement-figures/seated-march',
  'sit|march-hold': 'movement-figures/seated-march',
  'sit|torso': 'movement-figures/seated-twist',
  'sit|twist': 'movement-figures/seated-twist',
  'floor-prone|cobra': 'movement-figures/floor-cobra',
  'floor-prone|locust': 'calisthenics/superman-hold',
  'floor-prone|sphinx': 'movement-figures/floor-sphinx',
  'floor-supine|butterfly': 'movement-figures/floor-butterfly',
  'floor-supine|happy-baby': 'movement-figures/floor-knees-to-chest',
  'floor-supine|knees-to-chest': 'movement-figures/floor-knees-to-chest',
  'floor-supine|leg-stretch': 'calisthenics/dead-bug',
  'floor-supine|legs-up': 'calisthenics/toe-touch-crunches',
  'floor-supine|rest': 'movement-figures/floor-rest',
  'floor-supine|twist': 'movement-figures/floor-knees-to-chest',
  'floor-table|bird-dog': 'calisthenics/donkey-kicks',
  'floor-table|donkey-kick': 'calisthenics/donkey-kicks',
}

const poseIllustrations = {
  'chair-stand': 'movement-figures/chair-stand',
  'floor-bridge': 'calisthenics/hip-thrust-hold',
  'floor-child': 'movement-figures/floor-child',
  'floor-dog': 'movement-figures/floor-dog',
  'floor-fold': 'movement-figures/floor-fold',
  'floor-plank': 'calisthenics/tricep-pushups',
  'floor-prone': 'movement-figures/floor-cobra',
  'floor-seat': 'movement-figures/floor-crossleg',
  'floor-side-plank': 'calisthenics/plank-hip-dips',
  'floor-staff': 'movement-figures/floor-staff',
  'floor-supine': 'movement-figures/floor-rest',
  'floor-table': 'calisthenics/bear-crawl-hold',
  'floor-kneeling-pushup': 'calisthenics/kneeling-pushups',
  'heel-tap': 'movement-figures/walking',
  lift: 'movement-figures/standing-lift',
  lunge: 'calisthenics/reverse-lunges',
  'lateral-raise': 'movement-figures/dumbbell-lateral-raise',
  lower: 'movement-figures/standing-neutral',
  open: 'movement-figures/standing-open',
  shift: 'movement-figures/standing-shift',
  'side-step': 'movement-figures/walking',
  'side-step-together': 'movement-figures/walking',
  sit: 'movement-figures/seated-neutral',
  'sit-open': 'movement-figures/seated-open',
  'sit-reach': 'movement-figures/seated-reach',
  'sit-row': 'movement-figures/seated-row',
  squat: 'calisthenics/sumo-squat-pulses',
  stand: 'movement-figures/standing-neutral',
  walk: 'movement-figures/walking',
  'wall-sit': 'calisthenics/wall-sit-hold',
}

export function movementIllustrationFor({ pose = 'stand', motion = '', dumbbells = false }) {
  if (dumbbells) {
    const weightedIllustration = weightedIllustrations[`${pose}|${motion}`]
    if (!weightedIllustration) {
      throw new Error(`Missing weighted illustration for pose "${pose}" and motion "${motion}".`)
    }
    return weightedIllustration
  }

  const illustration = motionIllustrations[`${pose}|${motion}`] ?? poseIllustrations[pose]
  if (!illustration) {
    throw new Error(`Missing illustration for pose "${pose}" and motion "${motion}".`)
  }
  return illustration
}
