import { OrderSpan } from '../components/OrderTraceTimeline/types';

function sortSpansHierarchically(spans: OrderSpan[]): OrderSpan[] {
	const map = new Map<string, OrderSpan[]>();
	const roots: OrderSpan[] = [];

	spans.forEach((s) => {
		if (s.parentId) {
			if (!map.has(s.parentId)) map.set(s.parentId, []);
			map.get(s.parentId)!.push(s);
		} else {
			roots.push(s);
		}
	});

	const result: OrderSpan[] = [];

	const traverse = (span: OrderSpan, depth = 0) => {
		result.push({ ...span, name: '—'.repeat(depth) + ' ' + span.name });
		const children = map.get(span.id) || [];
		children.sort((a, b) => a.startTime - b.startTime);
		children.forEach((child) => traverse(child, depth + 1));
	};

	roots
		.sort((a, b) => a.startTime - b.startTime)
		.forEach((root) => traverse(root));
	return result;
}

export default sortSpansHierarchically;
