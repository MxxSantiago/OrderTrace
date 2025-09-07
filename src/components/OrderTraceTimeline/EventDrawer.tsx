import { Drawer, Box, Typography } from '@mui/material';

const EventDrawer = ({
	selectedSpan,
	setSelectedSpan,
}: {
	selectedSpan: any;
	setSelectedSpan: (span: any) => void;
}) => {
	return (
		<Drawer
			anchor='bottom'
			open={!!selectedSpan}
			onClose={() => setSelectedSpan(null)}
		>
			<Box p={2} width={400}>
				<Typography variant='h6'>Detalles del evento</Typography>
				{selectedSpan && (
					<>
						<Typography variant='subtitle2'>
							ID: {selectedSpan.id}
						</Typography>
						<Typography variant='subtitle2'>
							Servicio: {selectedSpan.service}
						</Typography>
						<Typography variant='subtitle2'>
							Estado: {selectedSpan.status}
						</Typography>
						<Typography variant='subtitle2'>
							Inicio:{' '}
							{new Date(selectedSpan.startTime).toISOString()}
						</Typography>
						<Typography variant='subtitle2'>
							Duración:{' '}
							{selectedSpan.endTime - selectedSpan.startTime} ms
						</Typography>
						<Typography variant='subtitle2' sx={{ mt: 2 }}>
							Propiedades:
						</Typography>
						<pre>
							{JSON.stringify(selectedSpan.properties, null, 2)}
						</pre>
					</>
				)}
			</Box>
		</Drawer>
	);
};

export default EventDrawer;
