import { create } from 'zustand';

import { OrderSpan } from './types';

type OrderTraceStore = {
	spans: OrderSpan[];
	setSpans: (spans: OrderSpan[]) => void;
	selectedSpan: OrderSpan | null;
	setSelectedSpan: (span: OrderSpan | null) => void;
	zoomLevel: number;
	setZoomLevel: (zoom: number) => void;
	resetZoom: () => void;
};

export const useOrderTraceStore = create<OrderTraceStore>((set) => ({
	spans: [],
	setSpans: (spans) => set({ spans }),
	selectedSpan: null,
	setSelectedSpan: (span) => set({ selectedSpan: span }),
	zoomLevel: 1,
	setZoomLevel: (zoom) =>
		set({ zoomLevel: Math.max(0.1, Math.min(10, zoom)) }),
	resetZoom: () => set({ zoomLevel: 1 }),
}));
