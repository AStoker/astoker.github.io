// Rebuilding ICX: the database-shaped GUI I helped rebuild in Angular at Swampfox, designed
// to grow. It's work software, so no screenshots: the pictures are diagrams I drew of the
// ideas, in public/work/icx-rebuild/.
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
	what: 'A historically database-shaped GUI, rebuilt in Angular around tasks',
	summary:
		'Pages that stay put when you refresh, screens built around what people came to do, and shared patterns that make the next feature, or the next product, easy to add.',
	tags: ['Angular', 'UX architecture', 'Accessibility'],
	cover: picture(
		'cover.svg',
		'An illustration of a screen built around tasks: the page’s own address in the address bar, a highlighted place in the navigation, and the heading “What do you need to do?” over three task cards.',
	),
	shareImage: '/work/icx-rebuild/og.jpg',

	facts: [
		{ label: 'Where', value: 'Swampfox' },
		{
			label: 'My role',
			value: 'I designed the new GUI’s navigation and routing, and helped shape its screens around tasks and shared patterns.',
		},
		{ label: 'Built with', value: 'Angular and TypeScript, on a new service layer' },
		{ label: 'Where it is', value: 'In use today, with a whole new product added since' },
	],

	story: [
		{
			part: 'goal',
			heading: 'Easy to find your way, and ready to grow',
			paragraphs: [
				'The old ICX GUI was finicky to get around. Refresh a page and you’d often land back on the home screen, wherever you’d been. And because it was built as a layer over the database, it asked people to think in tables.',
				'We rebuilt it in Angular with the emphasis on four things: clearer navigation; recoverability, so you can always get back to where you were; discoverability, so you can find what the app can do; and accessibility, so everyone can use it. And we built it for what would come next, not just for what it did then.',
			],
		},
		{
			part: 'decision',
			heading: 'Every page gets an address',
			paragraphs: [
				'One of the first things I designed was a proper routing table: every screen in the GUI gets its own address. Refresh at any point, and you land on the same page you were on, not back at the start.',
				'It sounds small. It was huge for usability, and for recovering when something goes wrong: a refresh is no longer a reason to start over. And because every page has an address, a link to it can be bookmarked or sent to a teammate, and it opens right where you meant.',
			],
			tradeoff:
				'Every screen has to be able to rebuild itself from its address alone, instead of leaning on whatever was already in memory. That’s more thought up front for each screen, and it pays off every time someone hits refresh.',
			figures: [
				picture(
					'refresh.svg',
					'Two rows of browser windows. Before: refreshing a page deep in the old ICX lands on the home screen, marked “Back at the start”. Now: the same page has its own address, and after a refresh it’s still there, marked “Right where you were”.',
					'Before, a refresh deep in the old GUI often sent you back to the start. Now every page has its own address, and a refresh keeps you on it.',
				),
			],
		},
		{
			part: 'decision',
			heading: 'Tasks, not tables',
			paragraphs: [
				'The old GUI was pretty much a layer over database actions, and the experience mirrored that. Its screens were shaped like the tables underneath, so a simple job often took many steps.',
				'The hard part wasn’t the code. It was breaking out of that database mindset: starting every screen from what a person came to do, not from which table it changes.',
				'To make that possible, we designed a proper service layer between the GUI and the database. The screens ask for tasks, and the service layer works out which tables to change. People think in jobs to get done, and now the GUI does too.',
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
			heading: 'Built to grow',
			paragraphs: [
				'We designed the new GUI with the future in mind, so it could take on new features, and whole new products, without starting over.',
				'The way to do that was patterns. Every screen is built from the same few: the same navigation, the same layouts, the same way of getting a task done. People learn them once, and every new screen already feels familiar. For us, adding a feature mostly means putting known pieces together, not designing from scratch.',
				'It’s already paid off. A whole new product has been added since, built from the same patterns as everything else.',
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
			part: 'result',
			heading: 'Where it landed',
			paragraphs: [
				'The new GUI is in use today. A refresh keeps you where you were, screens start from the job you came to do, and the patterns underneath have already carried a whole new product.',
			],
		},
		{
			part: 'next',
			heading: 'What I’d do next',
			paragraphs: [
				'Measure it. I’d like real numbers on how many steps the common jobs take now against how many they took in the old GUI, and to keep looking for the next screen that still feels like a database.',
			],
		},
	],
}
