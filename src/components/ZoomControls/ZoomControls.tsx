import { ZoomOut, ZoomIn, FitScreen } from '@mui/icons-material';
import { IconButton, Button, Typography } from '@mui/material';

import styles from './ZoomControls.module.scss';
import { useOrderTraceStore } from '../OrderTraceTimeline/useOrderTraceStore';
import { useCallback } from 'react';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 10;

const ZoomControls = () => {
	const zoomLevel = useOrderTraceStore((s) => s.zoomLevel);
	const setZoomLevel = useOrderTraceStore((s) => s.setZoomLevel);
	const resetZoom = useOrderTraceStore((s) => s.resetZoom);

	const handleZoomIn = useCallback(() => {
		setZoomLevel(Math.min(zoomLevel * 1.5, MAX_ZOOM));
	}, [zoomLevel, setZoomLevel]);

	const handleZoomOut = useCallback(() => {
		setZoomLevel(Math.max(zoomLevel / 1.5, MIN_ZOOM));
	}, [zoomLevel, setZoomLevel]);

	return (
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
			<IconButton onClick={resetZoom} size='small' title='Fit to screen'>
				<FitScreen />
			</IconButton>
			<Typography
				variant='caption'
				sx={{ ml: 2, color: 'text.secondary' }}
			>
				Ctrl + Scroll para zoom
			</Typography>
		</div>
	);
};

export default ZoomControls;
