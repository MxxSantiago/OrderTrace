import { memo, RefObject, useMemo } from 'react';
import { BASE_ROW_HEIGHT, EVENT_ROW_HEIGHT, SIDEBAR_WIDTH } from '../../constants';

import styles from './ServicesSidebar.module.scss';
import groupOverlappingSpans from '../../helpers/groupOverlappingSpans';

interface ServicesSidebarProps {
	services: string[];
	serviceMap: Record<string, any>;
	expandedGroups: Record<string, boolean>;
	sidebarRef: RefObject<HTMLDivElement | null>;
}

const ServicesSidebar = ({ services, serviceMap, expandedGroups, sidebarRef }: ServicesSidebarProps) => {
	const rowHeights = useMemo(() => {
		return services.map((service) => {
			const groups = groupOverlappingSpans(serviceMap[service]);
			const maxExpanded = Math.max(
				0,
				...groups.map((group, groupIdx) => (expandedGroups[`${service}-${groupIdx}`] ? group.length : 0))
			);
			return BASE_ROW_HEIGHT + (maxExpanded > 0 ? maxExpanded * EVENT_ROW_HEIGHT : 0) + 1;
		});
	}, [services, serviceMap, expandedGroups]);

	return (
		<div className={styles.sidebar} ref={sidebarRef} style={{ width: SIDEBAR_WIDTH }}>
			{services.map((service, idx) => (
				<div key={service} className={styles.sidebarRow} style={{ height: rowHeights[idx] }}>
					{service}
				</div>
			))}
		</div>
	);
};

export default memo(ServicesSidebar);
