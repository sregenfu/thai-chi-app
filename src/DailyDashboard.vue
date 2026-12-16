<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { Activity, Check, Footprints, Scale, Star, Target, Utensils } from '@lucide/vue'
import { foods } from './foods.js'
import { workoutTitle } from './workouts.js'
import { activityLevels, dailyCalories, trainingTypes } from './calories.js'

const props = defineProps({ request: { type: Function, required: true }, user: { type: Object, required: true }, completedCount: { type: Number, required: true }, focused: { type: Boolean, default: false }, showMobileTabs: { type: Boolean, default: false } })
const emit = defineEmits(['weight-changed'])
const daily = ref(null)
const busy = ref(false)
const error = ref('')
const notice = ref('')
const mobilePage = ref('input')
const steps = ref('')
const weight = ref('')
const training = reactive({ name: '', minutes: '', activity: '' })
const goal = ref('')
const meal = reactive({ name: '', ingredients: [{ foodId: 'apple', grams: 100, name: '', kcalPer100: '' }] })
let refreshId
let refreshPending = false

const totalCalories = computed(() => daily.value?.meals.reduce((sum, item) => sum + item.kcal, 0) ?? 0)
const energy = computed(() => daily.value ? dailyCalories(props.user, daily.value) : null)
const labelDay = computed(() => {
  if (!daily.value) return ''
  const [year, month, day] = daily.value.day.split('-').map(Number)
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(year, month - 1, day))
})
function calories(value) { return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(value) }
function ingredientCalories(item) {
  const amount = Number(item.grams)
  if (!item.grams || !Number.isFinite(amount) || amount <= 0) return null
  if (item.foodId === 'custom') {
    if (item.kcalPer100 === '' || !Number.isFinite(Number(item.kcalPer100))) return null
    return amount * Number(item.kcalPer100) / 100
  }
  const food = foods.find(food => food.id === item.foodId)
  return food ? amount * food.kcal / food.portion : null
}
function localDay() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
async function update(url, options, message, reset) {
  if (busy.value) {
    if (url === '/api/daily' && !options) refreshPending = true
    return
  }
  busy.value = true; error.value = ''; notice.value = ''
  try {
    daily.value = await props.request(url, options)
    if (reset) reset()
    if (message) notice.value = message
  } catch (e) { error.value = e.message } finally {
    busy.value = false
    if (refreshPending) { refreshPending = false; void refresh() }
  }
}
function refresh() { return update('/api/daily') }
function saveSteps() {
  return update('/api/daily/steps', { method: 'POST', body: JSON.stringify({ count: steps.value }) }, 'Schritte gespeichert.', () => { steps.value = '' })
}
function saveWeight() {
  const value = weight.value
  return update('/api/daily/weight', { method: 'POST', body: JSON.stringify({ weight: value }) }, 'Gewicht im Profil gespeichert.', () => { weight.value = ''; emit('weight-changed', daily.value.user) })
}
function saveTraining() {
  return update('/api/daily/training', { method: 'POST', body: JSON.stringify(training) }, 'Training gespeichert.', () => { training.name = ''; training.minutes = ''; training.activity = '' })
}
function saveGoal() {
  return update('/api/daily/goals', { method: 'POST', body: JSON.stringify({ title: goal.value }) }, 'Ziel gespeichert.', () => { goal.value = '' })
}
function saveMeal() {
  return update('/api/daily/meals', { method: 'POST', body: JSON.stringify(meal) }, 'Mahlzeit gespeichert.', () => {
    meal.name = ''
    meal.ingredients = [{ foodId: 'apple', grams: 100, name: '', kcalPer100: '' }]
  })
}
function remove(kind, id) { return update(`/api/daily/${kind}/${id}`, { method: 'DELETE' }, 'Eintrag gelöscht.') }
function toggleGoal(item, event) {
  event.target.checked = item.completed
  return update(`/api/daily/goals/${item.id}`, { method: 'PATCH', body: JSON.stringify({ completed: !item.completed }) })
}
function checkDay() {
  if (daily.value && daily.value.day !== localDay()) void refresh()
}
watch(() => props.completedCount, () => { void refresh() })
onMounted(() => {
  void refresh()
  window.addEventListener('focus', checkDay)
  refreshId = window.setInterval(checkDay, 60_000)
})
onUnmounted(() => {
  window.removeEventListener('focus', checkDay)
  window.clearInterval(refreshId)
})
</script>

