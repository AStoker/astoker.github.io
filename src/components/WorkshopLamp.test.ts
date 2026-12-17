import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils'
import WorkshopLamp from './WorkshopLamp.vue'
import StacheCharacter from './StacheCharacter.vue'
import { hunt } from '../composables/stacheHunt'
import { setReducedMotion } from '../composables/media'
import { useFakeClock, wait, press } from '../test/helpers'

function mountLamp() {
	return mount(WorkshopLamp, { props: { id: 'dali' }, attachTo: document.body })
}

/** As my page has it: the page holds whether the lamp is on (v-model:lit). */
function mountLampOnPage() {
	const wrapper: VueWrapper = mount(WorkshopLamp, {
		props: { id: 'dali', lit: false, 'onUpdate:lit': (lit: boolean) => wrapper.setProps({ lit }) },
		attachTo: document.body,
	})
	return wrapper
}

const isLit = (wrapper: VueWrapper) => wrapper.find('.workshop').classes('lit')
const dali = (wrapper: VueWrapper) => wrapper.find('button.dali')
const mood = (wrapper: VueWrapper) => wrapper.findComponent(StacheCharacter).props('mood')

beforeEach(useFakeClock)

describe('WorkshopLamp', () => {
	it('starts in the dark, with the cousin out of reach', () => {
		const wrapper = mountLamp()
		expect(isLit(wrapper)).toBe(false)
		expect(wrapper.find('.cord').attributes('aria-pressed')).toBe('false')
		expect(dali(wrapper).attributes('tabindex')).toBe('-1')
		expect(dali(wrapper).attributes('aria-hidden')).toBe('true')
	})

	it('pulling the cord turns the lamp on and tells the page', async () => {
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		expect(isLit(wrapper)).toBe(true)
		expect(wrapper.emitted('update:lit')).toEqual([[true]])
		expect(dali(wrapper).attributes('tabindex')).toBe('0')
		expect(dali(wrapper).attributes('aria-hidden')).toBeUndefined()
	})

	it('clicking the lamp itself works too', async () => {
		const wrapper = mountLamp()
		await press(wrapper.find('.lamp'))
		expect(isLit(wrapper)).toBe(true)
	})

	it('turning the light on finds the cousin: a fright, then a happy twirl', async () => {
		const wrapper = mountLamp()
		expect(hunt.isFound('dali')).toBe(false)
		await press(wrapper.find('.cord'))
		expect(hunt.isFound('dali')).toBe(true)
		expect(mood(wrapper)).toBe('surprised')
		await wait(600)
		expect(mood(wrapper)).toBe('happy')
		await wait(1300)
		expect(mood(wrapper)).toBe('idle')
	})

	it("once it's found, the light only gives it a fright, then it settles", async () => {
		hunt.find('dali')
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		expect(mood(wrapper)).toBe('surprised')
		await wait(900)
		expect(mood(wrapper)).toBe('idle')
	})

	it('pulling again puts it back in the dark', async () => {
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		await press(wrapper.find('.cord'))
		expect(isLit(wrapper)).toBe(false)
		expect(mood(wrapper)).toBe('idle')
		expect(wrapper.emitted('update:lit')).toEqual([[true], [false]])
	})

	it('the cord gives a little tug', async () => {
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		await wait(20)
		expect(wrapper.find('.pull').classes()).toContain('tugging')
		await wait(450)
		expect(wrapper.find('.pull').classes()).not.toContain('tugging')
	})

	it('no tug with motion reduced', async () => {
		setReducedMotion(true)
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		await wait(20)
		expect(wrapper.find('.pull').classes()).not.toContain('tugging')
	})

	it('does the same when the page holds the lamp', async () => {
		const wrapper = mountLampOnPage()
		await press(wrapper.find('.cord'))
		expect(isLit(wrapper)).toBe(true)
		expect(hunt.isFound('dali')).toBe(true)
		expect(mood(wrapper)).toBe('surprised')
		await wait(1900)
		await press(wrapper.find('.cord'))
		expect(isLit(wrapper)).toBe(false)
		await press(wrapper.find('.cord'))
		expect(mood(wrapper)).toBe('surprised') // a fright again, but it's found already
	})

	it("goes dark again when they're all hidden again", async () => {
		const wrapper = mountLampOnPage()
		await press(wrapper.find('.cord'))
		expect(isLit(wrapper)).toBe(true)
		hunt.reset()
		await flushPromises()
		expect(isLit(wrapper)).toBe(false)
		expect(wrapper.emitted('update:lit')).toEqual([[true], [false]])
		expect(mood(wrapper)).toBe('idle')
		expect(dali(wrapper).attributes('tabindex')).toBe('-1')
	})

	it('stays dark if it was off already', async () => {
		hunt.find('dali')
		const wrapper = mountLampOnPage()
		hunt.reset()
		await flushPromises()
		expect(isLit(wrapper)).toBe(false)
		expect(wrapper.emitted('update:lit')).toBeUndefined() // nothing to tell the page
	})

	it('the cousin can still be clicked in the light, and twirls', async () => {
		const wrapper = mountLamp()
		await press(wrapper.find('.cord'))
		await wait(1900)
		await press(dali(wrapper))
		expect(mood(wrapper)).toBe('happy')
		expect(dali(wrapper).attributes('aria-label')).toContain('The Dalí. You already found this one')
	})
})
