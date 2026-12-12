<script setup>
import { computed, ref } from 'vue'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Star } from '@lucide/vue'
import { shiftDay, stepGoalForWeek, stepMonth, stepWeek, weeklyWeightChange } from './statistics.js'

const props = defineProps({
  steps: { type: Array, required: true },
  goals: { type: Array, required: true },
  weights: { type: Array, required: true },
  goal: { type: Number, default: null },
  today: { type: String, required: true },
})
const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const selectedWeek = ref(props.today)
const selectedMonth = ref(props.today.slice(0, 7))
const monthError = ref('')
const stepsByDay = computed(() => new Map(props.steps.map(item => [item.day, item.count])))
function withWeight(item) {
  const complete = item.days[6].day <= props.today
  return { ...item, complete, weightChange: complete ? weeklyWeightChange(item.start, props.weights) : null }
}
const week = computed(() => withWeight(stepWeek(selectedWeek.value, stepsByDay.value, stepGoalForWeek(selectedWeek.value, props.goals), props.today)))
const weeks = computed(() => stepMonth(selectedMonth.value, stepsByDay.value, props.goals, props.today).map(withWeight))
const formatDate = day => {
  const [year, month, date] = day.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(year, month - 1, date, 12))
}
const weekLabel = item => `${formatDate(item.start)} bis ${formatDate(item.days[6].day)}`

function dayLabel(item, goal) {
  let status
  if (item.day > props.today) status = 'zukünftiger Tag'
  else if (goal === null) status = 'kein Schrittziel für diese Woche bekannt'
  else if (item.count === null) status = 'keine Schritte eingetragen'
  else status = item.achieved ? 'Ziel erreicht' : 'Ziel nicht erreicht'
  return `${formatDate(item.day)}: ${status}${item.count === null ? '' : `, ${item.count.toLocaleString('de-DE')} Schritte`}`
}

function weightLabel(change) {
  const amount = Math.abs(change.difference).toLocaleString('de-DE', { maximumFractionDigits: 1 })
  const result = change.difference < 0 ? `${amount} kg abgenommen` : change.difference > 0 ? `${amount} kg zugenommen` : 'Gewicht unverändert'
  return `${result}: ${change.previous.weight.toLocaleString('de-DE')} kg am ${formatDate(change.previous.day)} → ${change.current.weight.toLocaleString('de-DE')} kg am ${formatDate(change.current.day)}`
}

function setMonth(event) {
  const value = event.target.value
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value) || value < '1900-01' || value > '9998-12') {
    monthError.value = 'Bitte wähle einen Monat zwischen Januar 1900 und Dezember 9998.'
    event.target.value = selectedMonth.value
    return
  }
  monthError.value = ''
  selectedMonth.value = value
}

function changeMonth(offset) {
  const [year, month] = selectedMonth.value.split('-').map(Number)
  const date = new Date(year, month - 1 + offset, 1, 12)
  selectedMonth.value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  monthError.value = ''
}
</script>