<template>
  <section class="daily-section" :class="{ 'daily-section-focused': focused, 'daily-dashboard-overview': showMobileTabs, 'mobile-input-page': mobilePage === 'input', 'mobile-results-page': mobilePage === 'results' }" :aria-label="showMobileTabs ? 'Meine Tagesübersicht' : 'Übungen'">
    <div class="section-heading"><div><span class="eyebrow">DEIN TAG AUF EINEN BLICK</span><h2>Meine Tagesübersicht</h2></div><span class="daily-date">{{ labelDay }}</span></div>
    <p v-if="error" class="alert error" role="alert">{{ error }}</p><p v-if="notice" class="alert success" role="status">{{ notice }}</p>
    <p v-if="!daily && busy" class="daily-hint">Tagesübersicht wird geladen …</p>
    <button v-if="!daily && error" class="button button-outline" @click="refresh">Erneut versuchen</button>
    <div v-if="showMobileTabs" class="daily-mobile-tabs" role="group" aria-label="Tagesbereich">
      <button type="button" :class="{ active: mobilePage === 'input' }" aria-controls="daily-input-panel" :aria-pressed="mobilePage === 'input'" @click="mobilePage = 'input'"><Footprints :size="17" aria-hidden="true" /><span>Eingabe</span></button>
      <button type="button" :class="{ active: mobilePage === 'results' }" aria-controls="daily-results-panel" :aria-pressed="mobilePage === 'results'" @click="mobilePage = 'results'"><Activity :size="17" aria-hidden="true" /><span>Deine Ergebnisse</span></button>
    </div>
    <div class="daily-columns">
      <div v-if="daily" id="daily-input-panel" class="daily-column daily-inputs">
        <h3>Eingabe</h3>
        <details name="daily-input" class="daily-entry"><summary><Footprints :size="19" /><span>Schritte <small>Schrittzahl für heute eingeben</small></span></summary><form @submit.prevent="saveSteps"><label>Schritte heute<input v-model.number="steps" type="number" min="0" max="200000" step="1" required placeholder="z. B. 5000"></label><p>Die Eingabe ersetzt die bisherige Schrittzahl für heute.</p><button class="button button-gold" :disabled="busy">Schritte speichern</button></form></details>
        <details name="daily-input" class="daily-entry"><summary><Activity :size="19" /><span>Training <small>Training von Hand ergänzen</small></span></summary><form @submit.prevent="saveTraining"><label>Training<input v-model="training.name" maxlength="100" required placeholder="z. B. Spaziergang"></label><label>Trainingsart für die Kalorienschätzung<select v-model="training.activity"><option value="">Ohne Kalorienschätzung</option><option v-for="type in trainingTypes" :key="type.id" :value="type.id">{{ type.label }}</option></select></label><label>Dauer in Minuten<input v-model.number="training.minutes" type="number" min="1" max="1440" step="1" required></label><button class="button button-gold" :disabled="busy">Training speichern</button></form></details>
        <details name="daily-input" class="daily-entry"><summary><Scale :size="19" /><span>Gewicht <small>Aktuelles Gewicht aktualisieren</small></span></summary><form @submit.prevent="saveWeight"><label>Gewicht in kg<input v-model.number="weight" type="number" min="20" max="500" step="0.1" required></label><p>Das Gewicht wird auch in deinem Profil aktualisiert.</p><button class="button button-gold" :disabled="busy">Gewicht speichern</button></form></details>
        <details name="daily-input" class="daily-entry"><summary><Target :size="19" /><span>Ziel <small>Ein eigenes Ziel formulieren</small></span></summary><form @submit.prevent="saveGoal"><label>Dein Ziel<input v-model="goal" maxlength="100" required placeholder="z. B. eine Übung absolvieren"></label><p>Ziele bleiben bestehen, bis du sie löschst. Du markierst sie selbst als erledigt.</p><button class="button button-gold" :disabled="busy">Ziel hinzufügen</button></form></details>
        <details name="daily-input" class="daily-entry"><summary><Utensils :size="19" /><span>Essen <small>Mahlzeit mit Zutaten erfassen</small></span></summary><form @submit.prevent="saveMeal"><label>Mahlzeit<input v-model="meal.name" maxlength="100" required placeholder="z. B. Frühstück"></label><fieldset v-for="(item, index) in meal.ingredients" :key="index"><legend>Zutat {{ index + 1 }}</legend><label>Lebensmittel<select v-model="item.foodId"><option v-for="food in foods" :key="food.id" :value="food.id">{{ food.name }} · {{ food.kcal }} kcal / {{ food.portion }} g</option><option value="custom">Eigenes Lebensmittel</option></select></label><template v-if="item.foodId === 'custom'"><label>Lebensmittelname<input v-model="item.name" maxlength="100" required></label><label>kcal pro 100 g<input v-model.number="item.kcalPer100" type="number" min="0" max="1000" step="0.1" required></label></template><label>Menge in Gramm<input v-model.number="item.grams" type="number" min="0.1" max="10000" step="0.1" required></label><p v-if="ingredientCalories(item) !== null">Geschätzt: {{ calories(ingredientCalories(item)) }} kcal</p><button v-if="meal.ingredients.length > 1" type="button" class="daily-link" @click="meal.ingredients.splice(index, 1)">Zutat entfernen</button></fieldset><button type="button" class="daily-link" :disabled="meal.ingredients.length >= 20" @click="meal.ingredients.push({ foodId: 'apple', grams: 100, name: '', kcalPer100: '' })">+ Zutat hinzufügen</button><p>Beispielwerte aus MY_APP sind Schätzwerte. Prüfe bei Bedarf die Verpackung und nutze „Eigenes Lebensmittel“.</p><button class="button button-gold" :disabled="busy">Mahlzeit speichern</button></form></details>
      </div>
      <div v-else id="daily-input-panel" class="daily-column daily-inputs"><h3>Eingabe</h3></div>
      <div class="daily-center"><slot /></div>
      <div v-if="daily" id="daily-results-panel" class="daily-column daily-results">
        <h3>Deine Ergebnisse <small>heute, Ziele und aktuelles Gewicht</small></h3>
        <article class="daily-result"><div class="daily-result-title"><Footprints :size="19" /><h4>Schritte</h4></div><strong v-if="daily.steps !== null">{{ daily.steps.toLocaleString('de-DE') }}</strong><p v-else>Noch keine Schritte eingetragen.</p><p v-if="user.stepGoal != null && daily.steps !== null && daily.steps >= user.stepGoal" class="step-goal-reached"><Star :size="17" fill="currentColor" aria-hidden="true" /> Tagesschrittziel erreicht!</p><p v-else-if="user.stepGoal != null">Tagesschrittziel: {{ user.stepGoal.toLocaleString('de-DE') }}</p><p v-if="energy.steps !== null">Zusätzlich geschätzt: {{ calories(energy.steps) }} kcal</p><p v-else-if="daily.steps !== null">Für eine Schätzung bitte das aktuelle Gewicht im Profil eintragen.</p></article>
        <article class="daily-result"><div class="daily-result-title"><Activity :size="19" /><h4>Training</h4></div><p v-if="!daily.training.length && !daily.workouts.length">Heute noch kein Training eingetragen.</p><ul v-else class="daily-items"><li v-for="(item, index) in daily.workouts" :key="`workout-${index}`"><span>{{ workoutTitle(item.workout) }} <small>in der App abgeschlossen · {{ energy.workouts[index] === null ? 'Verbrauch nicht schätzbar' : `${calories(energy.workouts[index])} kcal zusätzlich geschätzt` }}</small></span></li><li v-for="(item, index) in daily.training" :key="`manual-${item.id}`"><span>{{ item.name }} <small>{{ item.minutes }} Min. · manuell · {{ energy.training[index] === null ? 'Verbrauch nicht schätzbar' : `${calories(energy.training[index])} kcal zusätzlich geschätzt` }}</small></span><button type="button" class="daily-link" :disabled="busy" :aria-label="`${item.name} löschen`" @click="remove('training', item.id)">Löschen</button></li></ul></article>
        <article class="daily-result"><div class="daily-result-title"><Scale :size="19" /><h4>Gewicht</h4></div><strong v-if="daily.weight !== null">{{ calories(daily.weight) }} <small>kg</small></strong><p v-else>Noch kein Gewicht im Profil eingetragen.</p><p v-if="daily.weight !== null">Aktuelles Profilgewicht</p></article>
        <article class="daily-result"><div class="daily-result-title"><Target :size="19" /><h4>Ziele</h4></div><p v-if="!daily.goals.length">Noch keine Ziele festgelegt.</p><ul v-else class="daily-items"><li v-for="item in daily.goals" :key="item.id"><label class="goal-check"><input type="checkbox" :checked="item.completed" :disabled="busy" @change="toggleGoal(item, $event)"><span :class="{ 'goal-completed': item.completed }">{{ item.title }}</span></label><button type="button" class="daily-link" :disabled="busy" :aria-label="`${item.title} löschen`" @click="remove('goals', item.id)">Löschen</button></li></ul></article>
        <article class="daily-result"><div class="daily-result-title"><Utensils :size="19" /><h4>Essen</h4></div><p v-if="!daily.meals.length">Heute noch keine Mahlzeit eingetragen.</p><template v-else><strong>{{ calories(totalCalories) }} <small>kcal geschätzt</small></strong><ul class="daily-items"><li v-for="item in daily.meals" :key="item.id"><span>{{ item.name }} · {{ calories(item.kcal) }} kcal <small>{{ item.ingredients.map(ingredient => `${ingredient.name} (${calories(ingredient.grams)} g)`).join(', ') }}</small></span><button type="button" class="daily-link" :disabled="busy" :aria-label="`${item.name} löschen`" @click="remove('meals', item.id)">Löschen</button></li></ul></template></article>
        <article class="daily-result energy-result">
          <div class="daily-result-title"><Activity :size="19" /><h4>Kalorienbilanz</h4></div>
          <template v-if="energy.base !== null">
            <p>Ruheumsatz: {{ calories(energy.resting) }} kcal/Tag</p>
            <p>Tagesumsatz mit Aktivitätsniveau: {{ calories(energy.base) }} kcal</p>
            <p v-for="level in activityLevels" :key="level.id">{{ level.label }}: {{ calories(energy.resting * level.factor) }} kcal/Tag{{ level.id === user.activityLevel ? ' (gewählt)' : '' }}</p>
            <p>Schritte: {{ energy.steps === null ? 'nicht erfasst' : `+ ${calories(energy.steps)} kcal` }}</p>
            <p>Training und Übungen: + {{ calories([...energy.training, ...energy.workouts].reduce((sum, value) => sum + (value ?? 0), 0)) }} kcal</p>
            <p>Essen: − {{ calories(energy.food) }} kcal{{ daily.meals.length ? '' : ' (noch nichts erfasst)' }}</p>
            <strong>{{ calories(energy.balance) }} <small>kcal Differenz</small></strong>
            <p>Geschätzter Verbrauch insgesamt: {{ calories(energy.total) }} kcal. Differenz = Verbrauch minus erfasstes Essen; kein persönliches Essensziel.</p>
            <p>App-Übungen werden nur als vollständig abgeschlossene Einheiten berücksichtigt; unterbrochene Einheiten fehlen.</p>
            <p v-if="[...energy.training, ...energy.workouts].some(value => value === null)">Für mindestens ein Training fehlt eine Schätzung; es ist nicht in der Summe enthalten.</p>
          </template>
          <p v-else>Für den Tagesumsatz bitte Gewicht, Größe, Geburtsdatum, Formel und Aktivitätsniveau im Profil ergänzen bzw. prüfen.</p>
          <p><strong>Achtung:</strong> Der Tagesumsatz enthält bereits typische Bewegung. Zusätzlich addierte Schritte und Trainings können darin oder ineinander enthalten sein und den Wert überschätzen.</p>
          <p>Schritte: grobe Annahme 100 Schritte/Minute und 3 MET. Training: typische MET-Richtwerte, nur Zusatzverbrauch über Ruhe. Tempo, Pausen und tatsächliche Belastung sind unbekannt.</p>
        </article>
      </div>
      <div v-else id="daily-results-panel" class="daily-column daily-results"><h3>Deine Ergebnisse</h3><p class="daily-hint">Tagesdaten nicht verfügbar.</p></div>
    </div>
    <p class="daily-privacy"><Check :size="15" /> Deine Einträge werden nur in diesem Browser auf diesem Gerät gespeichert. Kalorien sind Näherungswerte, keine Ernährungsempfehlung.</p>
  </section>
</template>
