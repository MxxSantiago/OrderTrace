import { useEffect, useState } from 'react';

import { useOrderTraceStore } from './useOrderTraceStore';

import OrderTraceTimeline from './components/OrderTraceTimeline/OrderTraceTimeline';
import { testData } from './data';

const ProfileIcon = () => (
	<div
		style={{
			width: 36,
			height: 36,
			borderRadius: '50%',
			background: '#fff',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			boxShadow: '0 0 4px rgba(0,0,0,0.08)',
		}}
	>
		<svg width='24' height='24' fill='none' viewBox='0 0 24 24'>
			<circle cx='12' cy='9' r='4' fill='#1976d2' />
			<path d='M4 20c0-3.314 3.134-6 7-6s7 2.686 7 6' stroke='#1976d2' strokeWidth='2' strokeLinecap='round' />
		</svg>
	</div>
);

function OrderInfoBox() {
	const [infoOpen, setInfoOpen] = useState(true);
	const spans = useOrderTraceStore((s) => s.spans);
	const mainOrder = spans.find((s) => s.name === 'createOrder');
	if (!mainOrder) return null;

	return (
		<div
			style={{
				width: '100%',
				background: '#f5f8ff',
				borderBottom: '1px solid #e0e0e0',
				boxSizing: 'border-box',
				transition: 'padding 0.2s, height 0.2s',
				overflow: 'hidden',
				height: infoOpen ? 90 : 32,
				position: 'relative',
				display: 'flex',
				alignItems: 'center',
			}}
		>
			<button
				onClick={() => setInfoOpen((v) => !v)}
				style={{
					position: 'absolute',
					top: 8,
					right: 24,
					background: 'none',
					border: 'none',
					cursor: 'pointer',
					fontSize: 18,
					color: '#1976d2',
					zIndex: 2,
				}}
				aria-label={infoOpen ? 'Cerrar info' : 'Abrir info'}
			>
				{infoOpen ? '▲' : '▼'}
			</button>
			{infoOpen ? (
				<div
					style={{
						width: '100%',
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						gap: 32,
					}}
				>
					<div
						style={{
							fontWeight: 700,
							color: '#333',
							fontSize: 13,
						}}
					>
						Order: {mainOrder.properties?.orderId}
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Customer: <b>{mainOrder.properties?.customerId}</b>
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Total:{' '}
						<b>
							${mainOrder.properties?.totalAmount} {mainOrder.properties?.currency}
						</b>
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Status: <b style={{ color: '#4caf50' }}>{mainOrder.status}</b>
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Payment Method: <b>{mainOrder.properties?.paymentMethod}</b>
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Transaction ID: <b>{mainOrder.properties?.transactionId}</b>
					</div>
					<div style={{ color: '#333', fontSize: 13 }}>
						Created At: <b>{mainOrder.properties?.createdAt}</b>
					</div>
				</div>
			) : (
				<div
					style={{
						height: 32,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'flex-start',
						paddingLeft: 32,
						color: '#1976d2',
						fontWeight: 700,
						fontSize: 16,
					}}
				>
					Order Info
				</div>
			)}
		</div>
	);
}

function App() {
	useEffect(() => useOrderTraceStore.getState().setSpans(testData), []);

	return (
		<div style={{ height: '100vh', overflow: 'hidden' }}>
			<div
				style={{
					width: '100%',
					height: 56,
					background: '#1976d2',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'space-between',
					padding: '0 24px',
					boxSizing: 'border-box',
				}}
			>
				<div style={{ color: '#fff', fontWeight: 700, fontSize: 20 }}>Tracing</div>
				<div style={{ marginLeft: 'auto' }}>
					<ProfileIcon />
				</div>
			</div>
			<OrderInfoBox />
			<OrderTraceTimeline />
		</div>
	);
}

export default App;
