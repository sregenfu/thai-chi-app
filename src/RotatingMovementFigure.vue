<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'
import MovementFigure from './MovementFigure.vue'

const props = defineProps({ pose: { type: String, default: 'stand' }, motion: { type: String, default: '' } })
const canvas = ref(null)
const renderError = ref('')
const angle = ref(0)
const pitch = ref(0)
const viewName = computed(() => {
  const degrees = ((angle.value % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) * 180 / Math.PI
  if (degrees < 45 || degrees >= 315) return 'Vorderansicht'
  if (degrees < 135) return 'Seitenansicht'
  if (degrees < 225) return 'Rückansicht'
  return 'Andere Seitenansicht'
})

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50)
camera.position.set(0, 2.65, 6.2)
camera.lookAt(0, 1.25, 0)
const figure = new THREE.Group()
figure.scale.setScalar(1.12)
scene.add(figure)
const figureRoot = new THREE.Group()
figure.add(figureRoot)
const renderer = ref(null)
let resizeObserver
let activePointer = null
let previousX = 0
let previousY = 0

scene.add(new THREE.HemisphereLight(0xfff5dc, 0x4b5148, 1.8))
const keyLight = new THREE.DirectionalLight(0xffe6b4, 2.5)
keyLight.position.set(-3, 5, 5)
scene.add(keyLight)
const rimLight = new THREE.DirectionalLight(0xc9d8d1, 1.5)
rimLight.position.set(3, 2, -4)
scene.add(rimLight)

const groundShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.68, 48),
  new THREE.MeshBasicMaterial({ color: 0x171b17, transparent: true, opacity: 0.2, depthWrite: false }),
)
groundShadow.rotation.x = -Math.PI / 2
groundShadow.scale.set(1.45, 0.9, 1)
groundShadow.position.y = 0.012
scene.add(groundShadow)

const yogaMat = new THREE.Mesh(
  new THREE.BoxGeometry(1.25, 0.035, 2.35),
  new THREE.MeshStandardMaterial({ color: 0x777e70, roughness: 0.96 }),
)
yogaMat.position.y = -0.025
yogaMat.visible = false
scene.add(yogaMat)

const materials = {
  clothing: new THREE.MeshStandardMaterial({ color: 0xd8d1c1, roughness: 0.65, metalness: 0.16 }),
  trousers: new THREE.MeshStandardMaterial({ color: 0x6f756a, roughness: 0.78, metalness: 0.08 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xd5ad91, roughness: 0.72 }),
  hair: new THREE.MeshStandardMaterial({ color: 0x393a35, roughness: 0.75 }),
  eyes: new THREE.MeshStandardMaterial({ color: 0x423e38, roughness: 0.7 }),
  chair: new THREE.MeshStandardMaterial({ color: 0x9ca095, roughness: 0.82 }),
  shoes: new THREE.MeshStandardMaterial({ color: 0x665d4f, roughness: 0.86 }),
}

function point(coordinates) {
  return new THREE.Vector3(...coordinates)
}

function setPoints(points, entries) {
  for (const [name, coordinates] of Object.entries(entries)) points[name] = coordinates
}

