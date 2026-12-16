<script setup>
import { computed, useId } from 'vue'
import { movementIllustrationFor } from './movementIllustrations.js'

const props = defineProps({
  pose: { type: String, default: 'stand' },
  motion: { type: String, default: '' },
  dumbbells: { type: Boolean, default: false },
})

const gradientId = useId()
const gold = `url(#${gradientId}-gold)`
const silver = `url(#${gradientId}-silver)`
const illustrationPath = computed(() => movementIllustrationFor(props))
const imageUrl = computed(() => `${import.meta.env.BASE_URL}${illustrationPath.value}.png`)
const sideViewPoses = new Set([
  'walk',
  'heel-tap',
  'lift',
  'sit-row',
  'floor-table',
  'floor-plank',
  'floor-dog',
  'floor-child',
  'floor-bridge',
  'floor-side-plank',
  'floor-supine',
  'floor-prone',
  'floor-staff',
  'floor-fold',
  'lunge',
])
const perspective = computed(() => {
  if (sideViewPoses.has(props.pose)) return 'Seitenansicht'
  if (['shift', 'lower', 'chair-stand', 'floor-seat', 'squat'].includes(props.pose) || props.pose.startsWith('sit')) return 'Dreiviertelansicht'
  return 'Vorderansicht'
})
</script>

<template>
  <svg
    class="movement-figure"
    :class="[`movement-pose-${pose}`, motion && `movement-motion-${motion}`]"
    viewBox="0 0 320 280"
    role="img"
    :aria-label="`Bewegungsillustration in ${perspective}${dumbbells ? ' mit Hanteln als mögliche Variante' : ''}`"
  >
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
      <rect v-if="pose.startsWith('floor-')" x="59" y="205" width="202" height="25" rx="8" fill="#e1d4b8" fill-opacity=".2" />
      <ellipse cx="160" cy="239" rx="61" ry="5" fill="#141b17" fill-opacity=".24" />
      <path d="M66 242 Q160 256 254 242" fill="none" stroke="#b3a68a" stroke-opacity=".32" stroke-width="2" />
    </g>

    <image
      class="movement-illustration"
      :href="imageUrl"
      x="20"
      y="12"
      width="280"
      height="228"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    />
  </svg>
</template>
