import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import HeaderTimeMachine from './HeaderTimeMachine.vue'
import { era, setEra } from '../composables/era'
import { timeMachine } from '../content'
import { press } from '../test/helpers'

// In a header, after my name, as the page has it
const Header = defineComponent(() => () =>
	h('header', { class: 'site-header' }, [h('a', { href: '#top', class: 'brand' }, 'Andrew Stoker'), h(HeaderTimeMachine)]),
)

const mountHeader = () => mount(Header, { attachTo: document.body })
const button = (wrapper: ReturnType<typeof mountHeader>) => wrapper.find('.era-button')
const panel = (wrapper: ReturnType<typeof mountHeader>) => wrapper.find('.era-panel')

describe('the time machine in the header', () => {
	it("isn't there today", () => {
		const wrapper = mountHeader()
		expect(button(wrapper).exists()).toBe(false)
	})

	it('shows up with the year on it once the site is in another year', async () => {
		const wrapper = mountHeader()
		await setEra('2003')
		expect(button(wrapper).text()).toContain('2003')
		expect(button(wrapper).text()).toContain(timeMachine.title) // for screen readers
		expect(button(wrapper).attributes('aria-expanded')).toBe('false')
		expect(panel(wrapper).isVisible()).toBe(false)
	})

	it('opens the timeline, which takes the site to another year', async () => {
		await setEra('2003')
		const wrapper = mountHeader()
		await press(button(wrapper))
		expect(button(wrapper).attributes('aria-expanded')).toBe('true')
		expect(panel(wrapper).isVisible()).toBe(true)
		expect(panel(wrapper).attributes('id')).toBe(button(wrapper).attributes('aria-controls'))
		await panel(wrapper).find('input[value="2010"]').setValue(true)
		expect(era.value).toBe('2010')
		expect(button(wrapper).text()).toContain('2010')
		expect(panel(wrapper).isVisible()).toBe(true) // still open, to keep hopping
	})

	it('closes with Escape, back on the button', async () => {
		await setEra('1996')
		const wrapper = mountHeader()
		await press(button(wrapper))
		const dial = panel(wrapper).find<HTMLInputElement>('input:checked')
		dial.element.focus()
		await dial.trigger('keydown', { key: 'Escape' })
		expect(panel(wrapper).isVisible()).toBe(false)
		expect(document.activeElement).toBe(button(wrapper).element)
	})

	it('closes on a click anywhere else', async () => {
		await setEra('1996')
		const wrapper = mountHeader()
		await press(button(wrapper))
		document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
		await nextTick()
		expect(panel(wrapper).isVisible()).toBe(false)
	})

	it('shows the timeline itself in a year from before there were buttons', async () => {
		const plain = timeMachine.eras.find((e) => 'openTimeline' in e && e.openTimeline)!
		await setEra(plain.id)
		const wrapper = mountHeader()
		expect(button(wrapper).exists()).toBe(false)
		expect(panel(wrapper).isVisible()).toBe(true)
		document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
		await panel(wrapper).trigger('keydown', { key: 'Escape' })
		expect(panel(wrapper).isVisible()).toBe(true) // nothing to close
	})

	it('stays open, focus and all, hopping from there to a year with a button', async () => {
		const plain = timeMachine.eras.find((e) => 'openTimeline' in e && e.openTimeline)!
		const other = timeMachine.eras.find((e) => !('openTimeline' in e))!
		await setEra(plain.id)
		const wrapper = mountHeader()
		const dial = panel(wrapper).find<HTMLInputElement>(`input[value="${other.id}"]`)
		dial.element.focus()
		await dial.setValue(true)
		await flushPromises()
		expect(era.value).toBe(other.id)
		expect(button(wrapper).attributes('aria-expanded')).toBe('true')
		expect(panel(wrapper).isVisible()).toBe(true)
		expect(document.activeElement).toBe(dial.element)
	})

	it('goes away back in today, with focus on my name', async () => {
		await setEra('2014')
		const wrapper = mountHeader()
		await press(button(wrapper))
		const today = panel(wrapper).find<HTMLInputElement>('input[value="now"]')
		today.element.focus()
		await today.setValue(true)
		await flushPromises()
		expect(era.value).toBe('now')
		expect(button(wrapper).exists()).toBe(false)
		expect(document.activeElement).toBe(wrapper.find('.brand').element)
	})
})