function posePoints() {
  const points = {
    head: [0, 2.42, 0],
    neck: [0, 2.14, 0],
    shoulderL: [-0.3, 1.92, 0],
    shoulderR: [0.3, 1.92, 0],
    elbowL: [-0.48, 1.5, 0],
    elbowR: [0.48, 1.5, 0],
    wristL: [-0.46, 1.12, 0.04],
    wristR: [0.46, 1.12, 0.04],
    hipL: [-0.17, 1.06, 0],
    hipR: [0.17, 1.06, 0],
    kneeL: [-0.18, 0.57, 0.02],
    kneeR: [0.18, 0.57, 0.02],
    ankleL: [-0.2, 0.1, 0],
    ankleR: [0.2, 0.1, 0],
    toeL: [-0.2, 0.09, 0.23],
    toeR: [0.2, 0.09, 0.23],
  }

  if (props.pose === 'floor-table') {
    setPoints(points, {
      head: [0, 1.03, 0.75], neck: [0, 0.98, 0.56],
      shoulderL: [-0.28, 0.88, 0.35], shoulderR: [0.28, 0.88, 0.35],
      elbowL: [-0.3, 0.48, 0.43], elbowR: [0.3, 0.48, 0.43],
      wristL: [-0.3, 0.1, 0.52], wristR: [0.3, 0.1, 0.52],
      hipL: [-0.18, 0.82, -0.23], hipR: [0.18, 0.82, -0.23],
      kneeL: [-0.2, 0.1, -0.26], kneeR: [0.2, 0.1, -0.26],
      ankleL: [-0.2, 0.1, -0.66], ankleR: [0.2, 0.1, -0.66],
      toeL: [-0.2, 0.08, -0.78], toeR: [0.2, 0.08, -0.78],
    })
  } else if (props.pose === 'floor-dog') {
    setPoints(points, {
      head: [0, 0.83, 0.73], neck: [0, 0.86, 0.55],
      shoulderL: [-0.28, 0.74, 0.32], shoulderR: [0.28, 0.74, 0.32],
      elbowL: [-0.3, 0.43, 0.48], elbowR: [0.3, 0.43, 0.48],
      wristL: [-0.3, 0.1, 0.66], wristR: [0.3, 0.1, 0.66],
      hipL: [-0.18, 1.25, -0.22], hipR: [0.18, 1.25, -0.22],
      kneeL: [-0.2, 0.66, -0.43], kneeR: [0.2, 0.66, -0.43],
      ankleL: [-0.2, 0.1, -0.7], ankleR: [0.2, 0.1, -0.7],
      toeL: [-0.2, 0.08, -0.82], toeR: [0.2, 0.08, -0.82],
    })
  } else if (props.pose === 'floor-child') {
    setPoints(points, {
      head: [0, 0.53, 0.74], neck: [0, 0.66, 0.5],
      shoulderL: [-0.28, 0.67, 0.28], shoulderR: [0.28, 0.67, 0.28],
      elbowL: [-0.3, 0.36, 0.54], elbowR: [0.3, 0.36, 0.54],
      wristL: [-0.3, 0.12, 0.9], wristR: [0.3, 0.12, 0.9],
      hipL: [-0.18, 0.42, -0.24], hipR: [0.18, 0.42, -0.24],
      kneeL: [-0.2, 0.1, -0.12], kneeR: [0.2, 0.1, -0.12],
      ankleL: [-0.2, 0.1, -0.48], ankleR: [0.2, 0.1, -0.48],
      toeL: [-0.2, 0.09, -0.6], toeR: [0.2, 0.09, -0.6],
    })
  } else if (props.pose === 'floor-bridge') {
    setPoints(points, {
      head: [0, 0.27, 0.83], neck: [0, 0.29, 0.65],
      shoulderL: [-0.28, 0.32, 0.48], shoulderR: [0.28, 0.32, 0.48],
      elbowL: [-0.4, 0.2, 0.3], elbowR: [0.4, 0.2, 0.3],
      wristL: [-0.43, 0.1, 0.12], wristR: [0.43, 0.1, 0.12],
      hipL: [-0.17, 0.78, -0.12], hipR: [0.17, 0.78, -0.12],
      kneeL: [-0.18, 0.52, -0.44], kneeR: [0.18, 0.52, -0.44],
      ankleL: [-0.2, 0.1, -0.7], ankleR: [0.2, 0.1, -0.7],
      toeL: [-0.2, 0.08, -0.82], toeR: [0.2, 0.08, -0.82],
    })
  } else if (props.pose === 'floor-supine' || props.pose === 'floor-prone') {
    const facingUp = props.pose === 'floor-supine'
    setPoints(points, {
      head: [0, 0.3, 0.84], neck: [0, 0.3, 0.65],
      shoulderL: [-0.28, 0.3, 0.45], shoulderR: [0.28, 0.3, 0.45],
      elbowL: [-0.52, 0.24, 0.25], elbowR: [0.52, 0.24, 0.25],
      wristL: [-0.62, 0.13, 0.02], wristR: [0.62, 0.13, 0.02],
      hipL: [-0.17, 0.3, -0.22], hipR: [0.17, 0.3, -0.22],
      kneeL: [-0.2, facingUp ? 0.55 : 0.3, -0.48], kneeR: [0.2, facingUp ? 0.55 : 0.3, -0.48],
      ankleL: [-0.2, 0.1, -0.7], ankleR: [0.2, 0.1, -0.7],
      toeL: [-0.2, 0.08, -0.82], toeR: [0.2, 0.08, -0.82],
    })
    if (!facingUp) {
      points.elbowL = [-0.23, 0.14, 0.48]
      points.elbowR = [0.23, 0.14, 0.48]
      points.wristL = [-0.22, 0.1, 0.62]
      points.wristR = [0.22, 0.1, 0.62]
      if (props.motion === 'sphinx') {
        points.elbowL = [-0.27, 0.29, 0.38]
        points.elbowR = [0.27, 0.29, 0.38]
      } else if (props.motion === 'locust') {
        points.elbowL = [-0.3, 0.22, -0.04]
        points.elbowR = [0.3, 0.22, -0.04]
        points.wristL = [-0.32, 0.16, -0.42]
        points.wristR = [0.32, 0.16, -0.42]
        points.kneeL = [-0.2, 0.34, -0.55]
      }
    } else if (props.motion === 'knees-to-chest') {
      points.kneeL = [-0.2, 0.62, 0.08]
      points.kneeR = [0.2, 0.62, 0.08]
      points.ankleL = [-0.2, 0.44, 0.34]
      points.ankleR = [0.2, 0.44, 0.34]
      points.wristL = [-0.22, 0.55, 0.16]
      points.wristR = [0.22, 0.55, 0.16]
    } else if (props.motion === 'twist') {
      points.kneeL = [0.12, 0.52, -0.4]
      points.kneeR = [0.42, 0.52, -0.34]
      points.ankleL = [0.12, 0.1, -0.56]
      points.ankleR = [0.42, 0.1, -0.52]
    } else if (props.motion === 'butterfly') {
      points.kneeL = [-0.48, 0.14, -0.36]
      points.kneeR = [0.48, 0.14, -0.36]
      points.ankleL = [-0.12, 0.11, 0.02]
      points.ankleR = [0.12, 0.11, 0.02]
    } else if (props.motion === 'happy-baby') {
      points.kneeL = [-0.42, 0.62, 0.12]
      points.kneeR = [0.42, 0.62, 0.12]
      points.ankleL = [-0.5, 0.78, 0.38]
      points.ankleR = [0.5, 0.78, 0.38]
      points.elbowL = [-0.38, 0.62, 0.28]
      points.elbowR = [0.38, 0.62, 0.28]
      points.wristL = [-0.5, 0.76, 0.38]
      points.wristR = [0.5, 0.76, 0.38]
    } else if (props.motion === 'legs-up') {
      points.kneeL = [-0.2, 0.72, -0.45]
      points.kneeR = [0.2, 0.72, -0.45]
      points.ankleL = [-0.2, 1.35, -0.48]
      points.ankleR = [0.2, 1.35, -0.48]
      points.toeL = [-0.2, 1.48, -0.5]
      points.toeR = [0.2, 1.48, -0.5]
    } else if (props.motion === 'leg-stretch') {
      points.kneeL = [-0.2, 0.65, -0.34]
      points.ankleL = [-0.2, 1.28, -0.34]
      points.toeL = [-0.2, 1.4, -0.34]
    } else if (props.motion === 'rest') {
      points.kneeL = [-0.2, 0.28, -0.48]
      points.kneeR = [0.2, 0.28, -0.48]
      points.ankleL = [-0.2, 0.12, -0.74]
      points.ankleR = [0.2, 0.12, -0.74]
    }
  } else if (props.pose === 'floor-side-plank') {
    setPoints(points, {
      head: [0, 1.55, 0.08], neck: [0, 1.34, 0.08],
      shoulderL: [-0.25, 1.28, 0.08], shoulderR: [0.25, 1.28, 0.08],
      elbowL: [-0.34, 0.94, 0.03], elbowR: [0.34, 1.06, -0.02],
      wristL: [-0.35, 0.1, 0], wristR: [0.5, 1.25, -0.02],
      hipL: [-0.18, 0.73, 0], hipR: [0.18, 0.73, 0],
      kneeL: [-0.18, 0.1, -0.28], kneeR: [0.18, 0.1, -0.28],
      ankleL: [-0.18, 0.1, -0.62], ankleR: [0.18, 0.1, -0.62],
      toeL: [-0.18, 0.08, -0.74], toeR: [0.18, 0.08, -0.74],
    })
  } else if (props.pose === 'floor-seat' || props.pose === 'floor-staff' || props.pose === 'floor-fold') {
    const folded = props.pose === 'floor-fold'
    setPoints(points, {
      head: folded ? [0, 1.08, 0.78] : [0, 2.0, 0],
      neck: folded ? [0, 1.13, 0.56] : [0, 1.62, 0],
      shoulderL: [-0.3, folded ? 1.18 : 1.48, folded ? 0.4 : 0],
      shoulderR: [0.3, folded ? 1.18 : 1.48, folded ? 0.4 : 0],
      elbowL: [-0.42, folded ? 0.86 : 1.05, folded ? 0.65 : 0.02],
      elbowR: [0.42, folded ? 0.86 : 1.05, folded ? 0.65 : 0.02],
      wristL: [-0.42, folded ? 0.52 : 0.62, folded ? 0.87 : 0.02],
      wristR: [0.42, folded ? 0.52 : 0.62, folded ? 0.87 : 0.02],
      hipL: [-0.17, 0.5, 0], hipR: [0.17, 0.5, 0],
      kneeL: [-0.34, 0.14, props.pose === 'floor-staff' || folded ? 0.48 : 0.16],
      kneeR: [0.34, 0.14, props.pose === 'floor-staff' || folded ? 0.48 : 0.16],
      ankleL: [-0.35, 0.1, props.pose === 'floor-staff' || folded ? 0.88 : 0.43],
      ankleR: [0.35, 0.1, props.pose === 'floor-staff' || folded ? 0.88 : 0.43],
      toeL: [-0.35, 0.08, props.pose === 'floor-staff' || folded ? 1.0 : 0.56],
      toeR: [0.35, 0.08, props.pose === 'floor-staff' || folded ? 1.0 : 0.56],
    })
  } else if (props.pose.startsWith('sit')) {
    setPoints(points, {
      head: [0, 2.14, 0], neck: [0, 1.78, 0],
      shoulderL: [-0.3, 1.67, 0], shoulderR: [0.3, 1.67, 0],
      hipL: [-0.17, 0.93, 0], hipR: [0.17, 0.93, 0],
      kneeL: [-0.28, 0.57, 0.22], kneeR: [0.28, 0.57, 0.22],
      ankleL: [-0.28, 0.1, 0.38], ankleR: [0.28, 0.1, 0.38],
      toeL: [-0.28, 0.08, 0.58], toeR: [0.28, 0.08, 0.58],
    })
  } else if (props.pose === 'chair-stand') {
    setPoints(points, {
      hipL: [-0.17, 0.86, 0], hipR: [0.17, 0.86, 0],
      kneeL: [-0.23, 0.48, 0.12], kneeR: [0.23, 0.48, 0.12],
    })
  } else if (props.pose === 'walk') {
    points.kneeL = [-0.22, 0.52, 0.24]
    points.ankleL = [-0.22, 0.27, 0.39]
    points.toeL = [-0.22, 0.25, 0.56]
    points.kneeR = [0.2, 0.58, -0.05]
  }

  if (!props.pose.startsWith('floor-') && !props.pose.startsWith('sit')) {
    if (props.pose === 'lift') {
      points.elbowL = [-0.42, 2.05, 0]
      points.elbowR = [0.42, 2.05, 0]
      points.wristL = [-0.56, 2.25, 0]
      points.wristR = [0.56, 2.25, 0]
    } else if (props.pose === 'open' || props.pose === 'sit-open') {
      points.elbowL = [-0.57, 1.74, 0]
      points.elbowR = [0.57, 1.74, 0]
      points.wristL = [-0.95, 1.74, 0]
      points.wristR = [0.95, 1.74, 0]
    } else if (props.pose === 'lower') {
      points.wristL = [-0.38, 0.92, 0.12]
      points.wristR = [0.38, 0.92, 0.12]
    }
  }
  if (props.motion === 'hands-in') {
    points.wristL = [-0.08, 1.35, 0.22]
    points.wristR = [0.08, 1.35, 0.22]
  }
  return points
}

