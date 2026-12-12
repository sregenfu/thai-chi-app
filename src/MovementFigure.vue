<script setup>
import { computed, useId } from 'vue'

const props = defineProps({ pose: { type: String, default: 'stand' }, motion: { type: String, default: '' }, dumbbells: { type: Boolean, default: false } })
const gradientId = useId()
const gold = `url(#${gradientId}-gold)`
const silver = `url(#${gradientId}-silver)`
const sitting = computed(() => props.pose.startsWith('sit'))
const floorBased = computed(() => props.pose.startsWith('floor-'))
const seated = computed(() => sitting.value || ['floor-seat', 'floor-staff', 'floor-fold'].includes(props.pose))
const sideViewPoses = new Set([
  'walk',
  'heel-tap',
  'lift',
  'sit-row',
  'floor-table',
  'floor-dog',
  'floor-child',
  'floor-bridge',
  'floor-side-plank',
  'floor-supine',
  'floor-prone',
  'floor-staff',
  'floor-fold',
])
const perspective = computed(() => {
  if (sideViewPoses.has(props.pose)) return 'side'
  if (['shift', 'lower', 'chair-stand', 'floor-seat', 'floor-staff'].includes(props.pose) || sitting.value) return 'three-quarter'
  return 'front'
})
const perspectiveLabel = computed(() => ({
  front: 'Vorderansicht',
  'three-quarter': 'Dreiviertelansicht',
  side: 'Seitenansicht',
}[perspective.value]))

const arm = (side, points) => ({ side, points })
const leg = (side, points, foot) => ({ side, points, foot })

