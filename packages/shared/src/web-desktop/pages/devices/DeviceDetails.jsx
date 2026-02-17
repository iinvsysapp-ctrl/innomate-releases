/**
 * Device Details Page
 */

import { useParams } from 'react-router-dom';

const DeviceDetails = () => {
	const { deviceId } = useParams();

	return (
		<div className="device-details-page">
			<h2>Device Details</h2>
			<p>Device ID: {deviceId}</p>
			{/* TODO: Implement device details view */}
		</div>
	);
};

export default DeviceDetails;
