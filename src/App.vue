<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue'
import { Activity, ArrowLeft, ArrowRight, Check, ChevronRight, CircleCheck, Footprints, Heart, History, LayoutDashboard, Pause, PersonStanding, Play, ShieldCheck, Sparkles, Trophy, UserRound, Volume2, VolumeX } from '@lucide/vue'
import MovementFigure from './MovementFigure.vue'
import CalisthenicsFigure from './CalisthenicsFigure.vue'
import DailyDashboard from './DailyDashboard.vue'
import AchievementStats from './AchievementStats.vue'
import { programs, selectedWorkout, workoutTitle } from './workouts.js'
import { STEP_DURATION_MS, formatTime, remainingTime } from './timer.js'
import { activityLevels } from './calories.js'
import { localRequest } from './localStore.js'

const fittedTitles = new WeakMap()
const vFitExerciseTitle = {
  mounted(element) {
    const mobile = window.matchMedia('(max-width: 600px)')
    const fit = () => {
      element.style.fontSize = ''
      if (!mobile.matches || !element.clientWidth) return
      const fontSize = parseFloat(window.getComputedStyle(element).fontSize)
      const range = document.createRange()
      range.selectNodeContents(element)
      const textWidth = range.getBoundingClientRect().width
      if (textWidth > element.clientWidth) {
        element.style.fontSize = `${fontSize * (element.clientWidth - 1) / textWidth}px`
      }
    }
    let parentWidth = 0
    const observer = new ResizeObserver(entries => {
      const width = entries[0].contentRect.width
      if (width !== parentWidth) {
        parentWidth = width
        fit()
      }
    })
    observer.observe(element.parentElement)
    mobile.addEventListener('change', fit)
    fittedTitles.set(element, { fit, observer, mobile })
    fit()
  },
  updated(element) {
    fittedTitles.get(element).fit()
  },
  unmounted(element) {
    const { fit, observer, mobile } = fittedTitles.get(element)
    observer.disconnect()
    mobile.removeEventListener('change', fit)
    fittedTitles.delete(element)
  },
}

const user = ref({ name: 'Mein Profil', weight: null, height: null, birthDate: null, energyFormula: null, activityLevel: null, stepGoal: null, startWeight: null, startWeightDate: null, startWeightDateUnknown: false })
const page = ref('dashboard')
const activeWorkout = ref(null)
const progress = ref({ steps: {}, selections: {}, completions: [], total: 0 })
const profile = reactive({ name: 'Mein Profil', startWeight: '', startWeightDate: '', weight: '', height: '', birthDate: '', energyFormula: '', activityLevel: '', stepGoal: '' })
const error = ref('')
const notice = ref('')
const busy = ref(false)
const selectionSaving = ref(false)
const loading = ref(true)
const audioEnabled = ref(false)
const speaking = ref(false)
const voices = ref([])
const selectedVoice = ref(localStorage.getItem('taichi-voice') || '')
const speechRate = ref(1)
const repetitions = ref(6)
const timerRunning = ref(false)
const remaining = ref(STEP_DURATION_MS)
const workoutStarted = ref(false)
const previewIndex = ref(null)
const previewDialog = ref(null)
let deadline = 0
let timerId = null
let workoutVersion = 0
let speechVersion = 0
const speechAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
const stepIndex = computed(() => progress.value.steps[activeWorkout.value?.id] ?? 0)
const currentStep = computed(() => activeWorkout.value?.steps[stepIndex.value])
const activeProgram = computed(() => programs.find(program => program.id === activeWorkout.value?.programId))
const selectionPreviewStep = computed(() => previewIndex.value === null ? null : activeProgram.value?.steps[previewIndex.value])
const exerciseSections = computed(() => {
  const program = activeProgram.value
  if (!program) return []
  const sections = program.sections ?? [{ title: '', start: 0 }]
  return sections.map((section, index) => ({
    ...section,
    steps: program.steps.slice(section.start, sections[index + 1]?.start).map((step, offset) => ({ step, index: section.start + offset })),
  }))
})
const recent = computed(() => progress.value.completions.slice(0, 5))
const germanVoices = computed(() => voices.value.filter(voice => /^de(?:-|_|$)/i.test(voice.lang)).sort((a, b) => Number(b.localService) - Number(a.localService) || a.name.localeCompare(b.name, 'de')))
const selectedVoiceMissing = computed(() => selectedVoice.value && !germanVoices.value.some(voice => voice.voiceURI === selectedVoice.value))
const elapsed = computed(() => stepIndex.value * STEP_DURATION_MS + STEP_DURATION_MS - remaining.value)
const repetitionsValid = computed(() => Number.isInteger(repetitions.value) && repetitions.value >= 2 && repetitions.value <= 12)

function difficultyTone(level) {
  if (level === 'Mittel') return 'medium'
  if (level === 'Schwer') return 'hard'
  return 'easy'
}

async function request(url, options = {}) {
  return localRequest(url, options)
}

