import styles from './OrderTraceTimeline.module.scss';
import { useOrderTraceStore } from './useOrderTraceStore';
import { Tooltip } from '@mui/material';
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

const LABEL_WIDTH = 200; // Width reserved for service/name labels
const SIDEBAR_WIDTH = 240; // Adjust this value to match your sidebar width

const EVENT_ROW_HEIGHT = 30;
const BASE_ROW_HEIGHT = 30;

const OrderTraceTimeline = () => {
	const spans = useOrderTraceStore((s) => s.spans);
	const selectedSpan = useOrderTraceStore((s) => s.selectedSpan);
	const setSelectedSpan = useOrderTraceStore((s) => s.setSelectedSpan);
	const zoomLevel = useOrderTraceStore((s) => s.zoomLevel);
	const resetZoom = useOrderTraceStore((s) => s.resetZoom);
	const setZoomLevel = useOrderTraceStore((s) => s.setZoomLevel);

	const containerRef = useRef<HTMLDivElement>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 });
	const [containerWidth, setContainerWidth] = useState(1200);

	const minTime = Math.min(...spans.map((s) => s.startTime));
	const maxTime = Math.max(...spans.map((s) => s.endTime));
	const totalDuration = maxTime - minTime;

	// Group spans by service
	const serviceMap: Record<string, OrderSpan[]> = useMemo(() => {
		const map: Record<string, OrderSpan[]> = {};
		spans.forEach((span) => {
			if (!map[span.service]) map[span.service] = [];
			map[span.service].push(span);
		});
		return map;
	}, [spans]);
	const services = useMemo(() => Object.keys(serviceMap), [serviceMap]);

	// Calculate timeline width based on zoom level and container width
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

	const [pendingScrollLeft, setPendingScrollLeft] = useState<number | null>(
		null
	);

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

	useLayoutEffect(() => {
		if (pendingScrollLeft !== null && containerRef.current) {
			containerRef.current.scrollLeft = pendingScrollLeft;
			setPendingScrollLeft(null);
		}
	}, [pendingScrollLeft, timelineWidth]);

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

	const [expandedGroups, setExpandedGroups] = useState<
		Record<string, boolean>
	>({});

	const handleToggleGroup = (service: string, groupIdx: number) => {
		setExpandedGroups((prev) => ({
			...prev,
			[`${service}-${groupIdx}`]: !prev[`${service}-${groupIdx}`],
		}));
	};

	const sidebarRef = useRef<HTMLDivElement>(null);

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

	return (
		<>
			<ZoomControls />

			{/* Time Ruler */}
			<div
				style={{
					width: '100%',
					background: '#fff',
					position: 'relative',
					zIndex: 3,
				}}
			>
				<div
					style={{
						position: 'absolute',
						left: SIDEBAR_WIDTH,
						right: 0,
						height: 32,
						overflow: 'hidden',
						borderBottom: '1px solid #e0e0e0',
					}}
				>
					<div
						style={{
							position: 'relative',
							width: timelineWidth,
							height: '100%',
						}}
					>
						{getTimeTicks(minTime, maxTime, timelineWidth).map(
							(tick, idx) => (
								<div
									key={idx}
									style={{
										position: 'absolute',
										left: tick.left,
										top: 0,
										width: 1,
										height: '100%',
										borderLeft: '1px solid #bbb',
										textAlign: 'left',
									}}
								>
									<span
										style={{
											position: 'absolute',
											top: 0,
											left: 2,
											fontSize: 12,
											color: '#555',
											background: '#fff',
											padding: '0 2px',
										}}
									>
										{Math.round(tick.time)} ms
									</span>
								</div>
							)
						)}
					</div>
				</div>
			</div>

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
							const groups = groupOverlappingSpans(
								serviceMap[service]
							);
							// Find the largest expanded group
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
									className={styles.timelineRow}
									style={{
										position: 'relative',
										minHeight: rowHeight,
										height: rowHeight,
									}}
								>
									{groups.map((group, groupIdx) => {
										const groupStart = Math.min(
											...group.map((e) => e.startTime)
										);
										const groupEnd = Math.max(
											...group.map((e) => e.endTime)
										);
										const left =
											((groupStart - minTime) /
												totalDuration) *
											timelineWidth;
										const width = Math.max(
											((groupEnd - groupStart) /
												totalDuration) *
												timelineWidth,
											2
										);
										const isExpanded =
											expandedGroups[
												`${service}-${groupIdx}`
											];

										return (
											<div key={groupIdx}>
												<Tooltip
													title={
														group.length === 1
															? `${
																	group[0]
																		.name
															  } (${
																	groupEnd -
																	groupStart
															  }ms)`
															: `${
																	group.length
															  } eventos (${
																	groupEnd -
																	groupStart
															  }ms)`
													}
												>
													<div
														className={
															styles.eventBlock
														}
														style={{
															left,
															width,
															top: 0, // All main blocks at the same level
															zIndex: 2,
															cursor: 'pointer',
															position:
																'absolute',
															height: EVENT_ROW_HEIGHT,
															background:
																group.length > 1
																	? 'rgba(92, 101, 110, 1)'
																	: '#607d8b',
														}}
														onClick={() => {
															if (
																group.length ===
																1
															)
																setSelectedSpan(
																	group[0]
																);
															else
																handleToggleGroup(
																	service,
																	groupIdx
																);
														}}
													>
														<span
															className={
																styles.eventText
															}
														>
															{group.length > 1
																? `+${group.length}`
																: ''}
														</span>
													</div>
												</Tooltip>
												{isExpanded &&
													group.map((span, idx) => {
														const left =
															((span.startTime -
																minTime) /
																totalDuration) *
															timelineWidth;
														const width = Math.max(
															((span.endTime -
																span.startTime) /
																totalDuration) *
																timelineWidth,
															2
														);
														return (
															<Tooltip
																key={span.id}
																title={`${
																	span.name
																} (${
																	span.endTime -
																	span.startTime
																}ms)`}
															>
																<div
																	className={`${
																		styles.eventBlock
																	} ${
																		styles[
																			span
																				.status
																		]
																	}`}
																	style={{
																		left,
																		width,
																		top:
																			EVENT_ROW_HEIGHT +
																			idx *
																				EVENT_ROW_HEIGHT,
																		zIndex: 1,
																		position:
																			'absolute',
																		height: EVENT_ROW_HEIGHT,
																	}}
																	onClick={() =>
																		setSelectedSpan(
																			span
																		)
																	}
																>
																	<span
																		className={
																			styles.eventText
																		}
																	>
																		{
																			span.name
																		}
																	</span>
																</div>
															</Tooltip>
														);
													})}
											</div>
										);
									})}
								</div>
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

// Group overlapping spans for a service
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

function getTimeTicks(
	minTime: number,
	maxTime: number,
	timelineWidth: number,
	tickCount: number = 10
) {
	const duration = maxTime - minTime;
	const ticks = [];
	for (let i = 0; i <= tickCount; i++) {
		const time = minTime + (duration * i) / tickCount;
		const left = (timelineWidth * i) / tickCount;
		ticks.push({ time, left });
	}
	return ticks;
}

export default OrderTraceTimeline;
