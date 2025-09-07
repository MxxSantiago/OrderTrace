export type OrderSpan = {
	id: string;
	parentId?: string;
	name: string;
	service: string;
	startTime: number; // ms
	endTime: number; // ms
	status: 'success' | 'error' | 'pending';
	properties: Record<string, any>;
};
