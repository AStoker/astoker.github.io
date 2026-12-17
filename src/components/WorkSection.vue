<script setup lang="ts">
import PageSection from './PageSection.vue'
import CaseStudyCard from './CaseStudyCard.vue'
import CaseStudySlot from './CaseStudySlot.vue'
import { work } from '../content'
import { caseStudies } from '../caseStudies'

// My case studies first, then placeholders until there are at least `work.slots`.
const slots = Array.from({ length: Math.max(work.slots, caseStudies.length) }, (_, i) => ({
	num: String(i + 1).padStart(2, '0'),
	study: caseStudies[i],
}))
</script>

<template>
	<!-- The Handlebar reads over the top of my work: it peeks over the rule above the heading,
	     not over a card, since a tap on a card opens its case study rather than bringing it out. -->
	<PageSection :section="work" :cousin="{ id: 'handlebar', at: '70%' }">
		<template #note><p>{{ work.note }}</p></template>

		<ul class="slots">
			<li v-for="{ num, study } in slots" :key="num">
				<CaseStudyCard v-if="study" :study="study" />
				<CaseStudySlot v-else :num="num" />
			</li>
		</ul>
	</PageSection>
</template>

<style scoped>
.slots {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: clamp(16px, 2.4vw, 28px);
	margin: 0;
	padding: 0;
	list-style: none;
}

/* Never wider than their column, whatever a year does with the columns. Without it, Safari
   leaves a card at its old width when the window gets narrower, past the edge of a phone. */
.slots > li {
	min-width: 0;
}

@media (max-width: 760px) {
	.slots {
		grid-template-columns: 1fr;
		gap: 40px;
	}
}
</style>
