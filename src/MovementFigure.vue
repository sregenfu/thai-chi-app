<script setup>
import { computed, useId } from 'vue'

const props = defineProps({ pose: { type: String, default: 'stand' }, motion: { type: String, default: '' } })
const gradientId = useId()
const gold = `url(#${gradientId}-gold)`
const silver = `url(#${gradientId}-silver)`
const sitting = computed(() => props.pose.startsWith('sit'))
const floorBased = computed(() => props.pose.startsWith('floor-'))
const seated = computed(() => sitting.value || ['floor-seat', 'floor-staff', 'floor-fold'].includes(props.pose))
const sideViewPoses = new Set([
  'walk',
  'floor-table',
  'floor-dog',
  'floor-child',
  'floor-bridge',
  'floor-side-plank',
  'floor-supine',
  'floor-prone',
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
const arms = computed(() => {
  if (props.motion === 'hands-in') {
    const offset = seated.value ? 20 : 0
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
    case 'floor-seat':
    case 'floor-staff':
    case 'floor-fold':
      return { left: [[147, 123], [133, 149], [143, 164]], right: [[173, 123], [187, 149], [177, 164]] }
    case 'chair-stand':
      return props.motion === 'rise'
        ? { left: [[147, 103], [132, 130], [139, 153]], right: [[173, 103], [188, 130], [181, 153]] }
        : { left: [[147, 103], [128, 113], [111, 130]], right: [[173, 103], [188, 130], [181, 153]] }
    default:
      return seated.value
        ? { left: [[147, 123], [133, 149], [143, 164]], right: [[173, 123], [187, 149], [177, 164]] }
        : { left: [[147, 103], [132, 130], [139, 153]], right: [[173, 103], [188, 130], [181, 153]] }
  }
})
</script>

<template>
  <svg class="movement-figure" viewBox="0 0 320 280" role="img" :aria-label="`Animierte Illustration in ${perspectiveLabel}`">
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

    <g v-if="!floorBased && (sitting || (pose === 'chair-stand' && motion === 'rise'))" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M119 130 L119 181 L191 181 M124 181 L120 232 M187 181 L194 232" />
    </g>
    <g v-else-if="!floorBased && pose === 'chair-stand'" aria-hidden="true" fill="none" stroke="#b6b9aa" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M111 130 L111 180 L78 180 M106 180 L109 231 M81 180 L76 231" />
    </g>
    <g :class="['figure-perspective', `figure-perspective-${perspective}`, pose === 'floor-table' && motion === 'bird-dog' && 'figure-perspective-bird-dog']">
    <g class="figure-scale">
    <g class="figure-person" :class="[`pose-${pose}`, motion && `motion-${motion}`]" aria-hidden="true">
      <g v-if="pose === 'walk'">
        <path d="M151 151 Q150 166 157 177 L162 188 L154 222 L168 225 L179 191 Q184 179 173 162 L169 151 Z" fill="#73776a" />
        <path d="M153 221 L168 224 L168 232 Q160 236 148 233 Q146 230 153 221" fill="#d5c9b0" />
        <path d="M165 153 Q174 166 176 181 L186 218 L198 215 L194 177 Q191 162 178 151 Z" fill="#686e61" />
        <path d="M185 216 L198 213 Q207 219 210 225 Q204 230 192 226 Z" fill="#d5c9b0" />
        <path d="M154 102 Q163 98 173 104 L178 151 Q164 159 150 151 Z" fill="#e0d4bc" />
        <path d="M155 108 Q148 118 145 133 M171 107 Q181 118 179 132" fill="none" stroke="#d8cbb1" stroke-width="12" stroke-linecap="round" />
        <path d="M145 133 L141 146 M179 132 L175 145" fill="none" stroke="#cfa889" stroke-width="7" stroke-linecap="round" />
        <path d="M156 101 L156 94 Q162 88 168 94 L169 102" fill="#cfa889" />
        <path d="M157 61 Q169 54 176 64 Q181 72 176 81 L170 89 L159 86 Q152 79 153 70 Z" fill="#d8b398" />
        <path d="M153 72 Q149 56 160 53 Q174 50 179 62 Q181 69 177 77 L173 70 Q165 70 157 64 Z" fill="#4a4942" />
        <path d="M175 72 Q180 73 181 75 Q179 77 175 78 M168 71 L170 71 M173 82 Q170 84 167 82" fill="none" stroke="#795e51" stroke-width="1.5" stroke-linecap="round" />
      </g>
      <g v-else>
      <g v-if="pose === 'floor-table'">
        <g v-if="motion === 'bird-dog'" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M137 140 Q125 151 125 165 L131 191" stroke="#73776a" stroke-width="11" />
          <path d="M181 137 Q191 151 193 166" stroke="#d8cbb1" stroke-width="11" />
          <path d="M193 166 L190 191" stroke="#cfa889" stroke-width="8" />
        </g>
        <g v-else fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M122 137 Q112 149 109 162 Q108 174 114 191 M180 137 Q188 149 190 162 Q192 175 187 191" stroke="#686e61" stroke-width="10" />
        </g>
        <path d="M111 128 Q128 115 149 119 Q173 120 188 123 L200 130 L194 144 Q175 149 155 145 Q136 148 116 140 Z" fill="#e0d4bc" />
        <path d="M188 123 Q195 116 202 119 L205 130 Q198 134 190 139 Z" fill="#cfa889" />
        <path d="M201 100 Q210 94 219 100 Q226 105 222 113 L230 117 Q228 120 222 120 Q218 128 210 128 Q201 127 198 118 Q196 108 201 100 Z" fill="#d8b398" />
        <path d="M199 111 Q196 101 204 95 Q215 90 223 98 Q227 104 223 112 L218 105 Q210 107 203 102 Z" fill="#4a4942" />
        <path d="M222 112 Q228 114 230 117 Q227 119 222 119 M215 111 L217 111 M218 122 Q215 123 212 121" fill="none" stroke="#795e51" stroke-width="1.5" stroke-linecap="round" />
        <g v-if="motion === 'bird-dog'" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M190 137 Q211 138 231 137" stroke="#d8cbb1" stroke-width="11" />
          <path d="M226 137 L239 137" stroke="#cfa889" stroke-width="8" />
          <path d="M121 135 Q104 133 90 133 L82 133" stroke="#73776a" stroke-width="11" />
          <path d="M84 133 L73 133" stroke="#d5c9b0" stroke-width="7" />
          <path d="M234 133 L241 133 L242 140 L234 140 Z" fill="#d8b398" stroke="none" />
          <path d="M184 194 Q190 191 196 194 L197 199 L183 199 Z" fill="#d8b398" stroke="none" />
        </g>
        <g v-else fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M135 139 Q129 150 129 163 Q129 177 136 191 M192 137 Q200 150 201 163 Q201 177 195 191" stroke="#73776a" stroke-width="11" />
          <path d="M107 194 Q113 191 119 193 L120 198 L106 198 Z M129 194 Q135 191 141 193 L142 198 L128 198 Z M180 194 Q186 191 192 193 L193 198 L179 198 Z M190 194 Q196 191 202 193 L203 198 L189 198 Z" fill="#d5c9b0" stroke="none" />
        </g>
      </g>
      <g v-else-if="pose === 'floor-child'">
        <path d="M122 146 Q144 138 158 151 L176 169 L194 177 L187 193 Q158 192 137 177 L119 166 Z" fill="#e0d4bc" />
        <path d="M123 157 Q103 166 119 188 L145 198 M143 172 Q134 187 149 199" fill="none" stroke="#73776a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M186 178 L215 190 L245 194 M187 183 L218 199 L248 202" fill="none" stroke="#d8cbb1" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="205" cy="174" r="12" fill="#d8b398" />
        <path d="M193 173 Q195 160 207 161 Q218 162 218 174 L211 169 L199 169 Z" fill="#4a4942" />
      </g>
      <g v-else-if="pose === 'floor-dog'">
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M151 133 Q135 150 122 168 L109 191 M179 116 Q194 133 204 156 L220 191" stroke="#686e61" stroke-width="11" />
        </g>
        <path d="M144 128 Q158 110 178 108 Q189 109 195 118 L181 138 Q163 145 148 141 Z" fill="#e0d4bc" />
        <path d="M149 132 Q142 133 138 140 L145 148 L156 142 Z" fill="#cfa889" />
        <path d="M136 139 Q128 139 126 146 Q126 153 134 157 L145 153 L147 145 Z" fill="#d8b398" />
        <path d="M146 144 Q148 137 140 135 Q131 134 127 141 L134 143 L141 141 Z" fill="#4a4942" />
        <path d="M132 148 L134 148 M132 153 Q135 155 138 153" fill="none" stroke="#795e51" stroke-width="1.5" stroke-linecap="round" />
        <path d="M154 133 Q140 152 129 168 L115 191 M181 116 Q198 132 212 154 L228 191" fill="none" stroke="#73776a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M102 194 Q108 190 116 193 L117 198 L102 198 Z M108 194 Q114 190 122 193 L123 198 L108 198 Z M215 194 Q221 190 229 193 L230 198 L215 198 Z M223 194 Q229 190 237 193 L238 198 L223 198 Z" fill="#d5c9b0" />
      </g>
      <g v-else-if="pose === 'floor-bridge'">
        <path d="M210 174 Q188 166 168 146 Q154 134 140 151 L129 180 Q159 183 183 178 L211 185 Z" fill="#e0d4bc" />
        <path d="M143 155 L120 185 L105 203 M158 151 L169 181 L188 202" fill="none" stroke="#73776a" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M104 204 L120 204 M181 204 L197 204 M204 183 L226 183" fill="none" stroke="#d5c9b0" stroke-width="7" stroke-linecap="round" />
        <circle cx="232" cy="179" r="12" fill="#d8b398" />
        <path d="M221 178 Q223 165 234 166 Q245 167 245 179 L238 174 L227 174 Z" fill="#4a4942" />
        <path d="M110 191 Q160 208 218 194" fill="none" stroke="#555b51" stroke-opacity=".65" stroke-width="2" />
      </g>
      <g v-else-if="pose === 'floor-side-plank'">
        <path d="M157 111 Q170 115 174 132 L170 172 L154 181 L143 153 L146 127 Z" fill="#e0d4bc" />
        <path d="M158 174 L139 188 L112 188 M168 170 L190 183 L214 183" fill="none" stroke="#73776a" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M159 130 L138 156 L127 184 M173 133 L191 149 L204 161" fill="none" stroke="#d8cbb1" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="159" cy="98" r="12" fill="#d8b398" />
        <path d="M147 98 Q149 84 160 85 Q172 86 172 98 L165 93 L153 93 Z" fill="#4a4942" />
      </g>
      <g v-else-if="pose === 'floor-seat'">
        <path d="M147 158 Q136 171 127 185 L145 197 L160 184 L175 197 L193 185 Q184 170 173 158 Z" fill="#73776a" />
        <path d="M133 185 Q148 179 160 190 Q172 179 187 185 L197 198 Q179 205 160 195 Q141 205 123 198 Z" fill="#686e61" />
        <path d="M124 197 L116 204 M196 197 L204 204" fill="none" stroke="#d5c9b0" stroke-width="7" stroke-linecap="round" />
      </g>
      <g v-else-if="pose === 'floor-staff' || pose === 'floor-fold'">
        <path d="M145 158 Q136 174 129 190 L144 198 L160 179 L175 198 L190 190 Q183 173 173 158 Z" fill="#73776a" />
        <path d="M132 190 L104 204 L84 204 M187 190 L216 204 L237 204" fill="none" stroke="#73776a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M83 204 L97 204 M231 204 L245 204" fill="none" stroke="#d5c9b0" stroke-width="7" stroke-linecap="round" />
      </g>
      <g v-else-if="sitting">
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

      <g v-if="!['floor-table', 'floor-child', 'floor-dog', 'floor-bridge', 'floor-side-plank'].includes(pose)" class="figure-upper">
      <g :transform="sitting || seated ? 'translate(0 20)' : undefined">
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
