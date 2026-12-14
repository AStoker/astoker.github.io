// Rebuilding ICX: the old database-shaped GUI I helped rebuild in Angular at Swampfox, now
// the GUI for Zorro, our speech engine. It's work software, so no screenshots: the pictures are
// diagrams I drew of the ideas, in public/work/icx-rebuild/.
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
	what: 'A database-shaped GUI, rebuilt in Angular around tasks',
	summary:
		'Pages that stay put when you refresh, and screens built around what people came to do instead of the tables underneath. Today it’s the GUI for Zorro, our speech engine.',
	tags: ['Angular', 'UX architecture', 'Accessibility'],
	cover: picture(
		'cover.svg',
		'An illustration of a screen built around tasks: the page’s own address in the address bar, a highlighted place in the navigation, and the heading “What do you need to do?” over three task cards.',
	),
	shareImage: '/work/icx-rebuild/og.jpg',

	facts: [
		{ label: 'Where', value: 'Swampfox' },
		{ label: 'My role', value: 'I designed the new GUI’s navigation and routing, and helped shape its screens around tasks.' },
		{ label: 'Built with', value: 'Angular and TypeScript, on a new service layer' },
		{ label: 'Where it is', value: 'In use today, as the GUI for Zorro, our speech engine' },
		{
			label: 'About the name',
			value: '“Zorro” is Spanish for “fox”, a nod to Swampfox. It’s a speech engine that speaks more than one language, so a name from another one fits.',
		},
	],

	story: [
		{
			part: 'goal',
			heading: 'Easier to find your way, and harder to get lost',
			paragraphs: [
				'ICX was our old web GUI, and getting around it was finicky. Refresh a page and you’d often land back on the home screen, wherever you’d been. And because it was built as a layer over the database, it asked people to think in tables.',
				'Rebuilding it in Angular was the chance to fix that. We put the emphasis on four things: clearer navigation; recoverability, so you can always get back to where you were; discoverability, so you can find what the app can do; and accessibility, so everyone can use it.',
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
					'Two rows of browser windows. Before: refreshing a page deep in ICX lands on the home screen, marked “Back at the start”. Now: the same page has its own address, and after a refresh it’s still there, marked “Right where you were”.',
					'Before, a refresh deep in ICX often sent you back to the start. Now every page has its own address, and a refresh keeps you on it.',
				),
			],
		},
		{
			part: 'decision',
			heading: 'Tasks, not tables',
			paragraphs: [
				'ICX was pretty much a GUI sitting on top of database actions, and the experience mirrored that. Its screens were shaped like the tables underneath, so a simple job often took many steps.',
				'The hard part wasn’t the code. It was breaking out of that database mindset: starting every screen from what a person came to do, not from which table it changes.',
				'To make that possible, we designed a proper service layer between the GUI and the database. The screens ask for tasks, and the service layer works out which tables to change. People think in jobs to get done, and now the GUI does too.',
			],
			tradeoff:
				'A service layer is more to build and maintain than screens that write straight to the tables. In return, a job that took many steps takes far fewer, and the database can change without every screen changing with it.',
			figures: [
				picture(
					'tasks.svg',
					'Two diagrams side by side. Before: a person draws three numbered arrows to three database tables in turn. Now: a person goes to one task, which goes to a service layer, which connects to the tables.',
					'ICX’s screens mirrored the database, so you went to each table yourself. Now you start from the task, and the service layer deals with the tables.',
				),
			],
		},
		{
			part: 'result',
			heading: 'Where it landed',
			paragraphs: [
				'The new GUI is what we use for Zorro today. A refresh keeps you where you were, and its screens start from the job you came to do instead of the tables it touches.',
			],
		},
		{
			part: 'next',
			heading: 'What I’d do next',
			paragraphs: [
				'Measure it. I’d like real numbers on how many steps the common jobs take now against how many they took in ICX, and to keep looking for the next screen that still feels like a database.',
			],
		},
	],
}