function createFigureModel(pose, motion) {
  const model = {
    head: [160, 66],
    neck: [[160, 77], [160, 86]],
    torso: [[160, 86], [160, 145]],
    arms: [
      arm('left', [[145, 91], [133, 112], [139, 137]]),
      arm('right', [[175, 91], [187, 112], [181, 137]]),
    ],
    legs: [
      leg('left', [[153, 145], [144, 180], [140, 219]], [[140, 219], [128, 224]]),
      leg('right', [[167, 145], [176, 180], [180, 219]], [[180, 219], [192, 224]]),
    ],
  }

  if (pose === 'floor-table') {
    model.head = [106, 112]
    model.neck = [[116, 119], [129, 133]]
    model.torso = [[129, 133], [182, 137]]
    if (motion === 'bird-dog') {
      model.arms = [
        arm('left', [[132, 134], [108, 133], [82, 132]]),
        arm('right', [[143, 135], [143, 163], [142, 190]]),
      ]
      model.legs = [
        leg('left', [[179, 137], [186, 163], [186, 190]], [[186, 190], [196, 194]]),
        leg('right', [[191, 137], [201, 164], [201, 190]], [[201, 190], [211, 194]]),
      ]
    } else {
      model.arms = [
        arm('left', [[132, 134], [128, 162], [130, 190]]),
        arm('right', [[143, 135], [144, 162], [144, 190]]),
      ]
      model.legs = [
        leg('left', [[179, 137], [187, 164], [186, 190]], [[186, 190], [196, 194]]),
        leg('right', [[191, 137], [201, 164], [201, 190]], [[201, 190], [211, 194]]),
      ]
    }
  } else if (pose === 'floor-dog') {
    model.head = [128, 150]
    model.neck = [[139, 148], [149, 138]]
    model.torso = [[149, 138], [180, 112]]
    model.arms = [
      arm('left', [[149, 138], [126, 163], [105, 192]]),
      arm('right', [[155, 137], [137, 163], [117, 192]]),
    ]
    model.legs = [
      leg('left', [[178, 113], [201, 154], [220, 192]], [[220, 192], [230, 196]]),
      leg('right', [[184, 116], [208, 155], [229, 192]], [[229, 192], [239, 196]]),
    ]
  } else if (pose === 'floor-child') {
    model.head = [205, 173]
    model.neck = [[195, 166], [186, 161]]
    model.torso = [[186, 161], [145, 148]]
    model.arms = [
      arm('left', [[185, 162], [211, 176], [241, 188]]),
      arm('right', [[179, 162], [207, 183], [238, 195]]),
    ]
    model.legs = [
      leg('left', [[145, 148], [127, 171], [145, 191]], [[145, 191], [155, 195]]),
      leg('right', [[151, 150], [137, 176], [155, 193]], [[155, 193], [165, 197]]),
    ]
  } else if (pose === 'floor-bridge') {
    model.head = [232, 178]
    model.neck = [[220, 175], [210, 169]]
    model.torso = [[210, 169], [160, 148]]
    model.arms = [
      arm('left', [[205, 173], [192, 184], [181, 195]]),
      arm('right', [[210, 174], [198, 185], [188, 195]]),
    ]
    model.legs = [
      leg('left', [[160, 148], [126, 147], [116, 195]], [[116, 195], [104, 198]]),
      leg('right', [[164, 150], [132, 151], [122, 197]], [[122, 197], [110, 200]]),
    ]
  } else if (pose === 'floor-side-plank') {
    model.head = [212, 112]
    model.neck = [[203, 121], [194, 129]]
    model.torso = [[194, 129], [154, 161]]
    model.arms = [
      arm('left', [[194, 129], [194, 192], [171, 195]]),
      arm('right', [[194, 129], [200, 105], [204, 84]]),
    ]
    model.legs = [
      leg('left', [[154, 161], [128, 193], [153, 193]], [[153, 193], [163, 195]]),
      leg('right', [[158, 163], [134, 196], [159, 196]], [[159, 196], [169, 198]]),
    ]
  } else if (pose === 'floor-prone') {
    const lifted = motion === 'sphinx' || motion === 'cobra'
    model.head = lifted ? [111, 151] : [94, 174]
    model.neck = lifted ? [[122, 158], [132, 164]] : [[105, 174], [117, 177]]
    model.torso = lifted ? [[132, 164], [174, 177]] : [[117, 177], [174, 177]]
    if (motion === 'sphinx' || motion === 'cobra') {
      model.arms = [
        arm('left', motion === 'cobra' ? [[132, 164], [137, 178], [129, 187]] : [[130, 166], [128, 180], [151, 180]]),
        arm('right', motion === 'cobra' ? [[139, 166], [144, 180], [136, 189]] : [[139, 168], [138, 180], [160, 180]]),
      ]
      model.legs = [
        leg('left', [[174, 177], [199, 178], [225, 178]], [[225, 178], [236, 178]]),
        leg('right', [[178, 179], [203, 181], [229, 181]], [[229, 181], [240, 181]]),
      ]
    } else if (motion === 'locust') {
      model.arms = [
        arm('left', [[128, 177], [145, 182], [162, 181]]),
        arm('right', [[137, 178], [154, 185], [171, 184]]),
      ]
      model.legs = [
        leg('left', [[174, 177], [198, 165], [220, 158]], [[220, 158], [230, 156]]),
        leg('right', [[178, 179], [203, 181], [229, 181]], [[229, 181], [240, 181]]),
      ]
    } else {
      model.arms = [
        arm('left', [[128, 177], [116, 185], [105, 187]]),
        arm('right', [[137, 178], [125, 186], [114, 188]]),
      ]
      model.legs = [
        leg('left', [[174, 177], [199, 178], [225, 178]], [[225, 178], [236, 178]]),
        leg('right', [[178, 179], [203, 181], [229, 181]], [[229, 181], [240, 181]]),
      ]
    }
  } else if (pose === 'floor-supine') {
    model.head = [222, 164]
    model.neck = [[210, 164], [201, 164]]
    model.torso = [[201, 164], [157, 164]]
    model.arms = [
      arm('left', [[195, 164], [183, 176], [166, 181]]),
      arm('right', [[198, 164], [188, 178], [173, 184]]),
    ]
    if (motion === 'legs-up') {
      model.legs = [
        leg('left', [[157, 164], [147, 128], [147, 91]], [[147, 91], [142, 82]]),
        leg('right', [[163, 164], [174, 128], [174, 91]], [[174, 91], [179, 82]]),
      ]
    } else if (motion === 'knees-to-chest' || motion === 'happy-baby') {
      model.legs = [
        leg('left', [[157, 164], [136, 145], [151, 128]], [[151, 128], [159, 124]]),
        motion === 'happy-baby'
          ? leg('right', [[163, 164], [145, 149], [162, 134]], [[162, 134], [170, 131]])
          : leg('right', [[163, 164], [132, 145], [115, 193]], [[115, 193], [103, 196]]),
      ]
      model.arms = [
        arm('left', [[195, 164], [178, 150], [159, 137]]),
        arm('right', [[198, 164], [184, 151], [169, 139]]),
      ]
    } else if (motion === 'butterfly') {
      model.legs = [
        leg('left', [[157, 164], [138, 184], [159, 176]], [[159, 176], [165, 173]]),
        leg('right', [[163, 164], [184, 184], [163, 176]], [[163, 176], [157, 173]]),
      ]
    } else if (motion === 'leg-stretch') {
      model.legs = [
        leg('left', [[157, 164], [145, 128], [145, 91]], [[145, 91], [140, 82]]),
        leg('right', [[163, 164], [130, 170], [95, 173]], [[95, 173], [84, 173]]),
      ]
    } else if (motion === 'twist') {
      model.legs = [
        leg('left', [[157, 164], [126, 171], [112, 190]], [[112, 190], [104, 194]]),
        leg('right', [[163, 164], [132, 178], [119, 195]], [[119, 195], [111, 199]]),
      ]
    } else {
      model.legs = [
        leg('left', [[157, 164], [122, 168], [86, 169]], [[86, 169], [75, 170]]),
        leg('right', [[163, 164], [128, 174], [91, 177]], [[91, 177], [80, 178]]),
      ]
    }
  } else if (pose === 'floor-seat' || pose === 'floor-staff' || pose === 'floor-fold') {
    model.head = pose === 'floor-fold' ? [201, 139] : [160, 75]
    model.neck = pose === 'floor-fold' ? [[191, 145], [181, 149]] : [[160, 87], [160, 99]]
    model.torso = pose === 'floor-fold' ? [[181, 149], [160, 155]] : [[160, 99], [160, 155]]
    model.arms = pose === 'floor-fold'
      ? [
          arm('left', [[181, 149], [193, 163], [207, 176]]),
          arm('right', [[178, 151], [190, 166], [204, 179]]),
        ]
      : [
          arm('left', [[145, 105], [138, 135], [143, 159]]),
          arm('right', [[175, 105], [182, 135], [177, 159]]),
        ]
    if (motion === 'hands-in') {
      model.arms = [
        arm('left', [[145, 105], [153, 124], [158, 127]]),
        arm('right', [[175, 105], [167, 124], [162, 127]]),
      ]
    } else if (motion === 'open') {
      model.arms = [
        arm('left', [[145, 105], [127, 118], [119, 101]]),
        arm('right', [[175, 105], [183, 118], [191, 101]]),
      ]
    }
    if (pose === 'floor-staff' || pose === 'floor-fold') {
      model.legs = [
        leg('left', [[157, 155], [192, 174], [226, 190]], [[226, 190], [237, 187]]),
        leg('right', [[163, 155], [198, 176], [232, 192]], [[232, 192], [243, 189]]),
      ]
    } else {
      model.legs = [
        leg('left', [[153, 155], [132, 181], [157, 192]], [[157, 192], [148, 196]]),
        leg('right', [[167, 155], [188, 181], [163, 192]], [[163, 192], [172, 196]]),
      ]
    }
  } else if (pose.startsWith('sit') || (pose === 'chair-stand' && motion === 'rise')) {
    model.head = [160, 76]
    model.neck = [[160, 87], [160, 98]]
    model.torso = [[160, 98], [160, 155]]
    model.arms = [
      arm('left', [[145, 103], [133, 130], [139, 154]]),
      arm('right', [[175, 103], [187, 130], [181, 154]]),
    ]
    model.legs = [
      leg('left', [[153, 155], [132, 163], [132, 220]], [[132, 220], [120, 225]]),
      leg('right', [[167, 155], [188, 163], [188, 220]], [[188, 220], [200, 225]]),
    ]
    if (pose === 'sit-row') {
      model.arms = [
        arm('left', [[158, 103], [171, 126], [195, 126]]),
        arm('right', [[162, 103], [175, 126], [199, 126]]),
      ]
      model.legs = [
        leg('left', [[157, 155], [191, 162], [193, 220]], [[193, 220], [205, 223]]),
        leg('right', [[163, 155], [198, 162], [200, 220]], [[200, 220], [212, 223]]),
      ]
    } else if (pose === 'sit-open') {
      model.arms = [
        arm('left', [[145, 103], [124, 114], [107, 106]]),
        arm('right', [[175, 103], [196, 114], [213, 106]]),
      ]
    } else if (pose === 'sit-reach') {
      model.arms = [
        arm('left', [[145, 103], [131, 90], [131, 75]]),
        arm('right', [[175, 103], [188, 129], [179, 151]]),
      ]
    }
  } else {
    if (pose === 'lift') {
      model.arms = [
        arm('left', [[156, 91], [154, 112], [152, 133]]),
        arm('right', [[164, 91], [162, 112], [160, 133]]),
      ]
    } else if (pose === 'lower') {
      model.arms = [
        arm('left', [[145, 91], [130, 108], [139, 130]]),
        arm('right', [[175, 91], [190, 108], [181, 130]]),
      ]
    } else if (pose === 'open') {
      model.arms = [
        arm('left', [[145, 91], [122, 102], [104, 99]]),
        arm('right', [[175, 91], [198, 102], [216, 99]]),
      ]
    } else if (pose === 'shift') {
      model.arms = [
        arm('left', [[145, 91], [124, 110], [119, 132]]),
        arm('right', [[175, 91], [196, 110], [201, 132]]),
      ]
    } else if (pose === 'walk' || pose === 'heel-tap') {
      model.arms = [
        arm('left', [[156, 91], [150, 112], [145, 132]]),
        arm('right', [[164, 91], [170, 112], [175, 132]]),
      ]
      model.legs = [
        leg('left', [[157, 145], [156, 181], [156, 219]], [[156, 219], [144, 222]]),
        leg('right', [[163, 145], [164, 181], [164, 219]], [[164, 219], [152, 222]]),
      ]
    } else if (motion === 'hands-in') {
      model.arms = [
        arm('left', [[145, 91], [151, 112], [158, 116]]),
        arm('right', [[175, 91], [169, 112], [162, 116]]),
      ]
    }
  }

  return model
}

