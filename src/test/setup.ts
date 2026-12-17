// Runs before every test file. The browser fakes have to come first: media.ts asks
// matchMedia questions the moment it's imported.
import './browser'
import { beforeEach, afterEach, vi } from 'vitest'
import { enableAutoUnmount } from '@vue/test-utils'
import { resetMedia } from './browser'
import { hunt, wallCaptionInView } from '../composables/stacheHunt'
import { pointer } from '../composables/pointer'
import { setReducedMotion } from '../composables/media'
import { resetTracking } from '../composables/tracking'
import { setEra } from '../composables/era'

// Unmount whatever a test mounted before anything else is reset, so no component reacts
// to the clean-up.
let unmountAll: (() => void) | undefined
enableAutoUnmount((fn) => (unmountAll = fn))

beforeEach(() => {
	localStorage.clear()
	sessionStorage.clear()
})

afterEach(async () => {
	unmountAll?.()
	vi.useRealTimers()
	hunt.reset()
	wallCaptionInView.value = false
	Object.assign(pointer, { x: 0, y: 0, has: false, lastMove: 0, type: 'mouse' })
	setReducedMotion(false)
	resetTracking()
	await setEra('now')
	resetMedia()
	localStorage.clear()
	sessionStorage.clear()
	history.replaceState(null, '', '/') // the time machine puts the year in the address
	document.body.innerHTML = ''
})
