/**
 * Device Settings Page
 */

import { useParams } from 'react-router-dom';

const DeviceSettings = () => {
	const { deviceId } = useParams();

	return (
		<div className="device-settings-page">
			<h2>Device Settings</h2>
			<p>Device ID: {deviceId}</p>
			{/* TODO: Implement device settings form */}
		</div>
	);
};

export default DeviceSettings;
