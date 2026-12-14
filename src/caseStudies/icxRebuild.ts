// Rebuilding ICX: turning an engineer-first GUI at Swampfox into a user-first one. The story
// is the rethinking: sorting the interactions that cost people from the ones that helped.
// It's work software, so no screenshots: the pictures are diagrams I drew of the ideas, in
// public/work/icx-rebuild/.
import type { CaseStudy, Figure } from './types.ts'

const picture = (file: string, alt: string, caption?: string, width = 1434, height = 660): Figure => ({
	src: `/work/icx-rebuild/${file}`,
	alt,
	caption,
	width,
	height,
})

export const icxRebuild: CaseStudy = {
	slug: 'icx-rebuild',
	title: 'Rebuilding ICX',
	what: 'An engineer-first GUI, rebuilt in Angular around its users',
	summary:
		'We rethought how ICX had always worked, keeping the interactions that helped people and cutting the ones that only cost them.',
	tags: ['User-first design', 'UX architecture', 'Angular'],
	cover: picture(
		'cover.svg',
		'An illustration of a screen built around tasks: a highlighted place in the navigation, and the heading “What do you need to do?” over three task cards.',
	),
	shareImage: '/work/icx-rebuild/og.jpg',

	facts: [
		{ label: 'Where', value: 'Swampfox' },
		{
			label: 'My role',
			value: 'I designed the new GUI’s navigation and routing, and helped reshape its screens around tasks and shared patterns.',
		},
		{ label: 'Built with', value: 'Angular and TypeScript, on a new service layer' },
		{ label: 'Where it is', value: 'In use today, with a whole new product added since' },
	],

	story: [
		{
			part: 'goal',
			heading: 'User first, not engineer first',
			paragraphs: [
				'ICX was built the way engineers saw the system. Its screens followed the database underneath, and getting around it was finicky. It worked, as long as you already knew how it was built.',
				'Rebuilding it in Angular could have meant the same thing with a fresh coat of paint. Instead, we turned it around: start from the people using it and what they came to do, and make the system bend to them.',
			],
		},
		{
			part: 'decision',
			heading: 'Every interaction has to earn its place',
			paragraphs: [
				'First, we had to work out what was actually helping people, and what was quietly costing them. We went through the old GUI one interaction at a time and asked the same question: does this move someone toward what they came to do, or is it only there because of how the system was built?',
				'A lot of it was a drain. Simple jobs took many steps, because each step matched a table, not a task. Screens expected people to know how the data was stored. Small things added up too: refresh a page and you’d often land back on the home screen, and have to find your way back.',
				'Other things genuinely helped, and those were worth keeping and spreading: starting from the job in hand, never losing your place, and screens that work the way the last one did.',
			],
			tradeoff:
				'It’s slower than rebuilding what was already there, and it means letting go of steps people were used to, even ones that cost more than they gave.',
			figures: [
				picture(
					'ledger.svg',
					'Interactions that cost the user, crossed out, each pointing to what replaced it: thinking in tables becomes starting from the task, many steps for one job becomes fewer steps, and losing your place becomes staying where you were.',
					'Every interaction got the same question: does it help, or does it only cost? What only cost went; what helped spread.',
				),
			],
		},
		{
			part: 'decision',
			heading: 'Tasks, not tables',
			paragraphs: [
				'The biggest drain was the shape of the GUI itself. ICX was pretty much a layer over database actions, so its screens mirrored the tables underneath, and a simple job often took many steps.',
				'So we designed a proper service layer between the GUI and the database. The screens ask for tasks, and the service layer works out which tables to change. The complexity didn’t disappear. It moved from the person to the system, where it belongs.',
			],
			tradeoff:
				'A service layer is more to build and maintain than screens that write straight to the tables. In return, a job that took many steps takes far fewer, and the database can change without every screen changing with it.',
			figures: [
				picture(
					'tasks.svg',
					'Two diagrams side by side. Before: a person draws three numbered arrows to three database tables in turn. Now: a person goes to one task, which goes to a service layer, which connects to the tables.',
					'The old screens mirrored the database, so you went to each table yourself. Now you start from the task, and the service layer deals with the tables.',
				),
			],
		},
		{
			part: 'decision',
			heading: 'Learn it once',
			paragraphs: [
				'One of the things that helped most was familiarity, so we built every screen from the same small set of patterns: the same navigation, the same layouts, the same way of getting a task done. Learn one screen, and you know how the next one works.',
				'It made the GUI easier to grow, too. We designed it with the future in mind, and adding a feature now mostly means putting known pieces together, not designing from scratch. A whole new product has been added since, built from the same patterns, so its users start out on familiar ground.',
			],
			tradeoff:
				'Patterns ask for restraint. When a screen wants to be different, either it fits the pattern or the pattern grows for everyone. That takes more care up front, and it’s why the next feature is easy.',
			figures: [
				picture(
					'grow.svg',
					'Three shared patterns (a list, a form and a task) with arrows down to a row of products and features built from them, ending in a dashed space marked “A new product”.',
					'Every screen is built from the same few patterns, so a new feature, or a whole new product, starts out familiar.',
				),
			],
		},
		{
			part: 'challenge',
			heading: 'Unlearning how it had always been done',
			paragraphs: [
				'The hardest part wasn’t technical. It was breaking out of the database mindset, ours included. When you know how a system is built, its tables start to feel like the natural way to do the work. For the person using it, they aren’t.',
				'So we kept coming back to one question: who is this for? If the honest answer was “the system”, then the system should carry it, not the person.',
			],
		},
		{
			part: 'result',
			heading: 'Where it landed',
			paragraphs: [
				'The new GUI is in use today. It starts from what people came to do, not from how the data is stored, and it works the same way from one screen to the next, so there’s less to learn. Because it was designed to grow, a whole new product has already been added to it.',
			],
		},
		{
			part: 'next',
			heading: 'What I’d do next',
			paragraphs: [
				'Measure it. I’d like real numbers on how many steps the common jobs take now against the old GUI, and to keep asking “who is this for?” of every new screen.',
			],
		},
	],
}