function addBone(parent, start, end, radius, material) {
  const from = point(start)
  const to = point(end)
  const direction = new THREE.Vector3().subVectors(to, from)
  const length = direction.length()
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.78, radius, length, 16), material)
  mesh.position.addVectors(from, to).multiplyScalar(0.5)
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function addJoint(parent, coordinates, radius, material) {
  const joint = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material)
  joint.position.copy(point(coordinates))
  joint.castShadow = true
  parent.add(joint)
}

function addHand(parent, elbow, wrist) {
  const direction = point(wrist).sub(point(elbow)).normalize()
  const hand = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), materials.skin)
  hand.scale.set(0.055, 0.09, 0.04)
  hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction)
  hand.position.copy(point(wrist)).addScaledVector(direction, 0.045)
  parent.add(hand)
}

function addTorso(parent, start, end) {
  const from = point(start)
  const to = point(end)
  const direction = new THREE.Vector3().subVectors(to, from)
  const radius = 0.22
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(0.01, direction.length() - radius * 2), 8, 16),
    materials.clothing,
  )
  torso.position.addVectors(from, to).multiplyScalar(0.5)
  torso.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
  torso.scale.set(1.18, 1, 0.9)
  torso.castShadow = true
  torso.receiveShadow = true
  parent.add(torso)
}