<template>
  <section class="step-calendar" aria-labelledby="step-calendar-title">
    <h2 id="step-calendar-title">Deine Schrittsterne</h2>
    <p v-if="goal === null">Lege unter „Mein Profil“ ein Tagesschrittziel fest, um Sterne zu sammeln.</p>
    <p v-else>Dein aktuelles Ziel: {{ goal.toLocaleString('de-DE') }} Schritte pro Tag.</p>
    <p>Änderungen gelten für die gesamte laufende Woche; frühere Wochen behalten ihr Ziel. Vor dem ersten gespeicherten Ziel ist kein Wochenziel bekannt.</p>
    <p>Gelb: Ziel erreicht. Grau: nicht erreicht oder keine Schritte eingetragen.</p>

    <div class="step-calendar-header">
      <h3>Wochenübersicht</h3>
      <div class="step-calendar-nav">
        <button type="button" aria-label="Vorherige Woche" :disabled="week.start <= '1900-01-01'" @click="selectedWeek = shiftDay(selectedWeek, -7)"><ChevronLeft :size="18" /></button>
        <span>{{ weekLabel(week) }}</span>
        <button type="button" aria-label="Nächste Woche" :disabled="week.start >= '9998-12-28'" @click="selectedWeek = shiftDay(selectedWeek, 7)"><ChevronRight :size="18" /></button>
      </div>
    </div>
    <p v-if="week.goal !== null">Ziel dieser Woche: {{ week.goal.toLocaleString('de-DE') }} Schritte pro Tag.</p>
    <p v-else>Für diese Woche ist kein Schrittziel bekannt.</p>
    <div class="step-week">
      <div v-for="(item, index) in week.days" :key="item.day" class="step-week-day">
        <span>{{ weekdays[index] }}</span>
        <span class="step-star" :class="{ achieved: item.achieved }" role="img" :aria-label="dayLabel(item, week.goal)" :title="dayLabel(item, week.goal)"><Star :size="24" fill="currentColor" aria-hidden="true" /></span>
        <time :datetime="item.day">{{ item.day.slice(8) }}.{{ item.day.slice(5, 7) }}.</time>
        <span v-if="index === 6 && week.weightChange" class="week-weight" :class="{ loss: week.weightChange.difference < 0, gain: week.weightChange.difference > 0 }" :aria-label="weightLabel(week.weightChange)" :title="weightLabel(week.weightChange)">
          <ArrowDown v-if="week.weightChange.difference < 0" :size="18" aria-hidden="true" /><ArrowUp v-else-if="week.weightChange.difference > 0" :size="18" aria-hidden="true" /><span v-else aria-hidden="true">=</span>
          {{ Math.abs(week.weightChange.difference).toLocaleString('de-DE', { maximumFractionDigits: 1 }) }} kg
        </span>
      </div>
    </div>
    <p v-if="week.complete && !week.weightChange">Kein Gewichtsvergleich möglich: In dieser Woche oder der direkten Vorwoche fehlt eine datierte Wiegung.</p>
    <p v-else-if="!week.complete">Der Gewichtsvergleich erscheint am Sonntag.</p>

    <div class="step-calendar-header">
      <h3>Monatskalender</h3>
      <div class="step-calendar-nav">
        <button type="button" aria-label="Vorheriger Monat" :disabled="selectedMonth <= '1900-01'" @click="changeMonth(-1)"><ChevronLeft :size="18" /></button>
        <label>Monat <input type="month" :value="selectedMonth" min="1900-01" max="9998-12" @change="setMonth"></label>
        <button type="button" aria-label="Nächster Monat" :disabled="selectedMonth >= '9998-12'" @click="changeMonth(1)"><ChevronRight :size="18" /></button>
      </div>
    </div>
    <p v-if="monthError" class="alert error" role="alert">{{ monthError }}</p>
    <p>Der Wochenstern zählt alle sieben Tage von Montag bis Sonntag, auch an Monatsgrenzen. Ab Sonntag zeigt der Pfeil den Unterschied zur letzten Wiegung der Vorwoche: grün nach unten bei Abnahme, rot nach oben bei Zunahme. Bei mehreren Wiegungen zählt die letzte der Woche.</p>
    <div class="step-month-scroll">
      <table class="step-month">
        <thead><tr><th v-for="day in weekdays" :key="day" scope="col">{{ day }}</th><th scope="col">Woche</th></tr></thead>
        <tbody>
          <tr v-for="row in weeks" :key="row.start">
            <td v-for="item in row.days" :key="item.day" :class="{ 'other-month': !item.day.startsWith(selectedMonth) }">
              <time :datetime="item.day">{{ Number(item.day.slice(8)) }}</time>
              <span class="step-star" :class="{ achieved: item.achieved }" role="img" :aria-label="dayLabel(item, row.goal)" :title="dayLabel(item, row.goal)"><Star :size="18" fill="currentColor" aria-hidden="true" /></span>
              <span v-if="item.day === row.days[6].day && row.weightChange" class="week-weight" :class="{ loss: row.weightChange.difference < 0, gain: row.weightChange.difference > 0 }" :aria-label="weightLabel(row.weightChange)" :title="weightLabel(row.weightChange)">
                <ArrowDown v-if="row.weightChange.difference < 0" :size="15" aria-hidden="true" /><ArrowUp v-else-if="row.weightChange.difference > 0" :size="15" aria-hidden="true" /><span v-else aria-hidden="true">=</span>
                {{ Math.abs(row.weightChange.difference).toLocaleString('de-DE', { maximumFractionDigits: 1 }) }} kg
              </span>
            </td>
            <td class="step-week-total" :aria-label="`Woche ${weekLabel(row)}: Ziel an ${row.achieved} von 7 Tagen erreicht`">
              <Star :size="19" :class="{ achieved: row.achieved > 0 }" fill="currentColor" aria-hidden="true" /><strong>{{ row.achieved }}</strong>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
