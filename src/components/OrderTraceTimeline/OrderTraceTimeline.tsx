import styles from './OrderTraceTimeline.module.scss';
import { useOrderTraceStore } from './useOrderTraceStore';
import { OrderSpan } from './types';
import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import EventDrawer from './EventDrawer';
import ZoomControls, { MAX_ZOOM, MIN_ZOOM } from '../ZoomControls/ZoomControls';
import TimelineRow from '../TimelineRow/TimelineRow';
import {
	SIDEBAR_WIDTH,
	BASE_ROW_HEIGHT,
	EVENT_ROW_HEIGHT,
	LABEL_WIDTH,
} from '../../constants';
import TimeRuler from '../TimeRuler/TimeRuler';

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
	const [pendingScrollLeft, setPendingScrollLeft] = useState<number | null>(
		null
	);
	const [expandedGroups, setExpandedGroups] = useState<
		Record<string, boolean>
	>({});

	const minTime = useMemo(
		() => Math.min(...spans.map((s) => s.startTime)),
		[spans]
	);
	const maxTime = useMemo(
		() => Math.max(...spans.map((s) => s.endTime)),
		[spans]
	);
	const totalDuration = useMemo(() => maxTime - minTime, [minTime, maxTime]);
	const timelineWidth = useMemo(
		() => containerWidth * zoomLevel,
		[containerWidth, zoomLevel]
	);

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
		const result: Record<string, OrderSpan[][]> = {};
		services.forEach((service) => {
			result[service] = groupOverlappingSpans(serviceMap[service]);
		});
		return result;
	}, [serviceMap, services]);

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

	const handleToggleGroup = (service: string, groupIdx: number) => {
		setExpandedGroups((prev) => ({
			...prev,
			[`${service}-${groupIdx}`]: !prev[`${service}-${groupIdx}`],
		}));
	};

	useEffect(() => {
		const container = containerRef.current;
		if (!container) return;

		const handleWheel = (e: WheelEvent) => {
			if (e.altKey) {
				e.preventDefault();
				e.stopPropagation();

				const prevScrollLeft = container.scrollLeft;
				const prevWidth = containerWidth * zoomLevel;
				const mouseX =
					e.pageX -
					container.getBoundingClientRect().left +
					prevScrollLeft;
				const relX = mouseX / prevWidth;

				const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
				const newZoom = Math.max(
					MIN_ZOOM,
					Math.min(zoomLevel * zoomFactor, MAX_ZOOM)
				);
				const newWidth = containerWidth * newZoom;

				const newScrollLeft =
					relX * newWidth - (mouseX - prevScrollLeft);

				setZoomLevel(newZoom);
				setPendingScrollLeft(newScrollLeft);
			}
		};

		container.addEventListener('wheel', handleWheel, { passive: false });

		return () => {
			container.removeEventListener('wheel', handleWheel);
		};
	}, [zoomLevel, setZoomLevel, containerWidth]);

	// Update container width on resize
	useEffect(() => {
		const updateWidth = () => {
			const width = window.innerWidth - SIDEBAR_WIDTH; // 32 for padding/margin
			setContainerWidth(width > 400 ? width : 400); // Minimum width
		};
		updateWidth();
		window.addEventListener('resize', updateWidth);

		return () => window.removeEventListener('resize', updateWidth);
	}, []);

	// Auto-fit on initial load
	useEffect(() => {
		if (spans.length > 0) {
			setTimeout(resetZoom, 100);
		}
	}, [spans, resetZoom]);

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

	return (
		<>
			<ZoomControls />
			<TimeRuler
				minTime={minTime}
				maxTime={maxTime}
				timelineWidth={timelineWidth}
			/>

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
				{/* Sidebar */}
				<div
					className={styles.sidebar}
					ref={sidebarRef}
					style={{
						width: SIDEBAR_WIDTH,
						overflowX: 'hidden',
						height: '100%',
						flexShrink: 0,
						background: '#fafafa',
						borderRight: '1px solid #e0e0e0',
						overflowY: 'auto',
					}}
				>
					{services.map((service) => {
						const groups = groupOverlappingSpans(
							serviceMap[service]
						);
						const maxExpanded = Math.max(
							0,
							...groups.map((group, groupIdx) =>
								expandedGroups[`${service}-${groupIdx}`]
									? group.length
									: 0
							)
						);
						const rowHeight =
							BASE_ROW_HEIGHT +
							(maxExpanded > 0
								? maxExpanded * EVENT_ROW_HEIGHT
								: 0) +
							1;

						return (
							<div
								key={service}
								className={styles.sidebarRow}
								style={{
									height: rowHeight,
									display: 'flex',
									borderBottom: '1px solid #e0e0e0',
									paddingLeft: 12,
									boxSizing: 'border-box',
									fontWeight: 500,
									paddingTop: 7,
								}}
							>
								{service}
							</div>
						);
					})}
				</div>

				{/* Overlay for borders */}
				<div
					className={styles.timelineBorderOverlay}
					style={{
						position: 'absolute',
						top: 0,
						left: 0,
						width: '100%',
						height: '100%',
						pointerEvents: 'none',
						zIndex: 1,
					}}
				>
					{services.map((service, idx) => {
						const groups = groupOverlappingSpans(
							serviceMap[service]
						);
						const maxExpanded = Math.max(
							0,
							...groups.map((group, groupIdx) =>
								expandedGroups[`${service}-${groupIdx}`]
									? group.length
									: 0
							)
						);
						const rowHeight =
							BASE_ROW_HEIGHT +
							(maxExpanded > 0
								? maxExpanded * EVENT_ROW_HEIGHT
								: 0);

						return (
							<div
								key={service}
								className={styles.timelineBorderRow}
								style={{
									height: rowHeight,
									borderBottom: '1px solid #ccc',
									width: '100%',
								}}
							/>
						);
					})}
				</div>

				{/* Timeline */}
				<div
					className={styles.timelineContainer}
					ref={containerRef}
					onMouseDown={handleMouseDown}
					onMouseMove={handleMouseMove}
					onMouseUp={handleMouseUp}
					onMouseLeave={handleMouseUp}
					style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
				>
					<div
						className={styles.track}
						style={{ width: timelineWidth + LABEL_WIDTH - 1 }}
					>
						{services.map((service) => {
							const groups = groupedSpans[service];
							const maxExpanded = Math.max(
								0,
								...groups.map((group, groupIdx) =>
									expandedGroups[`${service}-${groupIdx}`]
										? group.length
										: 0
								)
							);
							const rowHeight =
								BASE_ROW_HEIGHT +
								(maxExpanded > 0
									? maxExpanded * EVENT_ROW_HEIGHT
									: 0);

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

			<EventDrawer
				selectedSpan={selectedSpan}
				setSelectedSpan={setSelectedSpan}
			/>
		</>
	);
};

function groupOverlappingSpans(spans: OrderSpan[]): OrderSpan[][] {
	const sorted = spans.slice().sort((a, b) => a.startTime - b.startTime);
	const groups: OrderSpan[][] = [];
	let currentGroup: OrderSpan[] = [];

	for (const span of sorted) {
		if (
			currentGroup.length === 0 ||
			span.startTime < Math.max(...currentGroup.map((s) => s.endTime))
		) {
			currentGroup.push(span);
		} else {
			groups.push(currentGroup);
			currentGroup = [span];
		}
	}
	if (currentGroup.length) groups.push(currentGroup);
	return groups;
}

export default OrderTraceTimeline;