function clearMessages() { error.value = ''; notice.value = '' }
function stopSpeech() {
  speechVersion += 1
  if (speechAvailable) window.speechSynthesis.cancel()
  speaking.value = false
}
function speakStep() {
  if (!speechAvailable || !currentStep.value) return
  const repetitionText = currentStep.value.repeat ? `Als Richtwert ${repetitions.value} Wiederholungen in einer Minute. ${currentStep.value.repeat} zählt als eine Wiederholung.` : ''
  speak(`${currentStep.value.title}. ${currentStep.value.instruction} ${repetitionText}`)
}
function speak(text) {
  if (!speechAvailable) return
  if (selectedVoiceMissing.value) { error.value = 'Die gewählte Stimme ist nicht verfügbar. Bitte wähle eine andere Stimme.'; return }
  stopSpeech()
  const utterance = new SpeechSynthesisUtterance(text)
  const version = speechVersion
  utterance.lang = 'de-DE'
  utterance.rate = Number(speechRate.value)
  const voice = germanVoices.value.find(item => item.voiceURI === selectedVoice.value) || germanVoices.value[0]
  if (voice) utterance.voice = voice
  utterance.onend = () => { if (version === speechVersion) speaking.value = false }
  utterance.onerror = (event) => {
    if (version !== speechVersion) return
    speaking.value = false
    if (event.error !== 'canceled' && event.error !== 'interrupted') error.value = 'Die Sprachausgabe konnte nicht gestartet werden. Bitte prüfe die Stimmeinstellungen deines Browsers.'
  }
  speaking.value = true
  window.speechSynthesis.speak(utterance)
}
function toggleAudio() {
  audioEnabled.value = !audioEnabled.value
  if (audioEnabled.value && workoutStarted.value) speakStep()
  else stopSpeech()
}
function updateVoices() {
  if (speechAvailable) voices.value = window.speechSynthesis.getVoices()
}
function changeVoice() {
  localStorage.setItem('taichi-voice', selectedVoice.value)
  clearMessages()
}
function stopTimer() {
  if (timerId !== null) window.clearInterval(timerId)
  timerId = null
  timerRunning.value = false
}
function pauseTimer() {
  if (!timerRunning.value) return
  remaining.value = remainingTime(deadline, Date.now())
  stopTimer()
  stopSpeech()
}
function startTimer() {
  if (busy.value || selectionSaving.value || timerRunning.value || !currentStep.value) return
  if (!repetitionsValid.value) {
    error.value = 'Bitte wähle zwischen 2 und 12 Wiederholungen.'
    return
  }
  clearMessages()
  workoutStarted.value = true
  timerRunning.value = true
  deadline = Date.now() + remaining.value
  if (audioEnabled.value) speakStep()
  timerId = window.setInterval(tick, 250)
  tick()
}
function tick() {
  if (!timerRunning.value) return
  remaining.value = remainingTime(deadline, Date.now())
  if (remaining.value === 0) {
    stopTimer()
    void completeStep()
  }
}
function numbers(source) {
  return { ...source, weight: source.weight === '' || source.weight === null ? null : Number(source.weight), height: source.height === '' || source.height === null ? null : Number(source.height) }
}
function copyProfile() {
  Object.assign(profile, { name: user.value.name, startWeight: user.value.startWeight ?? '', startWeightDate: user.value.startWeightDate ?? '', weight: user.value.weight ?? '', height: user.value.height ?? '', birthDate: user.value.birthDate ?? '', energyFormula: user.value.energyFormula ?? '', activityLevel: user.value.activityLevel ?? '', stepGoal: user.value.stepGoal ?? '' })
}
function navigate(destination) {
  workoutVersion += 1; stopTimer(); stopSpeech(); clearMessages(); page.value = destination
  if (destination === 'profile') copyProfile()
  window.scrollTo({ top: 0, behavior: 'auto' })
}
function openWorkout(program) {
  if (program.defaultRepetitions && repetitions.value === 6) repetitions.value = program.defaultRepetitions
  const indices = progress.value.selections[program.id] ?? Array.from({ length: Math.min(5, program.steps.length) }, (_, index) => index)
  const workout = selectedWorkout(program, indices)
  if (!workout) {
    error.value = 'Die gespeicherte Übungsauswahl ist ungültig. Bitte wähle die Übungen erneut.'
    return
  }
  activeWorkout.value = workout
  remaining.value = STEP_DURATION_MS
  workoutStarted.value = false
  previewIndex.value = null
  navigate('selection')
}
async function openExercisePreview(index) {
  if (!activeProgram.value?.steps[index]) {
    error.value = 'Die ausgewählte Übung ist nicht verfügbar.'
    return
  }
  previewIndex.value = index
  await nextTick()
  if (!previewDialog.value) {
    previewIndex.value = null
    error.value = 'Die Übungsvorschau konnte nicht geöffnet werden.'
    return
  }
  previewDialog.value.showModal()
}
function closeExercisePreview() {
  previewDialog.value?.close()
  previewIndex.value = null
}
async function updateSelection(indices) {
  if (selectionSaving.value || workoutStarted.value || busy.value) return false
  const program = activeProgram.value
  const workout = selectedWorkout(program, indices)
  if (!workout) { error.value = 'Die gewählte Übungsauswahl ist ungültig.'; return false }
  const previous = activeWorkout.value
  const previousSelection = progress.value.selections[program.id]
  selectionSaving.value = true
  activeWorkout.value = workout
  progress.value.selections[program.id] = workout.indices
  remaining.value = STEP_DURATION_MS
  clearMessages()
  try {
    await request('/api/workout-selection', { method: 'PUT', body: JSON.stringify({ program: program.id, indices: workout.indices }) })
    return true
  } catch (e) {
    if (previousSelection === undefined) delete progress.value.selections[program.id]
    else progress.value.selections[program.id] = previousSelection
    if (activeWorkout.value?.programId === program.id) activeWorkout.value = previous
    error.value = `Die Übungsauswahl konnte nicht gespeichert werden: ${e.message}`
    return false
  } finally { selectionSaving.value = false }
}
async function continueToWorkout() {
  if (selectionSaving.value || busy.value) return
  const workout = activeWorkout.value
  if (!workout?.id || !workout.steps.length) {
    error.value = 'Bitte wähle mindestens eine Bewegung aus.'
    return
  }
  const savedIndices = progress.value.selections[activeProgram.value.id]
  const selectionIsSaved = Array.isArray(savedIndices)
    && savedIndices.length === workout.indices.length
    && savedIndices.every((index, position) => index === workout.indices[position])
  if (!selectionIsSaved && !await updateSelection(workout.indices)) return
  remaining.value = STEP_DURATION_MS
  workoutStarted.value = false
  navigate('workout')
}
function firstExercises(minutes) {
  return Array.from({ length: minutes }, (_, index) => index)
}
function presetProgress(minutes) {
  return progress.value.steps[selectedWorkout(activeProgram.value, firstExercises(minutes)).id] ?? 0
}
function changeDuration(event) {
  const minutes = Number(event.target.value)
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > activeProgram.value.steps.length) {
    error.value = 'Die gewählte Dauer ist nicht verfügbar.'
    return
  }
  void updateSelection(firstExercises(minutes))
}
function toggleExercise(index, event) {
  const indices = activeWorkout.value.indices.filter(item => item !== index)
  if (event.target.checked) indices.push(index)
  indices.sort((a, b) => a - b)
  void updateSelection(indices)
}
async function completeStep() {
  if (busy.value) return
  const version = workoutVersion
  const workout = activeWorkout.value
  clearMessages(); busy.value = true; stopSpeech()
  try {
    const result = await request('/api/progress', { method: 'POST', body: JSON.stringify({ workout: workout.id, step: stepIndex.value }) })
    progress.value = result
    if (version !== workoutVersion) return
    if (result.completed) {
      page.value = 'finished'
      if (audioEnabled.value) speak('Deine Einheit ist beendet und wurde gespeichert.')
    } else {
      remaining.value = STEP_DURATION_MS
      deadline = Date.now() + STEP_DURATION_MS
      timerRunning.value = true
      if (audioEnabled.value) speakStep()
      timerId = window.setInterval(tick, 250)
    }
  } catch (e) { error.value = e.message } finally { busy.value = false }
}
async function saveProfile() {
  clearMessages(); busy.value = true
  try {
    const result = await request('/api/profile', { method: 'PUT', body: JSON.stringify({ ...numbers(profile), startWeight: profile.startWeight === '' ? null : Number(profile.startWeight) }) })
    user.value = result.user
    copyProfile()
    notice.value = 'Dein Profil wurde gespeichert.'
  } catch (e) { error.value = e.message } finally { busy.value = false }
}
function dateLabel(value) {
  return new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value))
}
onMounted(async () => {
  if (speechAvailable) {
    updateVoices()
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices)
  }
  try {
    const result = await request('/api/session')
    user.value = result.user
    progress.value = await request('/api/progress')
    copyProfile()
  } catch (e) { error.value = e.message } finally { loading.value = false }
})
onUnmounted(() => {
  stopTimer()
  stopSpeech()
  if (speechAvailable) window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
})
</script>

