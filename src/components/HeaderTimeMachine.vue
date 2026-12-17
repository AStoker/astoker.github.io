<script setup lang="ts">
// The time machine, in my header, while the site is in another year: a button with the year
// on it that opens the timeline, so you can hop between years without going to the bottom of
// the page. It opens and closes like the header's menu: Escape or a click elsewhere closes it.
// A year from before there were buttons (`openTimeline` in content.ts) shows the timeline
// itself instead. Back in today it goes away, and focus moves on to my name at the start of
// the header.
import { ref, computed, watch, nextTick, useId, useTemplateRef, onMounted, onBeforeUnmount } from 'vue'
import TimeMachine from './TimeMachine.vue'
import { era, year } from '../composables/era'
import { timeMachine } from '../content'

const open = ref(false)
const alwaysOpen = computed(() => year.value?.openTimeline ?? false)
const panelId = useId()
const root = useTemplateRef<HTMLElement>('root')
const button = useTemplateRef<HTMLButtonElement>('button')
const inside = (target: EventTarget | null) => target instanceof Node && Boolean(root.value?.contains(target))

function close({ refocus = false }: { refocus?: boolean } = {}) {
	if (!open.value) return
	open.value = false
	if (refocus) button.value?.focus()
}

const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close({ refocus: true })
const onFocusOut = (e: FocusEvent) => !inside(e.relatedTarget) && close()
const onDocPointer = (e: PointerEvent) => open.value && !inside(e.target) && close()

// Whatever's in the middle of the window stays there while the page changes around it.
// (Not anything in the header, which stays put anyway.)
function middleOfScreen() {
	const el = document.elementFromPoint?.(window.innerWidth / 2, window.innerHeight / 2)
	return el && !el.closest('.site-header') ? el : null
}

// Hopping from a year that always shows the timeline to one that doesn't: if the timeline had
// focus, it stays open (the same timeline, so focus stays put) to keep hopping.
watch(
	alwaysOpen,
	(on) => {
		if (!on && inside(document.activeElement)) open.value = true
	},
	{ flush: 'sync' },
)

// Picking Today takes the button away, so focus would be lost with it.
watch(
	era,
	(id) => {
		if (id !== 'now') return
		const hadFocus = inside(document.activeElement)
		open.value = false
		const brand = root.value?.closest('.site-header')?.querySelector<HTMLElement>('a[href]')
		if (hadFocus) nextTick(() => brand?.focus({ preventScroll: true }))
	},
	{ flush: 'sync' },
)

onMounted(() => document.addEventListener('pointerdown', onDocPointer))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocPointer))
</script>

<template>
	<div ref="root" class="era-control">
		<div
			v-if="era !== 'now'"
			class="control"
			:class="{ 'always-open': alwaysOpen }"
			@keydown="onKey"
			@focusout="onFocusOut"
		>
			<button
				v-if="!alwaysOpen"
				ref="button"
				type="button"
				class="bare-button era-button"
				:aria-expanded="open ? 'true' : 'false'"
				:aria-controls="panelId"
				@click="open = !open"
			>
				<svg class="era-icon" viewBox="0 0 24 24" aria-hidden="true">
					<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
					<path d="M3.5 3.5v5h5" />
					<path d="M12 7.5V12l3 2" />
				</svg>
				<span class="visually-hidden">{{ timeMachine.title }}:</span>
				<span class="era-year">{{ era }}</span>
			</button>
			<div v-show="open || alwaysOpen" :id="panelId" class="era-panel">
				<TimeMachine compact :anchor="middleOfScreen" />
			</div>
		</div>
	</div>
</template>

<style scoped>
/* Takes no room at all while the site is in today */
.era-control {
	display: contents;
}

.control {
	position: relative;
}

.era-button {
	display: flex;
	align-items: center;
	gap: 6px;
	min-height: 28px;
	padding: 5px 10px;
	font-family: var(--font-mono);
	font-size: 0.78rem;
	font-weight: 600;
	color: var(--ink);
	border: var(--line) solid var(--ink);
	border-radius: var(--radius-round);
}

.era-button:hover,
.era-button[aria-expanded='true'] {
	background: color-mix(in srgb, var(--ink) 14%, transparent);
}

.era-icon {
	width: 16px;
	height: 16px;
	fill: none;
	stroke: currentColor;
	stroke-width: 2;
	stroke-linecap: round;
	stroke-linejoin: round;
}

.era-panel {
	position: absolute;
	top: calc(100% + 12px);
	right: 0;
	z-index: 60;
	width: max-content;
	padding: 12px 16px 10px;
	color: var(--ink);
	background: var(--paper-raised);
	border: var(--line) solid var(--ink);
	border-radius: var(--radius);
	box-shadow: 0 14px 34px -14px rgb(0 0 0 / 0.4);
	/* The timeline's quieter colours, worked out from whatever the header is made of
	   (some years make it dark, and the panel with it) */
	--paper: var(--paper-raised);
	--ink-soft: color-mix(in srgb, var(--ink) 80%, var(--paper-raised));
	--rule-strong: color-mix(in srgb, var(--ink) 45%, var(--paper-raised));
}

/* Always open: the timeline sits in the header itself, not in a panel over the page */
.always-open .era-panel {
	position: static;
	width: auto;
	padding: 0;
	background: none;
	border: 0;
	box-shadow: none;
}

/* The smallest phones only have room for the clock (it still says the year to a screen reader) */
@media (max-width: 400px) {
	.era-button {
		min-width: 32px;
		justify-content: center;
		padding-inline: 6px;
	}

	.era-year {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
}

/* Phones: right across, under the header, like the menu */
@media (max-width: 540px) {
	.control {
		position: static;
	}

	.era-panel {
		top: 100%;
		left: 12px;
		right: 12px;
		width: auto;
	}
}
</style>
