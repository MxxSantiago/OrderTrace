import { OrderSpan } from '../types';

function groupOverlappingSpans(spans: OrderSpan[]): OrderSpan[][] {
	const sorted = spans.slice().sort((a, b) => a.startTime - b.startTime);
	const groups: OrderSpan[][] = [];
	let currentGroup: OrderSpan[] = [];

	for (const span of sorted) {
		if (currentGroup.length === 0 || span.startTime < Math.max(...currentGroup.map((s) => s.endTime))) {
			currentGroup.push(span);
		} else {
			groups.push(currentGroup);
			currentGroup = [span];
		}
	}
	if (currentGroup.length) groups.push(currentGroup);
	return groups;
}

export default groupOverlappingSpans;