<template>
  <div v-if="loading" class="loading">Einen Moment bitte …</div>
  <div v-else class="app-shell">
    <header class="app-header">
      <div class="brand"><span class="brand-symbol">✦</span><span>still <i>&</i> stark<small>BEWEGUNG IN DEINEM TEMPO</small></span></div>
      <nav class="main-nav" aria-label="Hauptnavigation">
        <button aria-label="Übersicht" title="Übersicht" :class="{ active: page === 'dashboard' }" :aria-current="page === 'dashboard' ? 'page' : undefined" @click="navigate('dashboard')"><LayoutDashboard :size="19" aria-hidden="true" /><span class="main-nav-label">Übersicht</span></button>
        <button aria-label="Übungen" title="Übungen" :class="{ active: page === 'programs' || page === 'selection' || page === 'workout' || page === 'finished' }" :aria-current="['programs', 'selection', 'workout', 'finished'].includes(page) ? 'page' : undefined" @click="navigate('programs')"><PersonStanding :size="19" aria-hidden="true" /><span class="main-nav-label">Übungen</span></button>
        <button aria-label="Meine Erfolge" title="Meine Erfolge" :class="{ active: page === 'history' }" :aria-current="page === 'history' ? 'page' : undefined" @click="navigate('history')"><Trophy :size="19" aria-hidden="true" /><span class="main-nav-label">Meine Erfolge</span></button>
        <button aria-label="Mein Profil" title="Mein Profil" :class="{ active: page === 'profile' }" :aria-current="page === 'profile' ? 'page' : undefined" @click="navigate('profile')"><UserRound :size="18" aria-hidden="true" /><span class="main-nav-label">Mein Profil</span></button>
      </nav>
      <div class="header-account"><span>{{ user.name }}</span></div>
    </header>
    <div class="main-wrap">
      <main class="content">
        <p v-if="error" class="alert error" role="alert">{{ error }}</p><p v-if="notice" class="alert success" role="status">{{ notice }}</p>
        <DailyDashboard v-if="['dashboard', 'programs', 'selection', 'workout', 'finished'].includes(page)" :request="request" :user="user" :completed-count="progress.total" :focused="page !== 'dashboard'" :show-mobile-tabs="page === 'dashboard'" @weight-changed="user = $event; copyProfile()">
        <template v-if="page === 'dashboard'">
          <div class="section-intro dashboard-intro"><div><span class="eyebrow">DEIN PERSÖNLICHER RAUM</span><h1>Hallo, <em>{{ user.name }}.</em></h1><p>Schön, dass du dir heute Zeit für dich nimmst.</p></div><div class="date-mark">BEWEGUNG<br><strong>MIT GEFÜHL</strong></div></div>
          <section class="hero-card dashboard-hero"><div class="hero-copy"><span class="eyebrow light">DEIN MOMENT DER RUHE</span><h2>Finde deine<br><em>innere Balance.</em></h2><p>Sanfte Bewegung, bewusste Schritte und Zeit nur für dich. Starte dort, wo es sich gut anfühlt.</p><button class="button button-gold" @click="navigate('programs')">Übungen entdecken <ArrowRight :size="17" /></button></div><div class="hero-art"><div class="art-orbit"></div><MovementFigure pose="lift" /><span>IN DEINEM TEMPO</span></div></section>
          <section class="stats-row dashboard-stats"><div><span class="stat-icon"><CircleCheck :size="20" /></span><div><strong>{{ progress.total }}</strong><small>Abgeschlossene Einheiten</small></div></div><div><span class="stat-icon"><Heart :size="20" /></span><div><strong>{{ programs.length }}</strong><small>Bewegungsarten</small></div></div><div><span class="stat-icon"><Footprints :size="20" /></span><div><strong>Dein Tempo</strong><small>Jeder Schritt zählt</small></div></div></section>
          <div class="section-heading dashboard-movement-heading"><div><span class="eyebrow">FÜR DICH AUSGEWÄHLT</span><h2>Deine Bewegungen</h2></div><button class="text-link" @click="navigate('programs')">Alle Übungen <ArrowRight :size="16" /></button></div>
          <div class="dashboard-movement-icons" role="group" aria-label="Bewegungsarten">
            <button v-for="workout in programs" :key="workout.id" type="button" class="dashboard-movement-icon" :aria-label="`${workout.title} öffnen`" :title="workout.title" @click="openWorkout(workout)">
              <CalisthenicsFigure v-if="workout.id === 'calisthenics'" :illustration="workout.steps[0].illustration" :motion="workout.steps[0].motion" :title="workout.steps[0].title" aria-hidden="true" />
              <MovementFigure v-else :pose="workout.steps[0].pose" :motion="workout.steps[0].motion" :dumbbells="!!workout.steps[0].dumbbells" aria-hidden="true" />
            </button>
          </div>
          <div class="program-grid dashboard-program-grid"><article v-for="(workout, index) in programs" :key="workout.id" class="program-card"><div class="program-card-top"><span class="program-icon"><Activity v-if="index === 0 || workout.id === 'calisthenics'" :size="20" /><Footprints v-else-if="index === 1" :size="20" /><PersonStanding v-else-if="workout.id === 'yoga'" :size="20" /><Heart v-else :size="20" /></span><span class="card-number">0{{ index + 1 }}</span></div><span class="eyebrow">{{ workout.category }}</span><h3>{{ workout.title }} <span class="chinese-name" lang="zh-Hans">{{ workout.chinese }}</span></h3><p>{{ workout.description }}</p><div class="card-bottom"><span>1–{{ workout.steps.length }} Min. · frei wählbar</span><button :aria-label="`${workout.title} öffnen`" @click="openWorkout(workout)"><ArrowRight :size="18" /></button></div></article></div>
          <div class="safety dashboard-safety"><ShieldCheck :size="19" /><span>Bewege dich schmerzfrei und in deinem Tempo. Bei Schmerzen, Schwindel oder Unwohlsein pausiere. Bei gesundheitlichen Fragen kläre die Übungen vorher ärztlich ab.</span></div>
        </template>
        <template v-else-if="page === 'programs'">
          <div class="section-intro"><div><span class="eyebrow">ZEIT FÜR BEWEGUNG</span><h1>Finde deinen <em>Rhythmus.</em></h1><p>Wähle deine Bewegungen und ihre Anzahl bestimmt die Dauer. Jede Bewegung dauert eine Minute und die nächste startet automatisch.</p></div></div>
          <div class="program-grid program-selection-grid"><article v-for="(workout, index) in programs" :key="workout.id" class="program-card"><div class="program-card-top"><span class="program-icon"><Activity v-if="index === 0 || workout.id === 'calisthenics'" :size="20" /><Footprints v-else-if="index === 1" :size="20" /><PersonStanding v-else-if="workout.id === 'yoga'" :size="20" /><Heart v-else :size="20" /></span><span class="card-number">0{{ index + 1 }}</span></div><span class="eyebrow">{{ workout.category }}</span><h3>{{ workout.title }} <span class="chinese-name" lang="zh-Hans">{{ workout.chinese }}</span></h3><p>{{ workout.description }}</p><div class="card-bottom"><span>1–{{ workout.steps.length }} Min. · frei wählbar</span><button :aria-label="`${workout.title} öffnen`" @click="openWorkout(workout)"><ArrowRight :size="18" /></button></div></article></div>
        </template>
        <template v-else-if="page === 'selection' && activeWorkout">
          <button class="back-link selection-back-link" aria-label="Zurück zu den Bewegungsarten" title="Zurück zu den Bewegungsarten" @click="navigate('programs')"><ArrowLeft :size="16" /><span>Bewegungsarten</span></button>
          <div class="workout-heading selection-heading"><div><span class="eyebrow">{{ activeProgram.category }}</span><h1>{{ activeProgram.title }} <span class="chinese-name" lang="zh-Hans">{{ activeProgram.chinese }}</span></h1><p>Wähle die Bewegungen für deine Einheit.</p></div><span class="step-badge">{{ activeWorkout.indices.length }} ausgewählt</span></div>
          <div class="duration-setting">
            <label for="selection-duration">Dauer der Einheit</label>
            <select id="selection-duration" :value="activeWorkout.minutes" :disabled="busy || selectionSaving" @change="changeDuration">
              <option v-if="!activeWorkout.minutes" :value="0" disabled>Keine Bewegung gewählt</option>
              <option v-for="minutes in activeProgram.steps.length" :key="minutes" :value="minutes">{{ minutes }} {{ minutes === 1 ? 'Minute' : 'Minuten' }}{{ presetProgress(minutes) ? ` · Schritt ${presetProgress(minutes) + 1} offen` : '' }}</option>
            </select>
            <p>Bei der Minutenwahl werden zuerst so viele Bewegungen ausgewählt. Du kannst die Auswahl unten anpassen.</p>
          </div>
          <fieldset class="exercise-list exercise-selection" :disabled="busy || selectionSaving">
            <legend class="exercise-legend">Bewegungen für {{ activeProgram.title }}</legend>
            <p>Wähle mindestens eine Bewegung. Die kleine Figur zeigt die Haltung; die Anleitung hörst du während der Einheit.</p>
            <section v-for="section in exerciseSections" :key="section.start" class="exercise-section">
              <h3 v-if="section.title">{{ section.title }}</h3>
              <ol :start="section.start + 1">
                <li v-for="{ step, index } in section.steps" :key="index" class="exercise-list-item-illustrated">
                  <input :id="`selection-${activeProgram.id}-${index}`" type="checkbox" :checked="activeWorkout.indices.includes(index)" :aria-label="`${step.title} auswählen (${step.level || 'Leicht'})`" @change="toggleExercise(index, $event)">
                  <button type="button" class="exercise-figure-preview" :class="`difficulty-${difficultyTone(step.level)}`" :aria-label="`${step.title} Vorschau öffnen (${step.level || 'Leicht'})`" aria-haspopup="dialog" :title="`${step.title} Vorschau öffnen`" @click="openExercisePreview(index)">
                    <CalisthenicsFigure v-if="activeProgram.id === 'calisthenics'" class="exercise-list-figure" :illustration="step.illustration" :motion="step.motion" :title="step.title" />
                    <MovementFigure v-else class="exercise-list-figure" :pose="step.pose" :motion="step.motion" :dumbbells="!!step.dumbbells" />
                  </button>
                  <div class="exercise-option-copy">
                    <label class="exercise-option-label" :for="`selection-${activeProgram.id}-${index}`">{{ step.title }} <span class="chinese-name" lang="zh-Hans">{{ step.chinese }}</span></label>
                    <div class="exercise-option-meta">
                      <span class="exercise-level" :class="`difficulty-${difficultyTone(step.level)}`">{{ step.level || 'Leicht' }}</span>
                      <button type="button" class="exercise-preview-link" :aria-label="`${step.title} kurz ansehen`" @click="openExercisePreview(index)">Kurz ansehen</button>
                    </div>
                  </div>
                </li>
              </ol>
            </section>
          </fieldset>
          <div class="selection-actions">
            <p v-if="!activeWorkout.steps.length" role="status">Bitte wähle mindestens eine Bewegung aus.</p>
            <button class="button button-gold" :disabled="!activeWorkout.id || busy || selectionSaving" @click="continueToWorkout">Weiter zur Einheit <ArrowRight :size="17" /></button>
          </div>
          <dialog v-if="selectionPreviewStep" ref="previewDialog" class="exercise-preview-dialog" aria-labelledby="exercise-preview-title" @close="previewIndex = null" @click.self="closeExercisePreview">
            <div class="exercise-preview-content">
              <div class="exercise-preview-visual">
                <CalisthenicsFigure v-if="activeProgram.id === 'calisthenics'" :illustration="selectionPreviewStep.illustration" :motion="selectionPreviewStep.motion" :title="selectionPreviewStep.title" />
                <MovementFigure v-else :pose="selectionPreviewStep.pose" :motion="selectionPreviewStep.motion" :dumbbells="!!selectionPreviewStep.dumbbells" />
              </div>
              <div class="exercise-preview-copy">
                <button type="button" class="exercise-preview-close" autofocus @click="closeExercisePreview">Schließen</button>
                <span class="exercise-level exercise-preview-level" :class="`difficulty-${difficultyTone(selectionPreviewStep.level)}`">{{ selectionPreviewStep.level || 'Leicht' }}</span>
                <h2 id="exercise-preview-title" v-fit-exercise-title>{{ selectionPreviewStep.title }} <span class="chinese-name" lang="zh-Hans">{{ selectionPreviewStep.chinese }}</span></h2>
                <p>{{ selectionPreviewStep.instruction }}</p>
                <button type="button" class="button button-outline" @click="closeExercisePreview">Zurück zur Auswahl</button>
              </div>
            </div>
          </dialog>
        </template>
        <template v-else-if="page === 'workout' && activeWorkout">
          <button class="back-link" @click="navigate(workoutStarted ? 'programs' : 'selection')"><ArrowLeft :size="16" /> {{ workoutStarted ? 'Alle Bewegungsarten' : 'Auswahl ändern' }}</button>
          <div class="workout-heading"><div><span class="eyebrow">{{ activeWorkout.category }}</span><h1>{{ activeWorkout.title }} <span class="chinese-name" lang="zh-Hans">{{ activeWorkout.chinese }}</span></h1><p>{{ activeWorkout.subtitle }} · {{ activeWorkout.duration }}</p></div><span v-if="currentStep" class="step-badge">SCHRITT {{ stepIndex + 1 }} / {{ activeWorkout.steps.length }}</span></div>
          <div v-if="activeProgram.id === 'chair-yoga'" class="safety"><ShieldCheck :size="19" /><span>Nutze einen stabilen Stuhl ohne Rollen, möglichst mit der Lehne an einer Wand. Halte dich im Stand sicher fest und atme weiter. Schwere Übungen sind optional; mache Pausen oder wähle leichtere Varianten. Bei Schmerzen, Schwindel oder Unsicherheit unterbrechen; bei gesundheitlichen Fragen vorher ärztlichen Rat einholen.</span></div>
          <div v-else-if="activeProgram.id === 'yoga'" class="safety"><ShieldCheck :size="19" /><span>Für Bodenübungen eine rutschfeste Matte und bei Bedarf ein Kissen verwenden. Gehe nur auf den Boden und stehe wieder auf, wenn das sicher möglich ist; nutze dafür eine stabile Stütze. Alternativen im Sitzen sind jederzeit in Ordnung. Bei Schmerzen, Schwindel oder Unwohlsein pausieren; schwere Varianten sind freiwillig.</span></div>
          <div v-else-if="activeProgram.id === 'calisthenics'" class="safety"><ShieldCheck :size="19" /><span>Nutze für Bodenübungen eine rutschfeste Matte und genügend freien Platz. Springen ist optional; wähle leichtere Varianten und bewege dich nur so weit, wie es angenehm ist. Bei Schmerzen, Schwindel oder Unsicherheit unterbrechen; bei gesundheitlichen Fragen vorher ärztlichen Rat einholen.</span></div>
          <div v-else-if="activeProgram.defaultRepetitions" class="safety"><ShieldCheck :size="19" /><span>Beginne langsam und mache Pausen, auch vor Ablauf der Minute. Nutze einen stabilen Stuhl ohne Rollen und genügend freien Platz. <template v-if="activeProgram.id === 'krafttraining'">Beginne ohne Gewicht oder mit 0,5 kg; 1 kg nur, wenn die Bewegung gut kontrollierbar bleibt. Lege Hanteln vor Übungen mit Stütze sicher ab. Atme weiter und halte die Luft nicht an. </template>Bei Schmerzen, Schwindel oder Unsicherheit unterbrechen; bei gesundheitlichen Fragen vorher ärztlichen Rat einholen.</span></div>
          <div v-if="currentStep" class="step-progress" role="progressbar" :aria-valuenow="stepIndex" :aria-valuemax="activeWorkout.steps.length" aria-valuemin="0" aria-label="Abgeschlossene Schritte"><span :style="{ width: `${stepIndex / activeWorkout.steps.length * 100}%` }"></span></div>
          <div v-if="currentStep" class="workout-layout">
            <div class="illustration-panel"><span class="illustration-label">DEINE BEWEGUNG</span><CalisthenicsFigure v-if="activeProgram.id === 'calisthenics'" :illustration="currentStep.illustration" :motion="currentStep.motion" :title="currentStep.title" /><MovementFigure v-else :pose="currentStep.pose" :motion="currentStep.motion" :dumbbells="!!currentStep.dumbbells" /><span class="illustration-note">Schematische Darstellung – Anleitung beachten</span></div>
            <div class="instruction-panel">
              <span class="eyebrow">ABSCHNITT {{ String(stepIndex + 1).padStart(2, '0') }}</span><h2 v-fit-exercise-title>{{ currentStep.title }} <span class="chinese-name" lang="zh-Hans">{{ currentStep.chinese }}</span></h2><span class="exercise-level">{{ currentStep.level || 'Leicht' }}</span><p class="instruction">{{ currentStep.instruction }}</p>
              <div class="timer-display" aria-label="Timer"><div><span>NOCH IN DIESEM ABSCHNITT</span><strong>{{ formatTime(remaining) }}</strong></div><div><span>EINHEITSZEIT</span><strong>{{ formatTime(Math.floor(elapsed / 1000) * 1000) }} <small>/ {{ formatTime(activeWorkout.minutes * STEP_DURATION_MS) }}</small></strong></div></div>
              <div class="repetition-setting"><label for="repetitions">Wiederholungen pro Bewegungsübung</label><input id="repetitions" v-model.number="repetitions" type="number" min="2" max="12" step="1" :disabled="workoutStarted" /><p>Wähle vor dem Start 2 bis 12 als Richtwert. <template v-if="repetitionsValid">Bei {{ repetitions }} sind es etwa {{ (60 / repetitions).toFixed(1).replace('.', ',') }} Sekunden pro Wiederholung.</template> Die App zählt deine Bewegungen nicht.</p><p v-if="currentStep.repeat"><strong>Eine Wiederholung:</strong> {{ currentStep.repeat }}. Bewege dich ruhig und nur so weit, wie es angenehm ist.</p><p v-else>Dieser Abschnitt dient dem Ankommen oder Ausklingen; hier musst du nichts zählen.</p></div>
              <div class="audio-controls"><button v-if="speechAvailable" class="audio-toggle" :aria-pressed="audioEnabled" @click="toggleAudio"><Volume2 v-if="audioEnabled" :size="18" /><VolumeX v-else :size="18" /> {{ audioEnabled ? 'Vorlesen an' : 'Vorlesen einschalten' }}</button><button v-if="speechAvailable && audioEnabled && workoutStarted" class="audio-replay" @click="speaking ? stopSpeech() : speakStep()"><Pause v-if="speaking" :size="16" /><Play v-else :size="16" /> {{ speaking ? 'Stoppen' : 'Erneut anhören' }}</button><p v-if="!speechAvailable">Sprachausgabe ist in diesem Browser nicht verfügbar.</p></div>
              <div v-if="speechAvailable" class="voice-settings"><label for="voice">Deutsche Stimme <small>(je nach Gerät auch männliche oder weibliche Stimmen)</small></label><select id="voice" v-model="selectedVoice" @change="changeVoice"><option value="">Automatisch · bevorzugt lokale Stimme</option><option v-if="selectedVoiceMissing" :value="selectedVoice" disabled>Gespeicherte Stimme nicht verfügbar</option><option v-for="voice in germanVoices" :key="voice.voiceURI" :value="voice.voiceURI">{{ voice.name }} · {{ voice.lang }}{{ voice.localService ? ' · lokal' : '' }}</option></select><p v-if="!germanVoices.length">Keine deutsche Stimme gemeldet. Die automatische Browserstimme kann trotzdem verfügbar sein.</p><div class="voice-rate"><label for="speech-rate">Sprechtempo: {{ Number(speechRate).toFixed(1).replace('.', ',') }}×</label><input id="speech-rate" v-model.number="speechRate" type="range" min="0.8" max="1.2" step="0.1"><button type="button" class="audio-replay" @click="speak('Hallo. So klingt meine Stimme für deine Übungen.')"><Volume2 :size="16" /> Stimme testen</button></div></div>
              <div class="step-actions"><p v-if="!workoutStarted">Drücke Start, wenn du bereit bist. Jeder Abschnitt dauert 60 Sekunden.</p><p v-else-if="busy">Der nächste Abschnitt wird gespeichert …</p><p v-else-if="timerRunning">Der nächste Abschnitt beginnt automatisch. Du kannst jederzeit pausieren.</p><p v-else>Der Timer ist pausiert. Dein aktueller Abschnitt bleibt erhalten.</p><button v-if="!timerRunning" class="button button-gold wide" :disabled="busy || selectionSaving" @click="startTimer"><Play :size="18" /> {{ workoutStarted ? 'Fortsetzen' : 'Einheit starten' }}</button><button v-else class="button button-outline wide" @click="pauseTimer"><Pause :size="18" /> Pause</button></div>
            </div>
          </div>
          <div class="safety"><ShieldCheck :size="19" /><span>Die Illustrationen zeigen vereinfachte Grundhaltungen, nicht den vollständigen Ablauf jeder Übung. Lies oder höre die Beschreibung und bewege dich nur so weit, wie es angenehm ist. Bei Schmerzen, Schwindel oder Unsicherheit unterbrechen; bei gesundheitlichen Fragen vorher ärztlichen Rat einholen.</span></div>
        </template>
        <template v-else-if="page === 'finished'">
          <section class="finished-card"><span class="finished-icon"><Check :size="28" /></span><span class="eyebrow">EINHEIT ABGESCHLOSSEN</span><h1>Deine Zeit <em>für dich.</em></h1><p>Die Zeit für {{ activeWorkout.title }} ist abgelaufen und die Einheit ist in deinen Erfolgen gespeichert. Die Wiederholungen wurden nicht automatisch gezählt.</p><div class="finished-actions"><button class="button button-gold" @click="navigate('history')">Meine Erfolge <ArrowRight :size="17" /></button><button class="button button-outline" @click="navigate('programs')">Weitere Übungen</button></div></section>
        </template>
        <div v-if="page === 'dashboard' && recent.length" class="recent-line"><History :size="16" /> Zuletzt: {{ workoutTitle(recent[0].workout) }} am {{ dateLabel(recent[0].completedAt) }} <button @click="navigate('history')">Alle Erfolge <ChevronRight :size="14" /></button></div>
        </DailyDashboard>
        <template v-else-if="page === 'history'">
          <div class="section-intro"><div><span class="eyebrow">DEIN WEG</span><h1>Deine <em>Erfolge.</em></h1><p>Jede abgeschlossene Einheit ist ein Moment für dich.</p></div></div>
          <div class="history-summary"><strong>{{ progress.total }}</strong><span>abgeschlossene {{ progress.total === 1 ? 'Einheit' : 'Einheiten' }}</span></div>
          <AchievementStats :request="request" :user="user" />
          <div v-if="progress.completions.length" class="history-list"><article v-for="(item, index) in progress.completions" :key="`${item.completedAt}-${index}`"><span class="program-icon"><Check :size="19" /></span><div><strong>{{ workoutTitle(item.workout) }}</strong><small>Einheit abgeschlossen</small></div><time :datetime="item.completedAt">{{ dateLabel(item.completedAt) }}</time></article><p v-if="progress.total > progress.completions.length" class="history-note">Hier siehst du deine letzten {{ progress.completions.length }} Einheiten.</p></div>
          <div v-else class="empty-card"><Sparkles :size="24" /><h2>Dein erster Schritt wartet.</h2><p>Abgeschlossene Übungen erscheinen hier.</p><button class="button button-gold" @click="navigate('programs')">Übungen entdecken <ArrowRight :size="17" /></button></div>
        </template>
        <template v-else-if="page === 'profile'">
          <div class="section-intro"><div><span class="eyebrow">GANZ PERSÖNLICH</span><h1>Dein <em>Profil.</em></h1><p>Deine Angaben bleiben auf diesem Computer.</p></div></div>
          <form class="profile-card form-grid" @submit.prevent="saveProfile">
            <h2>Persönliche Angaben</h2>
            <p>Die Angaben zu Körpermaßen und Kalorienberechnung sind freiwillig.</p>
            <label>Dein Name<input v-model="profile.name" required maxlength="80" autocomplete="name"></label>
            <div class="form-row">
              <label>Startgewicht in kg <small>Erster Wert im Gewichtsverlauf</small><input v-model="profile.startWeight" type="number" min="20" max="500" step="0.1" :required="user.startWeight !== null"></label>
              <label>Startdatum <small>Freiwillig; leer lassen, wenn unbekannt</small><input v-model="profile.startWeightDate" type="date"></label>
            </div>
            <div class="form-row">
              <label>Aktuelles Gewicht in kg <small>freiwillig</small><input v-model="profile.weight" type="number" min="20" max="500" step="0.1"></label>
              <label>Größe in cm <small>freiwillig</small><input v-model="profile.height" type="number" min="80" max="250" step="0.1"></label>
            </div>
            <label>Tagesschrittziel <small>Freiwillig; Änderungen gelten ab dieser Woche, frühere Wochen bleiben erhalten.</small><input v-model.number="profile.stepGoal" type="number" min="1" max="200000" step="1" placeholder="z. B. 5000"></label>
            <label>Geburtsdatum <small>Freiwillig; für die Altersberechnung bei Erwachsenen</small><input v-model="profile.birthDate" type="date"></label>
            <label>Formel für den Ruheumsatz <small>Die verwendete Formel bietet nur diese zwei Varianten. Ohne Auswahl wird kein Tagesumsatz berechnet.</small><select v-model="profile.energyFormula"><option value="">Nicht angegeben</option><option value="female">Weibliche Formel</option><option value="male">Männliche Formel</option></select></label>
            <label>Alltägliche Aktivität <small>Typische Bewegung ist darin bereits enthalten.</small><select v-model="profile.activityLevel"><option value="">Nicht angegeben</option><option v-for="level in activityLevels" :key="level.id" :value="level.id">{{ level.label }}</option></select></label>
            <button class="button button-gold" :disabled="busy">Änderungen speichern <Check :size="17" /></button>
            <div class="privacy"><ShieldCheck :size="18" /><span>Alle Daten werden nur in diesem Browser auf diesem Gerät gespeichert. Browserdaten löschen kann auch die App-Daten entfernen.</span></div>
          </form>
        </template>
        <footer v-if="!['programs', 'selection', 'workout', 'finished'].includes(page)">STILL & STARK <span>✦</span> EIN MOMENT NUR FÜR DICH</footer>
      </main>
    </div>
  </div>
</template>
