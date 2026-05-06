/**
 * Device Details Page
 */

import { useParams } from 'react-router-dom';
import { elementProps } from "@packages/shared";

const DeviceDetails = () => {
	const { deviceId } = useParams();

	return (
		<div {...elementProps("DeviceDetails_Container")} className="device-details-page">
			<h2>Device Details</h2>
			<p>Device ID: {deviceId}</p>
			{/* TODO: Implement device details view */}
		</div>
	);
};

export default DeviceDetails;
