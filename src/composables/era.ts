// The time machine in my footer: which year my site is dressed as. The page itself never
// changes; `<html data-era="2003">` does, and each year's stylesheet in src/styles/eras/ takes
// it from there.
//
// A trip lasts for the visit (it's kept in sessionStorage, so it follows you onto a case study
// and back), but the next visit starts from today again.
import { ref, readonly, computed, nextTick, watchEffect } from 'vue'
import { timeMachine } from '../content'
import type { Era, EraId } from '../types'
import { holdStill, prefersReducedMotion } from './media'

const ERA_KEY = 'era'
const IDS: readonly EraId[] = ['now', ...timeMachine.eras.map((e) => e.id)]

const isEraId = (id: unknown): id is EraId => IDS.includes(id as EraId)

// What's saved comes from the visitor's browser, so I check it's still a year I know.
function loadEra(): EraId {
	try {
		const saved = sessionStorage.getItem(ERA_KEY)
		return isEraId(saved) ? saved : 'now'
	} catch {
		return 'now'
	}
}

const current = ref<EraId>(loadEra())

/** The year my site is dressed as, or `now`. Change it with `setEra`. */
export const era = readonly(current)

/** That year as content.ts describes it (its name, note and quirks), or undefined in today. */
export const year = computed<Era | undefined>(() => timeMachine.eras.find((e) => e.id === current.value))

/**
 * Take my site to another year (or back to `now`), and remember it for the rest of the visit.
 * Where the browser can, the old look cross-fades into the new one, unless the visitor wants less
 * motion. (A year that holds still only stills the page, not the trip there and back.)
 *
 * Fonts and spacing differ from year to year, so the page changes height. Pass `anchor` (the
 * button that was pressed, say) to keep it where it was on screen.
 *
 * Resolves once the page shows the new year.
 */
export async function setEra(id: EraId, { anchor }: { anchor?: Element | null } = {}): Promise<void> {
	if (id === current.value) return
	try {
		sessionStorage.setItem(ERA_KEY, id)
	} catch {
		// Storage blocked: the trip lasts until the next page.
	}

	// Scroll the anchor back to where it was on screen
	const before = anchor?.getBoundingClientRect().top
	let settled: number | undefined // where that left the page
	const keepAnchor = () => {
		if (!anchor || before === undefined) return
		const moved = anchor.getBoundingClientRect().top - before
		if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: 'instant' })
		settled = window.scrollY
	}

	const travel = async () => {
		current.value = id
		await nextTick()
		keepAnchor()
	}

	if (document.startViewTransition && !prefersReducedMotion.value) {
		await document.startViewTransition(travel).updateCallbackDone
	} else {
		await travel()
	}

	// The first visit to a year downloads its fonts, which move things again when they land.
	// Unless the visitor has scrolled on by then.
	document.fonts?.ready.then(() => window.scrollY === settled && keepAnchor())
}

// Synchronous, so the new year is on the page the moment it's set (and inside the cross-fade).
// The oldest years hold still too (see `still` in content.ts).
watchEffect(
	() => {
		document.documentElement.dataset.era = current.value
		holdStill(year.value?.still ?? false)
	},
	{ flush: 'sync' },
)
