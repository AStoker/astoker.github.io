<script setup lang="ts">
// One numbered section of my page: its heading, an optional note beside it, then whatever
// goes in the default slot. A cousin can hide behind the heading, peeking over the rule
// above it.
//
//   <PageSection :section="work" :cousin="{ id: 'handlebar', at: '70%' }">
//     <template #note><p>{{ work.note }}</p></template>
//     …
//   </PageSection>
import HidingStache from './HidingStache.vue'
import { sections } from '../content'
import type { CousinId, Section } from '../types'

const { section, cousin } = defineProps<{
	/** One of `sections` in content.ts. Its place in that list gives it its number. */
	section: Section
	/** A cousin hiding behind the heading, and how far along the rule it peeks over (`at`). */
	cousin?: { id: CousinId; at?: string }
}>()

defineSlots<{
	/** Sits beside the heading. Left out if not given. */
	note?(): unknown
	/** The section's content, under the heading. */
	default?(): unknown
}>()

const num = String(sections.indexOf(section) + 1).padStart(2, '0')
const titleId = `${section.id}-title`
</script>

<template>
	<section :id="section.id" class="section container" :aria-labelledby="titleId">
		<HidingStache v-if="cousin" :id="cousin.id" class="head-hider" from="top" :at="cousin.at" :size="132">
			<header class="section-head">
				<p class="section-num" aria-hidden="true">{{ num }}</p>
				<h2 :id="titleId" class="section-title">{{ section.title }}</h2>
				<div v-if="$slots.note" class="section-note"><slot name="note" /></div>
			</header>
		</HidingStache>
		<header v-else class="section-head">
			<p class="section-num" aria-hidden="true">{{ num }}</p>
			<h2 :id="titleId" class="section-title">{{ section.title }}</h2>
			<div v-if="$slots.note" class="section-note"><slot name="note" /></div>
		</header>
		<slot />
	</section>
</template>

<style scoped>
.section-head {
	display: grid;
	grid-template-columns: auto 1fr;
	column-gap: 20px;
	align-items: baseline;
	padding-top: 20px;
	margin-bottom: clamp(32px, 5vw, 56px);
	border-top: 1.5px solid var(--ink);
}

/* A cousin hides behind it, so it needs the page's colour to hide behind */
.head-hider .section-head {
	background: var(--paper);
}

.section-num {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 0.85rem;
	font-weight: 600;
	color: var(--red-text);
}

.section-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: clamp(2.2rem, 5vw, 3.6rem);
	font-weight: 560;
	line-height: 1;
	letter-spacing: -0.025em;
	font-variation-settings: var(--display-axes), 'opsz' 144;
}

.section-note {
	grid-column: 2;
	max-width: 48ch;
	margin-top: 14px;
	color: var(--ink-soft);
}

.section-note :deep(p) {
	margin: 0;
}
</style>
