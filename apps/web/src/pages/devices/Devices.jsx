/**
 * Devices List Page
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Devices.css';

const Devices = () => {
	const navigate = useNavigate();
	const [devices, setDevices] = useState([]);

	return (
		<div className="devices-page">
			<div className="page-header">
				<h2>My Devices</h2>
				<button className="add-btn">+ Add Device</button>
			</div>

			{devices.length === 0 ? (
				<div className="empty-state">
					<div className="empty-icon">📱</div>
					<h3>No Devices Found</h3>
					<p>Start by adding your first smart device</p>
					<button className="add-btn">Add Device</button>
				</div>
			) : (
				<div className="devices-grid">
					{/* TODO: Map through devices */}
				</div>
			)}
		</div>
	);
};

export default Devices;
