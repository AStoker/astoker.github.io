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
})

describe('the time machine', () => {
	it('starts in today', () => {
		expect(era.value).toBe('now')
		expect(htmlEra()).toBe('now')
	})

	it('puts the year on <html> for the stylesheets to use, the moment it’s set', async () => {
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

	it('ignores a saved year it doesn’t know', async () => {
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
		const anchor = document.createElement('div')
		let top = 500
		vi.spyOn(anchor, 'getBoundingClientRect').mockImplementation(() => ({ top }) as DOMRect)
		const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
		const trip = setEra('2014', { anchor })
		top = 620 // the new year's fonts pushed it down
		await trip
		expect(scrollBy).toHaveBeenCalledWith({ top: 120, behavior: 'instant' })
	})

	it('cross-fades where the browser can', async () => {
		const startViewTransition = vi.fn((update: () => Promise<void>) => ({ updateCallbackDone: update() }))
		Object.assign(document, { startViewTransition })
		await setEra('2010')
		expect(startViewTransition).toHaveBeenCalledOnce()
		expect(era.value).toBe('2010')
	})

	it('doesn’t cross-fade when motion is reduced', async () => {
		const startViewTransition = vi.fn((update: () => Promise<void>) => ({ updateCallbackDone: update() }))
		Object.assign(document, { startViewTransition })
		setReducedMotion(true)
		await setEra('2010')
		expect(startViewTransition).not.toHaveBeenCalled()
		expect(era.value).toBe('2010')
	})
})