function addChair(parent) {
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.09, 0.68), materials.chair)
  seat.position.set(0, 0.86, 0)
  seat.castShadow = true
  parent.add(seat)
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.72, 0.07), materials.chair)
  back.position.set(0, 1.24, -0.32)
  parent.add(back)
  for (const x of [-0.32, 0.32]) {
    for (const z of [-0.25, 0.25]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.83, 8), materials.chair)
      leg.position.set(x, 0.42, z)
      parent.add(leg)
    }
  }
}

function buildFigure() {
  disposeFigureContents()
  const isFloorPose = props.pose.startsWith('floor-')
  groundShadow.visible = !isFloorPose
  yogaMat.visible = isFloorPose
  const points = posePoints()
  const shoulders = point(points.shoulderL).add(point(points.shoulderR)).multiplyScalar(0.5)
  const hips = point(points.hipL).add(point(points.hipR)).multiplyScalar(0.5)
  addTorso(figureRoot, hips.toArray(), shoulders.toArray())
  addBone(figureRoot, points.neck, points.head, 0.095, materials.skin)
  addJoint(figureRoot, points.head, 0.16, materials.skin)
  for (const x of [-0.15, 0.15]) {
    addJoint(figureRoot, [points.head[0] + x, points.head[1], points.head[2]], 0.035, materials.skin)
  }
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12), materials.hair)
  hair.scale.set(1.02, 0.46, 0.98)
  hair.position.copy(point(points.head)).add(new THREE.Vector3(0, 0.105, -0.02))
  figureRoot.add(hair)
  for (const x of [-0.055, 0.055]) {
    addJoint(figureRoot, [points.head[0] + x, points.head[1] + 0.005, points.head[2] + 0.145], 0.012, materials.eyes)
  }
  addJoint(figureRoot, hips.toArray(), 0.22, materials.trousers)
  addJoint(figureRoot, points.shoulderL, 0.09, materials.clothing)
  addJoint(figureRoot, points.shoulderR, 0.09, materials.clothing)
  addBone(figureRoot, points.shoulderL, points.elbowL, 0.078, materials.clothing)
  addBone(figureRoot, points.elbowL, points.wristL, 0.06, materials.skin)
  addBone(figureRoot, points.shoulderR, points.elbowR, 0.078, materials.clothing)
  addBone(figureRoot, points.elbowR, points.wristR, 0.06, materials.skin)
  addHand(figureRoot, points.elbowL, points.wristL)
  addHand(figureRoot, points.elbowR, points.wristR)
  addBone(figureRoot, points.hipL, points.kneeL, 0.105, materials.trousers)
  addBone(figureRoot, points.kneeL, points.ankleL, 0.082, materials.trousers)
  addBone(figureRoot, points.hipR, points.kneeR, 0.105, materials.trousers)
  addBone(figureRoot, points.kneeR, points.ankleR, 0.082, materials.trousers)
  addBone(figureRoot, points.ankleL, points.toeL, 0.072, materials.shoes)
  addBone(figureRoot, points.ankleR, points.toeR, 0.072, materials.shoes)
  for (const name of ['elbowL', 'elbowR', 'wristL', 'wristR', 'kneeL', 'kneeR', 'ankleL', 'ankleR']) {
    const isArmJoint = name.startsWith('elbow')
    const isSkinJoint = name.startsWith('wrist') || name.startsWith('ankle')
    const radius = name.startsWith('wrist') ? 0.052 : isArmJoint ? 0.068 : isSkinJoint ? 0.07 : 0.08
    const material = isArmJoint ? materials.clothing : isSkinJoint ? materials.skin : materials.trousers
    addJoint(figureRoot, points[name], radius, material)
  }
  if (props.pose.startsWith('sit') || props.pose === 'chair-stand') addChair(figureRoot)
}

