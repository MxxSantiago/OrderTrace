import { OrderSpan } from '../../types';
import { EVENT_ROW_HEIGHT } from '../../constants';

import styles from './TimelineEventBlock.module.scss';

type TimelineEventBlockProps = {
	left: number;
	width: number;
	top: number;
	zIndex: number;
	isGroup: boolean;
	groupSize?: number;
	span?: OrderSpan;
	onClick: () => void;
	isExpanded?: boolean;
};

const TimelineEventBlock = ({
	left,
	width,
	top,
	zIndex,
	isGroup,
	groupSize,
	span,
	onClick,
	isExpanded,
}: TimelineEventBlockProps) => (
	<div
		className={isGroup ? styles.eventBlock : `${styles.eventBlock} ${span ? styles[span.status] : ''}`}
		style={{
			left,
			width,
			top,
			zIndex,
			position: 'absolute',
			height: EVENT_ROW_HEIGHT,
			background: isGroup
				? groupSize && groupSize > 1
					? isExpanded
						? 'rgba(92, 101, 110, 0.7)'
						: 'rgba(92, 101, 110, 1)'
					: '#607d8b'
				: undefined,
			cursor: 'pointer',
		}}
		onClick={onClick}
	>
		<span className={styles.eventText}>
			{isGroup ? (
				<>
					<span style={{ marginRight: 4 }}>
						{groupSize && groupSize > 1 ? (isExpanded ? '▼' : '▶') : null}
					</span>
					{groupSize && groupSize > 1 ? `+${groupSize}` : span?.name}
				</>
			) : (
				span?.name
			)}
		</span>
	</div>
);

export default TimelineEventBlock;
