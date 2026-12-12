<script setup>
import { computed, onMounted, ref } from 'vue'
import { weightChartScale } from './statistics.js'
import StepGoalCalendar from './StepGoalCalendar.vue'

const props = defineProps({ request: { type: Function, required: true }, user: { type: Object, required: true } })
const data = ref(null)
const error = ref('')
const number = value => new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(value)
const difference = computed(() => props.user.startWeight === null || props.user.weight === null
  ? null : Math.round((props.user.weight - props.user.startWeight) * 10) / 10)

const days = computed(() => {
  if (!data.value) return []
  const [year, month, day] = data.value.day.split('-').map(Number)
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(year, month - 1, day - 29 + index, 12)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  })
})
function dateLabel(day, includeYear = false) {
  const [year, month, date] = day.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', ...(includeYear ? { year: 'numeric' } : {}) }).format(new Date(year, month - 1, date, 12))
}
const charts = computed(() => {
  if (!data.value) return []
  const weightByDay = new Map(data.value.weights.filter(item => !item.dateUnknown).map(item => [item.day, item.weight]))
  const series = [
    { title: 'Gewicht', unit: 'kg', values: weightByDay, line: true, description: 'Letzter eingetragener Wert pro Tag' },
    { title: 'Training', unit: 'Min.', values: new Map(data.value.training.map(item => [item.day, item.minutes])), description: 'Manuell eingetragene Trainingsdauer' },
    { title: 'Schritte', unit: 'Schritte', values: new Map(data.value.steps.map(item => [item.day, item.count])), description: 'Eingetragene tägliche Schrittzahl' },
    { title: 'Abgeschlossene Einheiten', unit: 'Einheiten', values: new Map(data.value.completions.map(item => [item.day, item.count])), description: 'In der App abgeschlossene Einheiten' },
  ]
  return series.map(chart => {
    const entries = days.value.map((day, index) => ({ day, index, value: chart.values.get(day) ?? null }))
    const recorded = entries.filter(item => item.value !== null)
    const values = recorded.map(item => item.value)
    const scale = chart.line ? weightChartScale(recorded, props.user.startWeight) : { min: 0, max: values.length ? Math.max(...values) : 0, startY: null }
    const { min, max, startY } = scale
    const points = recorded.map(item => ({
      ...item, x: 10 + item.index * 280 / 29,
      y: chart.line && max === min ? 55 : 100 - (item.value - min) / (max - min || 1) * 90,
    }))
    return { ...chart, entries, recorded, points, min, max, startY }
  })
})
onMounted(async () => {
  try { data.value = await props.request('/api/statistics') } catch (e) { error.value = e.message }
})
</script>

<template>
  <section class="achievement-stats" aria-labelledby="statistics-title">
    <h2 id="statistics-title">Deine Statistik</h2>
    <p v-if="difference !== null" class="weight-change">
      Seit dem Startgewicht:
      <strong v-if="difference < 0">{{ number(-difference) }} kg abgenommen</strong>
      <strong v-else-if="difference > 0">{{ number(difference) }} kg zugenommen</strong>
      <strong v-else>unverändert</strong>
      <span> ({{ number(user.startWeight) }} → {{ number(user.weight) }} kg)</span>
    </p>
    <p v-else class="weight-change">Für die Gewichtsveränderung werden Startgewicht und aktuelles Gewicht benötigt.</p>
    <p v-if="user.startWeightDateUnknown" class="stats-note">Das bisher gespeicherte Gewicht dient als erster verfügbarer Vergleichswert; frühere Werte und das ursprüngliche Datum sind nicht bekannt.</p>
    <p v-if="error" class="alert error" role="alert">Die Statistik konnte nicht geladen werden: {{ error }}</p>
    <p v-else-if="!data" class="stats-note">Statistik wird geladen …</p>
    <template v-else>
      <p class="stats-note">Die Diagramme zeigen die letzten 30 Tage. Fehlende Einträge sind keine Nullwerte.</p>
      <div class="stats-grid">
        <StepGoalCalendar :steps="data.steps" :goals="data.stepGoals" :weights="data.weights" :goal="user.stepGoal" :today="data.day" />
        <div class="stats-charts">
        <article v-for="chart in charts" :key="chart.title" class="stat-chart">
          <h3>{{ chart.title }}</h3>
          <p>{{ chart.description }}</p>
          <p v-if="chart.line && user.startWeight !== null">Startgewicht: <strong>{{ number(user.startWeight) }} kg</strong> <span v-if="user.startWeightDate">(seit {{ dateLabel(user.startWeightDate, true) }})</span><span v-else>(Datum unbekannt)</span> · gestrichelte Vergleichslinie</p>
          <p v-if="chart.line && difference !== null">Seit dem Startgewicht: <strong v-if="difference < 0">{{ number(-difference) }} kg abgenommen</strong><strong v-else-if="difference > 0">{{ number(difference) }} kg zugenommen</strong><strong v-else>unverändert</strong></p>
          <template v-if="chart.recorded.length || chart.startY !== null">
            <p>Skala: {{ number(chart.min) }}–{{ number(chart.max) }} {{ chart.unit }}</p>
            <svg v-if="chart.line" class="chart-svg" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true">
              <line v-if="chart.startY !== null" x1="0" x2="300" :y1="chart.startY" :y2="chart.startY" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke" />
              <polyline :points="chart.points.map(point => `${point.x},${point.y}`).join(' ')" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" />
              <circle v-for="point in chart.points" :key="point.day" :cx="point.x" :cy="point.y" r="3" fill="currentColor" />
            </svg>
            <div v-else class="chart-bars" aria-hidden="true">
              <div v-for="entry in chart.entries" :key="entry.day" class="chart-column">
                <span v-if="entry.value !== null" :style="{ height: `${chart.max ? Math.max(2, entry.value / chart.max * 100) : 2}%` }"></span>
              </div>
            </div>
            <div class="chart-dates"><span>{{ dateLabel(days[0]) }}</span><span>{{ dateLabel(days[days.length - 1]) }}</span></div>
            <details v-if="chart.recorded.length" class="chart-details"><summary>Werte anzeigen</summary><ul><li v-for="entry in chart.recorded" :key="entry.day"><time :datetime="entry.day">{{ dateLabel(entry.day) }}</time><strong>{{ number(entry.value) }} {{ chart.unit }}</strong></li></ul></details>
            <p v-else class="chart-empty">Für diesen Zeitraum liegen keine datierten Einträge vor.</p>
          </template>
          <p v-else class="chart-empty">Für diesen Zeitraum liegen keine Einträge vor.</p>
        </article>
        </div>
      </div>
    </template>
  </section>
</template>
