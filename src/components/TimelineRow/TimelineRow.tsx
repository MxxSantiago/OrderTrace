import { memo, useCallback } from 'react';

import { OrderSpan } from '../../types';
import { EVENT_ROW_HEIGHT } from '../../constants';

import TimelineEventBlock from '../TimelineEventBlock/TimelineEventBlock';

import styles from './TimelineRow.module.scss';

type TimelineRowProps = {
	service: string;
	groups: OrderSpan[][];
	rowHeight: number;
	minTime: number;
	totalDuration: number;
	timelineWidth: number;
	expandedGroups: Record<string, boolean>;
	setSelectedSpan: (span: OrderSpan | null) => void;
	handleToggleGroup: (service: string, groupIdx: number) => void;
};

const getLeft = (start: number, min: number, duration: number, width: number) => ((start - min) / duration) * width;

const getWidth = (start: number, end: number, duration: number, width: number) =>
	Math.max(((end - start) / duration) * width, 2);

const TimelineRow = memo(
	({
		service,
		groups,
		rowHeight,
		minTime,
		totalDuration,
		timelineWidth,
		expandedGroups,
		setSelectedSpan,
		handleToggleGroup,
	}: TimelineRowProps) => {
		const handleBlockClick = useCallback(
			(group: OrderSpan[], groupIdx: number) => {
				if (group.length === 1) setSelectedSpan(group[0]);
				else handleToggleGroup(service, groupIdx);
			},
			[setSelectedSpan, handleToggleGroup, service]
		);

		const handleSpanClick = useCallback((span: OrderSpan) => setSelectedSpan(span), [setSelectedSpan]);

		return (
			<div
				className={styles.timelineRow}
				style={{
					position: 'relative',
					minHeight: rowHeight,
					height: rowHeight,
				}}
			>
				{groups.map((group, groupIdx) => {
					const groupStart = Math.min(...group.map((e) => e.startTime));
					const groupEnd = Math.max(...group.map((e) => e.endTime));
					const left = getLeft(groupStart, minTime, totalDuration, timelineWidth);
					const width = getWidth(groupStart, groupEnd, totalDuration, timelineWidth);
					const isExpanded = expandedGroups[`${service}-${groupIdx}`];

					return (
						<div key={groupIdx}>
							<TimelineEventBlock
								left={left}
								width={width}
								top={0}
								zIndex={2}
								isGroup={true}
								groupSize={group.length}
								onClick={() => handleBlockClick(group, groupIdx)}
								span={group.length === 1 ? group[0] : undefined}
								isExpanded={isExpanded}
							/>
							{isExpanded &&
								group.map((span, idx) => {
									const left = getLeft(span.startTime, minTime, totalDuration, timelineWidth);
									const width = getWidth(span.startTime, span.endTime, totalDuration, timelineWidth);
									return (
										<TimelineEventBlock
											key={span.id || idx}
											left={left}
											width={width}
											top={EVENT_ROW_HEIGHT + idx * EVENT_ROW_HEIGHT}
											zIndex={1}
											isGroup={false}
											span={span}
											onClick={() => handleSpanClick(span)}
										/>
									);
								})}
						</div>
					);
				})}
			</div>
		);
	}
);

export default TimelineRow;
