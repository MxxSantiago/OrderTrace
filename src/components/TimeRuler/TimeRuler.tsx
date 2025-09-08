import { memo } from 'react';
import { SIDEBAR_WIDTH } from '../../constants';

const TimeRuler = ({
	minTime,
	maxTime,
	timelineWidth,
}: {
	minTime: number;
	maxTime: number;
	timelineWidth: number;
}) => {
	return (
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
									{formatTimeLabel(tick.time)}
								</span>
							</div>
						)
					)}
				</div>
			</div>
		</div>
	);
};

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

function formatTimeLabel(ms: number) {
	const date = new Date(ms);
	return date.toLocaleTimeString('en-US', {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
	});
}

export default memo(TimeRuler);