const figureModel = computed(() => createFigureModel(props.pose, props.motion))
const pointList = (coordinates) => coordinates.map(([x, y]) => `${x},${y}`).join(' ')
function armJoint(points, torso) {
  const [start, end] = torso
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const position = Math.max(0, Math.min(1, ((points[0][0] - start[0]) * dx + (points[0][1] - start[1]) * dy) / (dx * dx + dy * dy)))
  return [start[0] + position * dx, start[1] + position * dy]
}
const origin = ([x, y]) => ({ transformOrigin: `${x}px ${y}px` })
</script>

<template>
  <svg class="movement-figure" viewBox="0 0 320 280" role="img" :aria-label="`Animierte Illustration in ${perspectiveLabel}${dumbbells ? ' mit Hanteln als mögliche Variante' : ''}`">
    <defs>
      <linearGradient :id="`${gradientId}-gold`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#6e4a1f" />
        <stop offset=".23" stop-color="#e4c477" />
        <stop offset=".42" stop-color="#fff1ba" />
        <stop offset=".6" stop-color="#ab7f39" />
        <stop offset=".8" stop-color="#ead18e" />
        <stop offset="1" stop-color="#76501f" />
      </linearGradient>
      <linearGradient :id="`${gradientId}-silver`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#777e7a" />
        <stop offset=".3" stop-color="#eef0e8" />
        <stop offset=".52" stop-color="#929d98" />
        <stop offset=".76" stop-color="#e5e9e1" />
        <stop offset="1" stop-color="#78817c" />
      </linearGradient>
    </defs>
    <g class="figure-background" aria-hidden="true">
      <circle cx="160" cy="132" r="118" fill="none" stroke="#d4c6a9" stroke-opacity=".16" />
      <circle cx="160" cy="132" r="96" fill="none" stroke="#d4c6a9" stroke-opacity=".1" />
      <g class="bamboo-metal" fill="none" stroke-linecap="round">
        <path d="M37 250 Q48 160 42 39 M57 251 Q68 172 64 74 M280 250 Q272 156 279 30 M262 252 Q253 177 256 84" :stroke="gold" stroke-width="4" />
        <path d="M42 93 L35 90 M44 132 L38 130 M45 174 L39 172 M64 124 L58 122 M63 170 L57 168 M278 86 L284 84 M275 126 L281 124 M274 170 L280 168 M256 136 L262 134 M257 182 L263 180" :stroke="silver" stroke-width="2.5" />
        <path d="M43 101 Q56 82 77 70 M44 145 Q27 121 10 112 M63 158 Q81 139 99 134 M277 106 Q261 82 243 70 M275 149 Q294 127 311 123 M256 173 Q237 153 220 149" :stroke="gold" stroke-width="2" />
        <path d="M37 250 Q48 160 42 39 M280 250 Q272 156 279 30" stroke="#fff4cc" stroke-opacity=".55" stroke-width=".7" />
      </g>
      <g class="bamboo-metal" :fill="gold">
        <path d="M51 92 Q52 73 70 60 Q67 81 51 92 M58 85 Q68 69 88 70 Q76 82 58 85 M34 128 Q19 123 12 108 Q29 113 34 128 M30 122 Q16 123 6 116 Q19 113 30 122" />
        <path :fill="silver" d="M71 150 Q75 133 92 123 Q88 140 71 150 M78 145 Q88 134 104 135 Q94 144 78 145 M268 94 Q263 76 246 63 Q248 84 268 94 M262 87 Q252 70 233 71 Q244 83 262 87" />
        <path d="M285 135 Q299 125 311 110 Q307 130 285 135 M289 130 Q305 127 317 130 Q304 137 289 130 M248 164 Q243 147 226 137 Q231 153 248 164 M242 158 Q232 147 217 149 Q228 158 242 158" />
      </g>
      <g class="metal-characters" :fill="gold" font-family="'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif" font-size="16" text-anchor="middle" lang="zh-Hans">
        <text x="88" y="71">静</text><text x="88" y="91">心</text>
        <text x="231" y="71" :fill="silver">太</text><text x="231" y="91" :fill="silver">极</text>
        <text x="78" y="193" font-size="30">静</text><text x="242" y="193" font-size="26" :fill="silver">心</text>
      </g>
      <rect v-if="floorBased" x="59" y="205" width="202" height="25" rx="8" fill="#e1d4b8" fill-opacity=".2" />
      <ellipse cx="160" cy="239" rx="61" ry="5" fill="#141b17" fill-opacity=".24" />
      <path d="M66 242 Q160 256 254 242" fill="none" stroke="#b3a68a" stroke-opacity=".32" stroke-width="2" />
    </g>

    <g v-if="pose === 'sit-row'" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M137 116 L137 155 L187 155 M142 155 L138 232 M183 155 L187 232" />
    </g>
    <g v-else-if="!floorBased && (sitting || (pose === 'chair-stand' && motion === 'rise'))" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M119 116 L119 155 L191 155 M124 155 L120 232 M187 155 L194 232" />
    </g>
    <g v-else-if="!floorBased && pose === 'chair-stand'" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M111 130 L111 180 L78 180 M106 180 L109 231 M81 180 L76 231" />
    </g>
    <g :class="`figure-perspective figure-perspective-${perspective}`">
      <g class="figure-scale">
        <g class="figure-person" :class="[`pose-${pose}`, motion && `motion-${motion}`]" aria-hidden="true">
          <g v-for="limb in figureModel.legs" :key="`leg-${limb.side}`" :class="`figure-leg-${limb.side}`" :style="origin(figureModel.torso[1])" fill="none" stroke="#e0d4bc" stroke-linecap="round" stroke-linejoin="round">
            <polyline :points="pointList([figureModel.torso[1], ...limb.points.slice(0, 2)])" stroke-width="4.5" />
            <g :class="`figure-shin-${limb.side}`" :style="origin(limb.points[1])">
              <polyline :points="pointList(limb.points.slice(1))" stroke-width="4.5" />
              <polyline :class="`figure-foot-${limb.side}`" :style="origin(limb.foot[0])" :points="pointList(limb.foot)" stroke-width="4" />
            </g>
          </g>
          <g class="figure-upper" :style="origin(figureModel.torso[1])" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <polyline :points="pointList(figureModel.torso)" stroke="#e0d4bc" stroke-width="4.5" />
            <polyline :points="pointList(figureModel.neck)" stroke="#e0d4bc" stroke-width="4" />
            <circle :cx="figureModel.head[0]" :cy="figureModel.head[1]" r="9" fill="none" stroke="#e0d4bc" stroke-width="4" />
            <g v-for="limb in figureModel.arms" :key="`arm-${limb.side}`" :class="`figure-arm-${limb.side}`" :style="origin(armJoint(limb.points, figureModel.torso))" stroke="#e0d4bc">
              <polyline :points="pointList([armJoint(limb.points, figureModel.torso), ...limb.points.slice(0, 2)])" stroke-width="4.5" />
              <g :class="`figure-forearm-${limb.side}`" :style="origin(limb.points[1])">
                <polyline :points="pointList(limb.points.slice(1))" stroke-width="4.5" />
                <g v-if="dumbbells" class="figure-dumbbell" :transform="`translate(${limb.points[2][0]} ${limb.points[2][1]})`" :fill="gold" stroke="none">
                  <rect x="-10" y="-2" width="20" height="4" rx="1" />
                  <rect x="-12" y="-5" width="4" height="10" rx="1" />
                  <rect x="8" y="-5" width="4" height="10" rx="1" />
                </g>
                <circle class="figure-hand" :cx="limb.points[2][0]" :cy="limb.points[2][1]" r="1.8" fill="#e0d4bc" stroke="none" />
                <g v-if="motion === 'grip'" :transform="`translate(${limb.points[2][0]} ${limb.points[2][1]})`" fill="none" stroke-width="1.5">
                  <path class="figure-fingers" d="M0 0 L-4 5 M0 0 L0 7 M0 0 L4 5" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <g v-if="pose === 'lift' || pose === 'lower'" class="motion-hint" fill="none" stroke="#c6a96a" stroke-width="2" stroke-linecap="round">
      <path :d="pose === 'lift' ? 'M99 143 L99 112 M94 119 L99 112 L104 119' : 'M99 112 L99 143 M94 136 L99 143 L104 136'" />
    </g>
    <g v-if="pose === 'shift'" class="motion-hint" fill="none" stroke="#c6a96a" stroke-width="2" stroke-linecap="round">
      <path d="M112 218 L88 218 M94 213 L88 218 L94 223 M208 218 L232 218 M226 213 L232 218 L226 223" />
    </g>
    <g v-if="motion === 'wrists'" class="motion-hint" fill="none" stroke="#e7cf91" stroke-width="1.5" stroke-linecap="round">
      <path :d="sitting ? 'M129 160 Q126 150 136 151 M191 160 Q194 150 184 151' : 'M125 150 Q122 140 132 141 M195 150 Q198 140 188 141'" />
    </g>
  </svg>
</template>
