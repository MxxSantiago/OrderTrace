import { memo } from 'react';

import { BASE_ROW_HEIGHT, EVENT_ROW_HEIGHT } from '../../constants';

import groupOverlappingSpans from '../../helpers/groupOverlappingSpans';

import styles from './TimelineOverlay.module.scss';

interface TimelineOverlayProps {
	services: string[];
	serviceMap: Record<string, any>;
	expandedGroups: Record<string, boolean>;
}

const TimelineOverlay = ({ services, serviceMap, expandedGroups }: TimelineOverlayProps) => {
	return (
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
			{services.map((service) => {
				const groups = groupOverlappingSpans(serviceMap[service]);
				const maxExpanded = Math.max(
					0,
					...groups.map((group, groupIdx) => (expandedGroups[`${service}-${groupIdx}`] ? group.length : 0))
				);
				const rowHeight = BASE_ROW_HEIGHT + (maxExpanded > 0 ? maxExpanded * EVENT_ROW_HEIGHT : 0);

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
	);
};

export default memo(TimelineOverlay);
