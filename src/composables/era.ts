// The time machine in my footer: which year my site is dressed as. The page itself never
// changes; `<html data-era="2003">` does, and each year's stylesheet in src/styles/eras/ takes
// it from there.
//
// A trip lasts for the visit (it's kept in sessionStorage, so it follows you onto a case study
// and back), but the next visit starts from today again.
import { ref, readonly, nextTick, watchEffect } from 'vue'
import { timeMachine } from '../content'
import type { EraId } from '../types'
import { reducedMotion } from './media'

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

/**
 * Take my site to another year (or back to `now`), and remember it for the rest of the visit.
 * Where the browser can, the old look cross-fades into the new one, unless motion is reduced.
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

	const travel = async () => {
		const before = anchor?.getBoundingClientRect().top
		current.value = id
		await nextTick()
		const moved = anchor && before !== undefined ? anchor.getBoundingClientRect().top - before : 0
		if (moved) window.scrollBy({ top: moved, behavior: 'instant' })
	}

	if (document.startViewTransition && !reducedMotion.value) {
		await document.startViewTransition(travel).updateCallbackDone
	} else {
		await travel()
	}
}

// Synchronous, so the new year is on the page the moment it's set (and inside the cross-fade).
watchEffect(() => (document.documentElement.dataset.era = current.value), { flush: 'sync' })
