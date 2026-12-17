import { describe, it, expect, vi, afterEach } from 'vitest'
import { era, setEra } from './era'
import { setReducedMotion } from './media'

const htmlEra = () => document.documentElement.dataset.era

// era.ts reads the saved year when it's imported, so these tests get a fresh copy.
async function freshEra() {
	vi.resetModules()
	return import('./era')
}

afterEach(() => {
	// A fresh copy may have dressed the page in its own year; put today back.
	document.documentElement.dataset.era = era.value
	delete (document as Partial<Document>).startViewTransition
	Reflect.deleteProperty(document, 'fonts')
})

/** A stand-in for document.fonts, whose fonts land when the test says so. */
function fontsOnTheWay() {
	let land!: () => void
	const ready = new Promise<void>((resolve) => (land = resolve))
	Object.defineProperty(document, 'fonts', { value: { ready }, configurable: true })
	return async () => {
		land()
		await ready
		await Promise.resolve()
	}
}

/** An element whose place on screen the test moves by hand. */
function anchorAt(top: number) {
	const anchor = document.createElement('div')
	const place = { top }
	vi.spyOn(anchor, 'getBoundingClientRect').mockImplementation(() => ({ top: place.top }) as DOMRect)
	return { anchor, place }
}

describe('the time machine', () => {
	it('starts in today', () => {
		expect(era.value).toBe('now')
		expect(htmlEra()).toBe('now')
	})

	it("puts the year on <html> for the stylesheets to use, the moment it's set", async () => {
		const trip = setEra('2003')
		expect(htmlEra()).toBe('2003')
		await trip
		expect(era.value).toBe('2003')
		await setEra('now')
		expect(htmlEra()).toBe('now')
	})

	it('remembers the trip for the rest of the visit', async () => {
		await setEra('1996')
		expect(sessionStorage.getItem('era')).toBe('1996')
		const later = await freshEra()
		expect(later.era.value).toBe('1996')
	})

	it("ignores a saved year it doesn't know", async () => {
		sessionStorage.setItem('era', '1987')
		const { era } = await freshEra()
		expect(era.value).toBe('now')
	})

	it('still works when storage is blocked', async () => {
		vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		const fresh = await freshEra()
		expect(fresh.era.value).toBe('now')
		await fresh.setEra('2010')
		expect(fresh.era.value).toBe('2010')
	})

	it('keeps the anchor where it was on screen as the page changes height', async () => {
		const { anchor, place } = anchorAt(500)
		const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
		const trip = setEra('2014', { anchor })
		place.top = 620 // the new year's layout pushed it down
		await trip
		expect(scrollBy).toHaveBeenCalledWith({ top: 120, behavior: 'instant' })
	})

	it("puts it back again once the year's fonts have landed", async () => {
		const land = fontsOnTheWay()
		const { anchor, place } = anchorAt(500)
		const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
		await setEra('2003', { anchor })
		expect(scrollBy).not.toHaveBeenCalled()
		place.top = 540 // Comic Sans arrives, and the words take more room
		await land()
		expect(scrollBy).toHaveBeenCalledWith({ top: 40, behavior: 'instant' })
	})

	it('leaves the page alone if the visitor has scrolled on before the fonts land', async () => {
		const land = fontsOnTheWay()
		const { anchor, place } = anchorAt(500)
		const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
		await setEra('2003', { anchor })
		vi.spyOn(window, 'scrollY', 'get').mockReturnValue(300)
		place.top = 200
		await land()
		expect(scrollBy).not.toHaveBeenCalled()
	})

	it('cross-fades where the browser can', async () => {
		const startViewTransition = vi.fn((update: () => Promise<void>) => ({ updateCallbackDone: update() }))
		Object.assign(document, { startViewTransition })
		await setEra('2010')
		expect(startViewTransition).toHaveBeenCalledOnce()
		expect(era.value).toBe('2010')
	})

	it("doesn't cross-fade when motion is reduced", async () => {
		const startViewTransition = vi.fn((update: () => Promise<void>) => ({ updateCallbackDone: update() }))
		Object.assign(document, { startViewTransition })
		setReducedMotion(true)
		await setEra('2010')
		expect(startViewTransition).not.toHaveBeenCalled()
		expect(era.value).toBe('2010')
	})
})

describe('the oldest years', () => {
	// Fresh copies of both, so the visitor hasn't used the motion switch yet
	async function fresh() {
		vi.resetModules()
		const media = await import('./media')
		return { ...media, ...(await import('./era')) }
	}

	it('hold still, while the others move as usual', async () => {
		const { setEra, reducedMotion } = await fresh()
		await setEra('1991')
		expect(reducedMotion.value).toBe(true)
		await setEra('1996')
		expect(reducedMotion.value).toBe(true)
		await setEra('2003')
		expect(reducedMotion.value).toBe(false)
		await setEra('now')
		expect(reducedMotion.value).toBe(false)
	})

	it('stay still even with the switch off, and leave the switch as it was', async () => {
		const { setEra, reducedMotion, prefersReducedMotion, setReducedMotion } = await fresh()
		setReducedMotion(false)
		await setEra('1996')
		expect(reducedMotion.value).toBe(true)
		expect(prefersReducedMotion.value).toBe(false)
		await setEra('2003')
		expect(reducedMotion.value).toBe(false)
		await setEra('now')
	})

	it('still cross-fade on the way there and back', async () => {
		const startViewTransition = vi.fn((update: () => Promise<void>) => ({ updateCallbackDone: update() }))
		Object.assign(document, { startViewTransition })
		const { setEra } = await fresh()
		await setEra('1991')
		await setEra('now')
		expect(startViewTransition).toHaveBeenCalledTimes(2)
	})
})
