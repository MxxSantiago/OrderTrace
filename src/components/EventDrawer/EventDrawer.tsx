import { Drawer, Box, Typography } from '@mui/material';

const EventDrawer = ({
	selectedSpan,
	setSelectedSpan,
}: {
	selectedSpan: any;
	setSelectedSpan: (span: any) => void;
}) => {
	return (
		<Drawer anchor='bottom' open={!!selectedSpan} onClose={() => setSelectedSpan(null)}>
			<Box p={2} width={400}>
				<Typography variant='h6'>Event Details</Typography>
				{selectedSpan && (
					<>
						<Typography variant='subtitle2'>ID: {selectedSpan.id}</Typography>
						<Typography variant='subtitle2'>Service: {selectedSpan.service}</Typography>
						<Typography variant='subtitle2'>Status: {selectedSpan.status}</Typography>
						<Typography variant='subtitle2'>
							Start: {new Date(selectedSpan.startTime).toISOString()}
						</Typography>
						<Typography variant='subtitle2'>
							Duration: {selectedSpan.endTime - selectedSpan.startTime} ms
						</Typography>
						<Typography variant='subtitle2' sx={{ mt: 2 }}>
							Properties:
						</Typography>
						<pre>{JSON.stringify(selectedSpan.properties, null, 2)}</pre>
					</>
				)}
			</Box>
		</Drawer>
	);
};

export default EventDrawer;
