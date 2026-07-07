/**
 * Unlinked Devices Page
 */

import { elementProps } from "@packages/shared";

const UnlinkedDevices = () => {
	return (
		<div {...elementProps("UnlinkedDevices_Container")} className="unlinked-devices-page">
			<h2>Unlinked Devices</h2>
			{/* TODO: Implement unlinked devices list */}
			<p>No unlinked devices found</p>
		</div>
	);
};

export default UnlinkedDevices;
