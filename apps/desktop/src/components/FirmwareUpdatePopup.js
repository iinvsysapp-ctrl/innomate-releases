import React from "react";
import "../styles/FirmwareUpdatePopup.css"; // Optional for styling

const FirmwareUpdatePopup = ({ onClose }) => {
	return (
		<div className="popup-overlay">
			<div className="popup">
				<h3>Firmware Update</h3>
				<p>Device has the latest firmware. Scheduled update will happen at 12:00 AM.</p>
				<button onClick={onClose}>OK</button>
			</div>
		</div>
	);
};

export default FirmwareUpdatePopup;
