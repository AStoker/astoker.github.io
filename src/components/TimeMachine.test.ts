import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TimeMachine from './TimeMachine.vue'
import { era, setEra } from '../composables/era'
import { timeMachine } from '../content'

const dials = (wrapper: ReturnType<typeof mount>) => wrapper.findAll<HTMLInputElement>('input[type="radio"]')

describe('the time machine', () => {
	it('has a stop for each year, oldest first, then today', () => {
		const wrapper = mount(TimeMachine)
		expect(dials(wrapper).map((d) => d.element.value)).toEqual([...timeMachine.eras.map((e) => e.id), 'now'])
		expect(wrapper.findAll('.year').at(-1)?.text()).toBe(timeMachine.today)
	})

	it('is a labelled group, with a line on why it’s there', () => {
		const wrapper = mount(TimeMachine)
		expect(wrapper.find('legend').text()).toBe(timeMachine.title)
		const why = wrapper.attributes('aria-describedby')
		expect(wrapper.find(`#${why}`).text()).toBe(timeMachine.why)
	})

	it('starts in today', () => {
		const wrapper = mount(TimeMachine)
		const checked = dials(wrapper).filter((d) => d.element.checked)
		expect(checked.map((d) => d.element.value)).toEqual(['now'])
	})

	it('takes my site to the year you choose, and back', async () => {
		const wrapper = mount(TimeMachine, { attachTo: document.body })
		const [first] = dials(wrapper)
		await first!.setValue(true)
		expect(era.value).toBe(timeMachine.eras[0]!.id)
		expect(document.documentElement.dataset.era).toBe(timeMachine.eras[0]!.id)
		await dials(wrapper).at(-1)!.setValue(true)
		expect(era.value).toBe('now')
	})

	it('shows the year the site is in, however it got there', async () => {
		const wrapper = mount(TimeMachine)
		await setEra('2010')
		const checked = dials(wrapper).filter((d) => d.element.checked)
		expect(checked.map((d) => d.element.value)).toEqual(['2010'])
	})
})
