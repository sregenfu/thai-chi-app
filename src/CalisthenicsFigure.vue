<script setup>
import { computed } from 'vue'

const props = defineProps({
  illustration: { type: String, required: true },
  motion: { type: String, default: '' },
  title: { type: String, required: true },
})

const imageUrl = computed(() => `${import.meta.env.BASE_URL}calisthenics/${props.illustration}.png`)
</script>

<template>
  <div class="calisthenics-figure" :class="motion && `calisthenics-motion-${motion}`" role="img" :aria-label="`Bewegungsillustration: ${title}`">
    <img :src="imageUrl" alt="" draggable="false">
  </div>
</template>
