<script setup lang="ts">
// Across the top of the page while the time machine has my site in another year: which year,
// what the web was like then, and the way back. Each year's stylesheet dresses it up too.
import { computed, nextTick, useTemplateRef } from 'vue'
import { timeMachine } from '../content'
import { era, setEra } from '../composables/era'

const visiting = computed(() => timeMachine.eras.find((e) => e.id === era.value))
const banner = useTemplateRef<HTMLElement>('banner')

// The banner goes once we're back, so focus moves on to whatever came after it (the header).
async function backToToday() {
	const next = banner.value?.nextElementSibling?.querySelector<HTMLElement>('a[href], button')
	await setEra('now')
	await nextTick()
	next?.focus({ preventScroll: true })
}
</script>

<template>
	<aside v-if="visiting" ref="banner" class="era-banner" :aria-label="timeMachine.title">
		<div class="container inner">
			<p class="text">
				<strong class="name">{{ visiting.name }}</strong>
				{{ timeMachine.visiting(visiting.id) }}
				<span class="note">{{ visiting.note }}</span>
			</p>
			<button type="button" class="btn btn-ghost back" @click="backToToday">{{ timeMachine.back }}</button>
		</div>
	</aside>
</template>

<style scoped>
.era-banner {
	position: relative;
	z-index: 51; /* over the header's shadow, under the skip link */
	background: var(--paper-raised);
	border-bottom: var(--line) solid var(--ink);
}

.inner {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: 10px 24px;
	padding-block: 12px;
}

.text {
	flex: 1 1 40ch;
	margin: 0;
	font-size: 0.95rem;
	line-height: 1.45;
}

.name {
	display: block;
}

.note {
	color: var(--ink-soft);
}

.back {
	flex: none;
	padding: 0.55em 1.1em;
	font-size: 0.9rem;
}
</style>
