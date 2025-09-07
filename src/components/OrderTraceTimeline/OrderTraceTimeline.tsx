import styles from './OrderTraceTimeline.module.scss';
import { useOrderTraceStore } from './useOrderTraceStore';
import { Typography, Tooltip, Button, IconButton } from '@mui/material';
import { ZoomIn, ZoomOut, FitScreen } from '@mui/icons-material';
import { OrderSpan } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';
import EventDrawer from './EventDrawer';
import sortSpansHierarchically from '../../helpers/sortSpansHierarchically';

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 10;
const LABEL_WIDTH = 200; // Width reserved for service/name labels
const SIDEBAR_WIDTH = 240; // Adjust this value to match your sidebar width

const OrderTraceTimeline = () => {
	const spans = useOrderTraceStore((s) => s.spans);
	const selectedSpan = useOrderTraceStore((s) => s.selectedSpan);
	const setSelectedSpan = useOrderTraceStore((s) => s.setSelectedSpan);
	const zoomLevel = useOrderTraceStore((s) => s.zoomLevel);
	const setZoomLevel = useOrderTraceStore((s) => s.setZoomLevel);
	const resetZoom = useOrderTraceStore((s) => s.resetZoom);

	const containerRef = useRef<HTMLDivElement>(null);
	const [isDragging, setIsDragging] = useState(false);
	const [dragStart, setDragStart] = useState({ x: 0, scrollLeft: 0 });
	const [containerWidth, setContainerWidth] = useState(1200);

	const minTime = Math.min(...spans.map((s) => s.startTime));
	const maxTime = Math.max(...spans.map((s) => s.endTime));
	const totalDuration = maxTime - minTime;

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

	// Calculate timeline width based on zoom level and container width
	const timelineWidth = containerWidth * zoomLevel;

	const getOffset = (time: number) =>
		LABEL_WIDTH + ((time - minTime) / totalDuration) * timelineWidth;

	// Zoom handlers
	const handleZoomIn = useCallback(() => {
		setZoomLevel(Math.min(zoomLevel * 1.5, MAX_ZOOM));
	}, [zoomLevel, setZoomLevel]);

	const handleZoomOut = useCallback(() => {
		setZoomLevel(Math.max(zoomLevel / 1.5, MIN_ZOOM));
	}, [zoomLevel, setZoomLevel]);

	const handleFitToScreen = useCallback(() => {
		setZoomLevel(1);
	}, [setZoomLevel]);

	// Mouse wheel zoom
	const handleWheel = useCallback(
		(e: React.WheelEvent) => {
			if (e.altKey) {
				e.preventDefault();
				e.stopPropagation();
				const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
				setZoomLevel(
					Math.max(
						MIN_ZOOM,
						Math.min(zoomLevel * zoomFactor, MAX_ZOOM)
					)
				);
			}
		},
		[zoomLevel, setZoomLevel]
	);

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

	// Auto-fit on initial load
	useEffect(() => {
		if (spans.length > 0) {
			setTimeout(handleFitToScreen, 100);
		}
	}, [spans.length, handleFitToScreen]);

	// Prevent browser zoom when hovering over timeline
	useEffect(() => {
		const container = containerRef.current;

		if (!container) return;

		const preventBrowserZoom = (e: WheelEvent) => {
			if (e.altKey) {
				e.preventDefault();
			}
		};

		container.addEventListener('wheel', preventBrowserZoom, {
			passive: false,
		});

		return () => {
			if (!container) return;
			container.removeEventListener('wheel', preventBrowserZoom);
		};
	}, []);

	const renderSpanRow = (span: OrderSpan) => {
		const left = getOffset(span.startTime);
		const width = Math.max(getOffset(span.endTime) - left, 2); // Minimum 2px width

		return (
			<div className={styles.timelineRow} key={span.id}>
				<div className={styles.label}>
					{span.service} / {span.name}
				</div>
				<Tooltip
					title={`${span.name} (${span.endTime - span.startTime}ms)`}
				>
					<div
						className={`${styles.eventBlock} ${
							styles[span.status]
						}`}
						style={{ left, width }}
						onClick={() => setSelectedSpan(span)}
					>
						<span className={styles.eventText}>
							{width > 50 ? span.name : ''}
						</span>
					</div>
				</Tooltip>
			</div>
		);
	};

	const sortedSpans = sortSpansHierarchically(spans);

	return (
		<>
			{/* Zoom Controls */}
			<div className={styles.zoomControls}>
				<IconButton
					onClick={handleZoomOut}
					disabled={zoomLevel <= MIN_ZOOM}
					size='small'
					title='Zoom Out'
				>
					<ZoomOut />
				</IconButton>
				<Button
					variant='outlined'
					size='small'
					onClick={resetZoom}
					className={styles.zoomIndicator}
					title='Reset Zoom'
				>
					{Math.round(zoomLevel * 100)}%
				</Button>
				<IconButton
					onClick={handleZoomIn}
					disabled={zoomLevel >= MAX_ZOOM}
					size='small'
					title='Zoom In'
				>
					<ZoomIn />
				</IconButton>
				<IconButton
					onClick={handleFitToScreen}
					size='small'
					title='Fit to screen'
				>
					<FitScreen />
				</IconButton>
				<Typography
					variant='caption'
					sx={{ ml: 2, color: 'text.secondary' }}
				>
					Ctrl + Scroll para zoom
				</Typography>
			</div>

			<div
				className={styles.timelineContainer}
				ref={containerRef}
				onWheel={handleWheel}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
				onMouseUp={handleMouseUp}
				onMouseLeave={handleMouseUp}
				style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
			>
				<div
					className={styles.track}
					style={{ width: timelineWidth + LABEL_WIDTH }}
				>
					{sortedSpans.map(renderSpanRow)}
				</div>
			</div>

			<EventDrawer
				selectedSpan={selectedSpan}
				setSelectedSpan={setSelectedSpan}
			/>
		</>
	);
};

export default OrderTraceTimeline;
