<script setup>
import { computed, useId } from 'vue'

const props = defineProps({ pose: { type: String, default: 'stand' }, motion: { type: String, default: '' } })
const gradientId = useId()
const gold = `url(#${gradientId}-gold)`
const silver = `url(#${gradientId}-silver)`
const sitting = computed(() => props.pose.startsWith('sit'))
const arms = computed(() => {
  if (props.motion === 'hands-in') {
    const offset = sitting.value ? 20 : 0
    return {
      left: [[147, 103 + offset], [133, 122 + offset], [153, 128 + offset]],
      right: [[173, 103 + offset], [187, 122 + offset], [167, 128 + offset]],
    }
  }
  switch (props.pose) {
    case 'lift':
    case 'lower':
      return { left: [[147, 103], [130, 110], [115, 96]], right: [[173, 103], [190, 110], [205, 96]] }
    case 'open':
      return { left: [[147, 103], [127, 118], [108, 110]], right: [[173, 103], [193, 118], [212, 110]] }
    case 'sit-open':
      return { left: [[147, 123], [125, 130], [109, 117]], right: [[173, 123], [195, 130], [211, 117]] }
    case 'sit-reach':
      return { left: [[147, 123], [132, 103], [132, 80]], right: [[173, 123], [187, 149], [177, 164]] }
    case 'chair-stand':
      return props.motion === 'rise'
        ? { left: [[147, 103], [132, 130], [139, 153]], right: [[173, 103], [188, 130], [181, 153]] }
        : { left: [[147, 103], [128, 113], [111, 130]], right: [[173, 103], [188, 130], [181, 153]] }
    default:
      return sitting.value
        ? { left: [[147, 123], [133, 149], [143, 164]], right: [[173, 123], [187, 149], [177, 164]] }
        : { left: [[147, 103], [132, 130], [139, 153]], right: [[173, 103], [188, 130], [181, 153]] }
  }
})
</script>

