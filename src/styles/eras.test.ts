// Each year's stylesheet only ever touches the page while that year is on, so today's look
// can't change by accident. These read the stylesheets themselves to check.
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { timeMachine } from '../content'

const dir = 'src/styles/eras' // tests run from the root of the repo
const read = (file: string) => readFileSync(`${dir}/${file}`, 'utf8')
const index = read('index.css')

// At-rules whose blocks hold descriptors or keyframe steps, not style rules
const NOT_RULES = /^@(keyframes|font-face|property|counter-style|page|font-feature-values)\b/

/**
 * Every top-level style rule's selector list, inside @media, @supports and the like too, but not
 * keyframe steps. Rules nested inside a style rule aren't listed: nesting makes them relative to
 * the rule around them, so they can only ever match inside it.
 */
function selectors(css: string): string[] {
	const found: string[] = []
	// Comments out, and no braces or semicolons inside strings to trip over
	const clean = css
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/(['"])(?:\\.|(?!\1).)*\1/g, (string) => string.replace(/[{};]/g, ' '))
	let i = 0
	const walk = (end: number, inKeyframes: boolean) => {
		let start = i
		while (i < end) {
			const c = clean[i]
			if (c === ';') {
				start = ++i
			} else if (c === '{') {
				const head = clean.slice(start, i).trim()
				let depth = 1
				const open = ++i
				while (depth && i < clean.length) {
					if (clean[i] === '{') depth++
					else if (clean[i] === '}') depth--
					i++
				}
				const close = i - 1
				if (head.startsWith('@') && !NOT_RULES.test(head)) {
					i = open
					walk(close, false)
					i = close + 1
				} else if (!head.startsWith('@') && !inKeyframes) {
					found.push(head)
				}
				start = i
			} else {
				i++
			}
		}
	}
	walk(clean.length, false)
	return found
}

/** A selector list split at its own commas, not the ones inside :is() and friends. */
function split(list: string): string[] {
	const parts = ['']
	let depth = 0
	for (const c of list) {
		if (c === '(') depth++
		if (c === ')') depth--
		if (c === ',' && !depth) parts.push('')
		else parts[parts.length - 1] += c
	}
	return parts.map((part) => part.trim())
}

describe.each(timeMachine.eras.map((e) => [e.id]))('%s', (id) => {
	const css = read(`${id}.css`)

	it("has a stylesheet, and it's loaded", () => {
		expect(index).toContain(`@import './${id}.css';`)
	})

	it("only styles the page while it's the year", () => {
		const rules = selectors(css)
		expect(rules.length).toBeGreaterThan(0)
		for (const rule of rules) {
			for (const selector of split(rule)) {
				expect(selector, rule).toMatch(new RegExp(`^:root\\[data-era='${id}'\\]`))
			}
		}
	})

	it("names its animations after the year, so they can't clash with another's", () => {
		const names = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1])
		for (const name of names) expect(name).toMatch(new RegExp(`^era-${id}-`))
	})

	// The year's rules nest inside its :root[data-era] block, but an animation can't: the
	// browser quietly drops @keyframes inside a style rule, so it would never play.
	it("keeps its animations outside the year's block, where they work", () => {
		const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
		for (const match of clean.matchAll(/@keyframes\s+([\w-]+)/g)) {
			const before = clean.slice(0, match.index)
			const depth = (before.match(/{/g) ?? []).length - (before.match(/}/g) ?? []).length
			expect(depth, match[1]).toBe(0)
		}
	})
})

describe('the years', () => {
	it('each has a unique id, a name and a note', () => {
		const ids = timeMachine.eras.map((e) => e.id)
		expect(new Set(ids).size).toBe(ids.length)
		for (const year of timeMachine.eras) {
			expect(year.name).toMatch(/\S/)
			expect(year.note).toMatch(/\S/)
		}
	})

	it('run oldest first, as the time machine shows them', () => {
		const years = timeMachine.eras.map((e) => Number(e.id))
		expect(years).toEqual([...years].sort((a, b) => a - b))
	})

	it('each stylesheet belongs to a year', () => {
		const sheets = readdirSync(dir).filter((f) => f.endsWith('.css') && f !== 'index.css')
		expect(sheets.sort()).toEqual(timeMachine.eras.map((e) => `${e.id}.css`).sort())
	})
})