function disposeFigureContents() {
  const sharedMaterials = Object.values(materials)
  for (const child of figureRoot.children) {
    child.traverse(object => {
      object.geometry?.dispose()
      if (object.material) {
        const objectMaterials = Array.isArray(object.material) ? object.material : [object.material]
        for (const material of objectMaterials) {
          if (!sharedMaterials.includes(material)) material.dispose()
        }
      }
    })
  }
  figureRoot.clear()
}

function render() {
  if (renderer.value) renderer.value.render(scene, camera)
}

function resize() {
  if (!canvas.value || !renderer.value) return
  const { width, height } = canvas.value.getBoundingClientRect()
  if (!width || !height) return
  renderer.value.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  render()
}

function rotateBy(horizontal, vertical = 0) {
  angle.value += horizontal
  pitch.value = THREE.MathUtils.clamp(pitch.value + vertical, -0.6, 0.6)
  figure.rotation.y = angle.value
  figure.rotation.x = pitch.value
  render()
}

function pointerDown(event) {
  activePointer = event.pointerId
  previousX = event.clientX
  previousY = event.clientY
  event.currentTarget.setPointerCapture(event.pointerId)
}

function pointerMove(event) {
  if (activePointer !== event.pointerId) return
  const horizontal = event.clientX - previousX
  const vertical = event.clientY - previousY
  previousX = event.clientX
  previousY = event.clientY
  rotateBy(horizontal * 0.012, vertical * 0.008)
}