<template>
  <svg class="movement-figure" viewBox="0 0 320 280" role="img" aria-label="Vereinfachte Illustration einer Person bei der Bewegung">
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
      <ellipse cx="160" cy="239" rx="61" ry="5" fill="#141b17" fill-opacity=".24" />
      <path d="M66 242 Q160 256 254 242" fill="none" stroke="#b3a68a" stroke-opacity=".32" stroke-width="2" />
    </g>

    <g v-if="sitting || (pose === 'chair-stand' && motion === 'rise')" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M119 130 L119 181 L191 181 M124 181 L120 232 M187 181 L194 232" />
    </g>
    <g v-else-if="pose === 'chair-stand'" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M111 130 L111 180 L78 180 M106 180 L109 231 M81 180 L76 231" />
    </g>
    <g class="figure-person" :class="[`pose-${pose}`, motion && `motion-${motion}`]" aria-hidden="true">
      <g v-if="sitting">
        <path d="M151 164 Q136 167 133 181 L140 190 L153 188 L159 180 L166 180 L171 189 L185 190 L188 181 Q183 168 169 164 Z" fill="#65695e" />
        <g class="figure-leg-left">
          <path d="M139 184 Q140 202 139 224 L151 225 Q154 205 152 188 Z" fill="#73776a" />
          <path class="figure-foot-left" d="M138 222 L151 222 L152 231 Q147 235 135 233 Q132 231 138 222" fill="#d5c9b0" />
        </g>
        <g class="figure-leg-right">
          <path d="M169 188 Q168 205 171 225 L183 224 Q183 204 181 184 Z" fill="#73776a" />
          <path class="figure-foot-right" d="M171 222 L183 222 Q189 228 188 232 Q179 235 171 231 Z" fill="#d5c9b0" />
        </g>
      </g>
      <g v-else-if="pose === 'walk'">
        <g class="figure-leg-left">
          <path d="M148 153 Q139 166 133 185 L122 222 L134 226 L148 194 L160 176 L160 155 Z" fill="#73776a" />
          <path d="M122 220 L135 224 L133 232 Q125 235 116 232 Q113 229 122 220" fill="#d5c9b0" />
        </g>
        <g class="figure-leg-right">
          <path d="M160 155 L160 176 L171 192 L193 221 L204 216 L183 181 Q177 164 170 153 Z" fill="#686e61" />
          <path d="M193 219 L203 215 Q212 222 213 227 Q207 230 195 227 Z" fill="#d5c9b0" />
        </g>
      </g>
      <g v-else>
        <g class="figure-leg-left">
          <path d="M147 153 Q142 165 139 185 L131 223 L143 226 L155 192 L160 176 L160 153 Z" fill="#73776a" />
          <path class="figure-foot-left" d="M130 221 L143 223 L143 231 Q137 235 125 233 Q121 231 130 221" fill="#d5c9b0" />
        </g>
        <g class="figure-leg-right">
          <path d="M160 153 L160 176 L165 192 L177 226 L189 223 L181 185 Q178 165 173 153 Z" fill="#73776a" />
          <path class="figure-foot-right" d="M177 223 L189 221 Q197 228 195 232 Q186 235 177 231 Z" fill="#d5c9b0" />
        </g>
        <path d="M160 177 L160 190" fill="none" stroke="#555b51" stroke-opacity=".65" stroke-width="1.5" />
      </g>

      <g class="figure-upper">
      <g :transform="sitting ? 'translate(0 20)' : undefined">
        <path d="M148 96 Q139 97 136 105 L139 130 L137 157 Q157 164 183 157 L181 130 L184 105 Q181 97 172 96 Z" fill="#e0d4bc" />
        <path d="M146 99 Q159 112 173 99 M160 109 L160 157 M139 149 Q160 154 181 149" fill="none" stroke="#b9a98c" stroke-opacity=".7" stroke-width="1.5" />
        <path d="M155 90 L155 99 Q160 105 165 99 L165 90" fill="#cfa889" />
        <ellipse cx="160" cy="73" rx="12.5" ry="16.5" fill="#d8b398" />
        <path d="M147 73 Q145 57 155 55 Q167 51 173 61 Q175 66 172 74 L170 68 Q159 68 152 62 Q153 69 148 72 Z" fill="#4a4942" />
        <path d="M148 70 Q145 79 150 84 M172 70 Q175 79 170 84" fill="none" stroke="#4a4942" stroke-width="2.5" stroke-linecap="round" />
        <path d="M154 74 L156 74 M164 74 L166 74 M160 75 L159 79 M157 83 Q160 85 163 83" fill="none" stroke="#795e51" stroke-width="1" stroke-linecap="round" />
      </g>
      <g v-for="(arm, side) in arms" :key="side" :class="`figure-arm-${side}`" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path :d="`M${arm[0].join(' ')} L${arm[1].join(' ')}`" stroke="#d8cbb1" stroke-width="15" />
        <path :d="`M${arm[1].join(' ')} L${arm[2].join(' ')}`" stroke="#cfa889" stroke-width="8" />
        <circle class="figure-hand" :cx="arm[2][0]" :cy="arm[2][1]" r="4.6" fill="#d8b398" stroke="none" />
      </g>
      </g>
    </g>

    <g v-if="pose === 'lift' || pose === 'lower'" class="motion-hint" fill="none" stroke="#c6a96a" stroke-width="2" stroke-linecap="round">
      <path :d="pose === 'lift' ? 'M99 143 L99 112 M94 119 L99 112 L104 119' : 'M99 112 L99 143 M94 136 L99 143 L104 136'" />
    </g>
    <g v-if="pose === 'shift' || pose === 'walk'" class="motion-hint" fill="none" stroke="#c6a96a" stroke-width="2" stroke-linecap="round">
      <path d="M112 218 L88 218 M94 213 L88 218 L94 223 M208 218 L232 218 M226 213 L232 218 L226 223" />
    </g>
    <g v-if="motion === 'wrists'" class="motion-hint" fill="none" stroke="#e7cf91" stroke-width="1.5" stroke-linecap="round">
      <path :d="sitting ? 'M129 160 Q126 150 136 151 M191 160 Q194 150 184 151' : 'M125 150 Q122 140 132 141 M195 150 Q198 140 188 141'" />
    </g>
  </svg>
</template>
