<script setup lang="ts">
// A placeholder for a case study I haven't written up yet.
import { work } from '../content'

defineProps<{
	/** Its number, already padded: "01", "02"… */
	num: string
}>()
</script>

<template>
	<div class="slot">
		<span class="slot-label">{{ work.slotLabel }} {{ num }}</span>
		<span class="slot-num display" aria-hidden="true">{{ num }}</span>
		<span class="slot-status">{{ work.slotStatus }}</span>
	</div>
</template>

<style scoped>
.slot {
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	aspect-ratio: 4 / 5;
	width: 100%; /* never wider than its column, however tall the cards beside it */
	height: 100%; /* as tall as a case study's card beside it, if that's taller */
	padding: 18px 20px;
	border: var(--line) dashed var(--rule-strong);
	border-radius: var(--radius);
	background:
		repeating-linear-gradient(-45deg, transparent 0 11px, var(--hatch) 11px 12px),
		var(--paper);
}

.slot-label,
.slot-status {
	font-family: var(--font-mono);
	font-size: 0.75rem;
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: var(--ink-soft);
}

.slot-status {
	align-self: flex-start;
	padding: 4px 9px;
	border: var(--line) solid currentColor;
	border-radius: var(--radius-round);
}

.slot-num {
	font-size: clamp(4rem, 9vw, 7rem);
	font-weight: 300;
	line-height: 1;
	letter-spacing: -0.04em;
	color: color-mix(in srgb, var(--ink) 58%, transparent); /* over 3:1 even on the hatching, enough for type this big */
	font-variation-settings: var(--display-axes), 'opsz' 144;
}

@media (max-width: 760px) {
	.slot {
		aspect-ratio: 16 / 9;
	}
}
</style>