function pointerUp(event) {
  if (activePointer === event.pointerId) activePointer = null
}

function keydown(event) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    rotateBy(-Math.PI / 12)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    rotateBy(Math.PI / 12)
  } else if (event.key === 'Home') {
    event.preventDefault()
    resetView()
  }
}

function resetView() {
  angle.value = 0
  pitch.value = 0
  figure.rotation.set(0, 0, 0)
  render()
}

onMounted(() => {
  try {
    renderer.value = new THREE.WebGLRenderer({ canvas: canvas.value, alpha: true, antialias: true })
  } catch {
    renderError.value = '3D ist in diesem Browser nicht verfügbar. Die vereinfachte Ansicht wird angezeigt.'
    return
  }
  renderer.value.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.value.setClearColor(0x000000, 0)
  buildFigure()
  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas.value)
  } else {
    window.addEventListener('resize', resize)
  }
  resize()
})

watch(() => [props.pose, props.motion], () => {
  if (!renderer.value) return
  buildFigure()
  render()
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('resize', resize)
  renderer.value?.dispose()
  groundShadow.geometry.dispose()
  groundShadow.material.dispose()
  yogaMat.geometry.dispose()
  yogaMat.material.dispose()
  disposeFigureContents()
  for (const material of Object.values(materials)) material.dispose()
})
</script>

<template>
  <div class="rotating-figure">
    <div v-if="renderError" class="rotating-figure-fallback" role="status">
      <MovementFigure :pose="pose" :motion="motion" />
      <span>{{ renderError }}</span>
    </div>
    <div v-else class="rotating-figure-visual">
      <MovementFigure
        class="rotating-figure-backdrop"
        :pose="pose"
        :motion="motion"
        aria-hidden="true"
      />
      <canvas
        ref="canvas"
        class="rotating-figure-canvas"
        role="img"
        tabindex="0"
        :aria-label="`Drehbare 3D-Figur, aktuelle Ansicht: ${viewName}. Ziehen, wischen oder mit den Pfeiltasten drehen.`"
        @pointerdown="pointerDown"
        @pointermove="pointerMove"
        @pointerup="pointerUp"
        @pointercancel="pointerUp"
        @keydown="keydown"
      />
    </div>
    <div v-if="!renderError" class="rotation-controls" aria-label="Ansicht der Figur steuern">
      <button type="button" aria-label="Figur nach links drehen" @click="rotateBy(-Math.PI / 4)">Links</button>
      <span aria-live="polite">{{ viewName }}</span>
      <button type="button" aria-label="Figur nach rechts drehen" @click="rotateBy(Math.PI / 4)">Rechts</button>
      <button type="button" aria-label="Ansicht zurücksetzen" @click="resetView">Zurücksetzen</button>
    </div>
  </div>
</template>
