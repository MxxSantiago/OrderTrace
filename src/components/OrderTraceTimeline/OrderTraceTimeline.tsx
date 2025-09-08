import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { debounce } from 'lodash';

import { OrderSpan } from '../../types';
import { SIDEBAR_WIDTH, BASE_ROW_HEIGHT, EVENT_ROW_HEIGHT, LABEL_WIDTH } from '../../constants';

import { useOrderTraceStore } from '../../useOrderTraceStore';

import ZoomControls, { MAX_ZOOM, MIN_ZOOM } from '../ZoomControls/ZoomControls';
import TimelineRow from '../TimelineRow/TimelineRow';
import TimeRuler from '../TimeRuler/TimeRuler';
import ServicesSidebar from '../ServicesSidebar/ServicesSidebar';
import groupOverlappingSpans from '../../helpers/groupOverlappingSpans';
import TimelineOverlay from '../TimelineOverlay/TimelineOverlay';
import EventDrawer from '../EventDrawer/EventDrawer';

import styles from './OrderTraceTimeline.module.scss';

const OrderTraceTimeline = () => {
	const spans = useOrderTraceStore((s) => s.spans);
	const selectedSpan = useOrderTraceStore((s) => s.selectedSpan);
	const setSelectedSpan = useOrderTraceStore((s) => s.setSelectedSpan);
	const zoomLevel = useOrderTraceStore((s) => s.zoomLevel);
	const resetZoom = useOrderTraceStore((s) => s.resetZoom);
	const setZoomLevel = useOrderTraceStore((s) => s.setZoomLevel);

	const containerRef = useRef<HTMLDivElement>(null);
	const sidebarRef = useRef<HTMLDivElement>(null);

	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 });
	const [containerWidth, setContainerWidth] = useState(1200);
	const [pendingScrollLeft, setPendingScrollLeft] = useState<number | null>(null);
	const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

	const serviceMap = useMemo(() => {
		const map: Record<string, OrderSpan[]> = {};
		spans.forEach((span) => {
			if (!map[span.service]) map[span.service] = [];
			map[span.service].push(span);
		});
		return map;
	}, [spans]);

	const services = useMemo(() => Object.keys(serviceMap), [serviceMap]);

	const groupedSpans = useMemo(() => {
		const grouped: Record<string, OrderSpan[][]> = {};
		services.forEach((service) => {
			grouped[service] = groupOverlappingSpans(serviceMap[service]);
		});
		return grouped;
	}, [services, serviceMap]);

	const minTime = useMemo(() => Math.min(...spans.map((s) => s.startTime)), [spans]);
	const maxTime = useMemo(() => Math.max(...spans.map((s) => s.endTime)), [spans]);
	const totalDuration = maxTime - minTime;
	const timelineWidth = containerWidth * zoomLevel;

	// Pan functionality
	const handleMouseDown = useCallback((e: React.MouseEvent) => {
		if (containerRef.current) {
			setIsDragging(true);
			setDragStart({
				x: e.pageX,
				scrollLeft: containerRef.current.scrollLeft,
			});
		}
	}, []);

	const handleMouseMove = useCallback(
		(e: React.MouseEvent) => {
			if (!isDragging || !containerRef.current) return;
			e.preventDefault();
			const x = e.pageX;
			const walk = (x - dragStart.x) * 2;
			containerRef.current.scrollLeft = dragStart.scrollLeft - walk;
		},
		[isDragging, dragStart]
	);

	const handleMouseUp = useCallback(() => {
		setIsDragging(false);
	}, []);

	const handleToggleGroup = useCallback((service: string, groupIdx: number) => {
		setExpandedGroups((prev) => ({
			...prev,
			[`${service}-${groupIdx}`]: !prev[`${service}-${groupIdx}`],
		}));
	}, []);

	// Wheel zoom
	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const handleWheel = (e: WheelEvent) => {
			if (e.altKey) {
				e.preventDefault();
				e.stopPropagation();

				const prevScrollLeft = container.scrollLeft;
				const prevWidth = containerWidth * zoomLevel;
				const mouseX = e.pageX - container.getBoundingClientRect().left + prevScrollLeft;
				const relX = mouseX / prevWidth;

				const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
				const newZoom = Math.max(MIN_ZOOM, Math.min(zoomLevel * zoomFactor, MAX_ZOOM));
				const newWidth = containerWidth * newZoom;

				const newScrollLeft = relX * newWidth - (mouseX - prevScrollLeft);

				setZoomLevel(newZoom);
				setPendingScrollLeft(newScrollLeft);
			}
		};

		container.addEventListener('wheel', handleWheel, { passive: false });

		return () => {
			container.removeEventListener('wheel', handleWheel);
		};
	}, [zoomLevel, setZoomLevel, containerWidth]);

	// Debounced resize handler
	useEffect(() => {
		const updateWidth = () => {
			const width = window.innerWidth - SIDEBAR_WIDTH;
			setContainerWidth(width > 400 ? width : 400);
		};
		const debouncedUpdateWidth = debounce(updateWidth, 100);
		updateWidth();
		window.addEventListener('resize', debouncedUpdateWidth);

		return () => window.removeEventListener('resize', debouncedUpdateWidth);
	}, []);

	// Auto-fit on initial load
	useEffect(() => {
		if (spans.length > 0) {
			setTimeout(resetZoom, 100);
		}
	}, [spans, resetZoom]);

	// Sync sidebar/timeline scroll
	useEffect(() => {
		const sidebar = sidebarRef.current;
		const timeline = containerRef.current;
		if (!sidebar || !timeline) return;

		let isSyncingSidebar = false;
		let isSyncingTimeline = false;

		const handleSidebarScroll = () => {
			if (isSyncingSidebar) {
				isSyncingSidebar = false;
				return;
			}
			isSyncingTimeline = true;
			timeline.scrollTop = sidebar.scrollTop;
		};

		const handleTimelineScroll = () => {
			if (isSyncingTimeline) {
				isSyncingTimeline = false;
				return;
			}
			isSyncingSidebar = true;
			sidebar.scrollTop = timeline.scrollTop;
		};

		sidebar.addEventListener('scroll', handleSidebarScroll);
		timeline.addEventListener('scroll', handleTimelineScroll);

		return () => {
			sidebar.removeEventListener('scroll', handleSidebarScroll);
			timeline.removeEventListener('scroll', handleTimelineScroll);
		};
	}, []);

	useLayoutEffect(() => {
		if (pendingScrollLeft !== null && containerRef.current) {
			containerRef.current.scrollLeft = pendingScrollLeft;
			setPendingScrollLeft(null);
		}
	}, [pendingScrollLeft, timelineWidth]);

	const timelineContainerStyle = useMemo(
		() => ({
			cursor: isDragging ? 'grabbing' : 'grab',
		}),
		[isDragging]
	);

	return (
		<>
			<ZoomControls />
			<TimeRuler minTime={minTime} maxTime={maxTime} timelineWidth={timelineWidth} />

			{ /* Main content area */ }
			<div
				style={{
					display: 'flex',
					flexDirection: 'row',
					height: '100%',
					width: '100%',
					position: 'relative',
					marginTop: 33,
				}}
			>
				<ServicesSidebar
					services={services}
					serviceMap={serviceMap}
					expandedGroups={expandedGroups}
					sidebarRef={sidebarRef}
				/>
				<TimelineOverlay services={services} serviceMap={serviceMap} expandedGroups={expandedGroups} />

				{/* Timeline */}
				<div
					className={styles.timelineContainer}
					ref={containerRef}
					onMouseDown={handleMouseDown}
					onMouseMove={handleMouseMove}
					onMouseUp={handleMouseUp}
					onMouseLeave={handleMouseUp}
					style={timelineContainerStyle}
				>
					<div style={{ width: timelineWidth + LABEL_WIDTH - 1 }}>
						{services.map((service) => {
							const groups = groupedSpans[service];
							const maxExpanded = Math.max(
								0,
								...groups.map((group, groupIdx) =>
									expandedGroups[`${service}-${groupIdx}`] ? group.length : 0
								)
							);
							const rowHeight = BASE_ROW_HEIGHT + (maxExpanded > 0 ? maxExpanded * EVENT_ROW_HEIGHT : 0);

							return (
								<TimelineRow
									key={service}
									service={service}
									groups={groups}
									rowHeight={rowHeight}
									minTime={minTime}
									totalDuration={totalDuration}
									timelineWidth={timelineWidth}
									expandedGroups={expandedGroups}
									setSelectedSpan={setSelectedSpan}
									handleToggleGroup={handleToggleGroup}
								/>
							);
						})}
					</div>
				</div>
			</div>

			<EventDrawer selectedSpan={selectedSpan} setSelectedSpan={setSelectedSpan} />
		</>
	);
};

export default OrderTraceTimeline;
// ...existing code...
