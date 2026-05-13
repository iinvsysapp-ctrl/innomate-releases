/**
 * Device Analytics Page
 */

import { useParams } from 'react-router-dom';
import { elementProps } from "@packages/shared";

const DeviceAnalytics = () => {
	const { deviceId } = useParams();

	return (
		<div {...elementProps("DeviceAnalytics_Container")} className="device-analytics-page">
			<h2>Device Analytics</h2>
			<p>Device ID: {deviceId}</p>
			{/* TODO: Implement device analytics charts */}
		</div>
	);
};

export default DeviceAnalytics;
