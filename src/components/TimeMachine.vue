<script setup lang="ts">
// The time machine: a little timeline of years to dress my site in, oldest first, with today
// at the end. They're radio buttons underneath, so the arrow keys step through time. It sits
// at the bottom of my footer, and in the header while the site is in another year.
//
// A radio group with a title, not a <fieldset> and <legend>: Safari puts a legend in the
// fieldset's border whatever the styles say, so the title couldn't sit beside the timeline
// there, and a year's line over the time machine ran through it.
import { useId, useTemplateRef } from 'vue'
import { timeMachine } from '../content'
import { era, setEra } from '../composables/era'
import type { EraId } from '../types'

const { compact = false, anchor } = defineProps<{
	/** Just the timeline, without the line about why it's there (for the header's). */
	compact?: boolean
	/**
	 * What to keep in place on screen while the page changes height around it. Leave it out
	 * to keep the time machine itself under the pointer.
	 */
	anchor?: () => Element | null | undefined
}>()

const stops: { id: EraId; label: string }[] = [
	...timeMachine.eras.map(({ id }) => ({ id, label: id })),
	{ id: 'now', label: timeMachine.today },
]

// There can be two on the page (footer and header), each its own group of radio buttons
const id = useId()

const machine = useTemplateRef<HTMLElement>('machine')
const travel = (to: EraId) => setEra(to, { anchor: anchor ? anchor() : machine.value })
</script>

<template>
	<div
		ref="machine"
		class="time-machine"
		:class="{ compact }"
		role="radiogroup"
		:aria-labelledby="`${id}-title`"
		:aria-describedby="compact ? undefined : `${id}-why`"
	>
		<span :id="`${id}-title`" class="kicker title">{{ timeMachine.title }}</span>
		<div class="stops" :style="{ '--stops': stops.length }">
			<label v-for="stop in stops" :key="stop.id" class="stop">
				<input
					type="radio"
					:name="`${id}-era`"
					class="dial"
					:value="stop.id"
					:checked="era === stop.id"
					@change="travel(stop.id)"
				/>
				<span class="year">{{ stop.label }}</span>
			</label>
		</div>
		<p v-if="!compact" :id="`${id}-why`" class="why">{{ timeMachine.why }}</p>
	</div>
</template>

<style scoped>
.time-machine {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 6px 20px;
	min-width: 0;
}

/* The header's: the title over the timeline */
.compact {
	flex-direction: column;
	align-items: flex-start;
}

/* The stops sit on a line, joined dot to dot. On a phone they close up to fit. */
.stops {
	position: relative;
	display: flex;
	min-width: 0;
	max-width: 100%; /* in the header's panel too, where the timeline stands in a column */
}

/* From the first dot to the last: half a stop in from each end */
.stops::before {
	content: '';
	position: absolute;
	top: 13px;
	left: calc(50% / var(--stops));
	right: calc(50% / var(--stops));
	border-top: var(--line) solid var(--rule-strong);
}

/* 56px wide, but free to close up (a width, not a flex-basis, so it's also how wide the
   timeline asks to be) */
.stop {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 4px;
	width: 56px;
	min-width: 0;
	padding: 6px 0 4px;
	font-family: var(--font-mono);
	font-size: 0.75rem;
	color: var(--ink-soft);
	border-radius: var(--radius-small);
	cursor: pointer;
}

.stop:hover,
.stop:has(:checked) {
	color: var(--ink);
}

.stop:has(:checked) {
	font-weight: 600;
}

/* The radio button, drawn as a dot on the line: filled for the year you're in */
.dial {
	appearance: none;
	width: 14px;
	height: 14px;
	margin: 0;
	background: var(--paper);
	border: var(--line) solid var(--ink);
	border-radius: 50%;
	cursor: pointer;
	transition:
		background-color 160ms,
		transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.dial:checked {
	background: var(--red);
	border-color: var(--ink);
	transform: scale(1.2);
}

.stop:hover .dial:not(:checked) {
	transform: scale(1.15);
}

/* The ring goes round the whole stop, not just the dot */
.dial:focus-visible {
	outline: none;
}

.stop:has(.dial:focus-visible) {
	outline: var(--focus-width) var(--focus-style) var(--focus);
	outline-offset: 0;
}

.why {
	flex: 1 1 24ch;
	margin: 0;
	font-size: 0.9rem;
	color: var(--ink-soft);
}

:root.reduce-motion .dial {
	transition: none;
}
</style>
