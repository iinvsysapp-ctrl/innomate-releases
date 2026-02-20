/**
 * Device Analytics Page
 */

import { useParams } from 'react-router-dom';

const DeviceAnalytics = () => {
	const { deviceId } = useParams();

	return (
		<div className="device-analytics-page">
			<h2>Device Analytics</h2>
			<p>Device ID: {deviceId}</p>
			{/* TODO: Implement device analytics charts */}
		</div>
	);
};

export default DeviceAnalytics;
