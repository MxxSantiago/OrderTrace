import { Tooltip } from '@mui/material';
import { memo } from 'react';
import { OrderSpan } from '../OrderTraceTimeline/types';

import styles from './TimelineRow.module.scss';
import { EVENT_ROW_HEIGHT } from '../../constants';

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
	}: {
		service: string;
		groups: OrderSpan[][];
		rowHeight: number;
		minTime: number;
		totalDuration: number;
		timelineWidth: number;
		expandedGroups: Record<string, boolean>;
		setSelectedSpan: (span: OrderSpan | null) => void;
		handleToggleGroup: (service: string, groupIdx: number) => void;
	}) => (
		<div
			className={styles.timelineRow}
			style={{
				position: 'relative',
				minHeight: rowHeight,
				height: rowHeight,
			}}
		>
			{groups.map((group: any[], groupIdx: number) => {
				const groupStart = Math.min(
					...group.map((e: { startTime: number }) => e.startTime)
				);
				const groupEnd = Math.max(
					...group.map((e: { endTime: number }) => e.endTime)
				);
				const left =
					((groupStart - minTime) / totalDuration) * timelineWidth;
				const width = Math.max(
					((groupEnd - groupStart) / totalDuration) * timelineWidth,
					2
				);
				const isExpanded = expandedGroups[`${service}-${groupIdx}`];

				return (
					<div key={groupIdx}>
						<Tooltip
							title={
								group.length === 1
									? `${group[0].name} (${
											groupEnd - groupStart
									  }ms)`
									: `${group.length} eventos (${
											groupEnd - groupStart
									  }ms)`
							}
						>
							<div
								className={styles.eventBlock}
								style={{
									left,
									width,
									top: 0,
									zIndex: 2,
									cursor: 'pointer',
									position: 'absolute',
									height: EVENT_ROW_HEIGHT,
									background:
										group.length > 1
											? 'rgba(92, 101, 110, 1)'
											: '#607d8b',
								}}
								onClick={() => {
									if (group.length === 1)
										setSelectedSpan(group[0]);
									else handleToggleGroup(service, groupIdx);
								}}
							>
								<span className={styles.eventText}>
									{group.length > 1 ? `+${group.length}` : ''}
								</span>
							</div>
						</Tooltip>
						{isExpanded &&
							group.map((span, idx) => {
								const left =
									((span.startTime - minTime) /
										totalDuration) *
									timelineWidth;
								const width = Math.max(
									((span.endTime - span.startTime) /
										totalDuration) *
										timelineWidth,
									2
								);
								return (
									<Tooltip
										key={span.id}
										title={`${span.name} (${
											span.endTime - span.startTime
										}ms)`}
									>
										<div
											className={`${styles.eventBlock} ${
												styles[span.status]
											}`}
											style={{
												left,
												width,
												top:
													EVENT_ROW_HEIGHT +
													idx * EVENT_ROW_HEIGHT,
												zIndex: 1,
												position: 'absolute',
												height: EVENT_ROW_HEIGHT,
											}}
											onClick={() =>
												setSelectedSpan(span)
											}
										>
											<span className={styles.eventText}>
												{span.name}
											</span>
										</div>
									</Tooltip>
								);
							})}
					</div>
				);
			})}
		</div>
	)
);

export default TimelineRow;
