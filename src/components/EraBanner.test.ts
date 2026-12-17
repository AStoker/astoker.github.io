import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import EraBanner from './EraBanner.vue'
import { era, setEra } from '../composables/era'
import { timeMachine } from '../content'
import { press } from '../test/helpers'

// The banner and the header after it, as the page has them.
const Page = defineComponent(() => () => [h(EraBanner), h('header', [h('a', { href: '/', class: 'home' }, 'Home')])])

describe('the time machine’s banner', () => {
	it('isn’t there today', () => {
		const wrapper = mount(EraBanner)
		expect(wrapper.find('.era-banner').exists()).toBe(false)
	})

	it.each(timeMachine.eras.map((e) => [e.id, e]))('says where we are in %s', async (id, year) => {
		const wrapper = mount(EraBanner)
		await setEra(id)
		const banner = wrapper.find('.era-banner')
		expect(banner.attributes('aria-label')).toBe(timeMachine.title)
		expect(banner.text()).toContain(year.name)
		expect(banner.text()).toContain(timeMachine.visiting(id))
		expect(banner.text()).toContain(year.note)
	})

	it('brings you back to today, with focus on the header', async () => {
		const wrapper = mount(Page, { attachTo: document.body })
		await setEra('2003')
		await nextTick()
		const back = wrapper.find('.era-banner button')
		expect(back.text()).toBe(timeMachine.back)
		;(back.element as HTMLElement).focus()
		await press(back)
		await flushPromises()
		expect(era.value).toBe('now')
		expect(wrapper.find('.era-banner').exists()).toBe(false)
		expect(document.activeElement).toBe(wrapper.find('.home').element)
	})
})
