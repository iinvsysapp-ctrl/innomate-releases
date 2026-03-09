/**
 * Devices List Page
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Devices = () => {
	const navigate = useNavigate();
	const [devices, setDevices] = useState([]);

	return (
		<div className="p-5">
			{/* Header */}
			<div className="flex flex-row gap-2 mb-6">
				<div>back Icon</div>

				<div className="flex flex-col">
					<h2 className="text-2xl font-medium text-[#1C1C1E]">Devices</h2>
					<div className="text-gray-500">
						Manage your building with a flexible multi-level hierarchy.
					</div>
				</div>
			</div>

			{/* Empty State */}
			{!devices.length === 0 ? (
				<div className="text-center py-[60px] px-5 bg-white rounded-xl shadow-sm">
					<div className="text-6xl mb-4">📱</div>

					<h3 className="text-xl text-[#1a1a2e] mb-2 font-medium">No Devices Found</h3>

					<p className="text-gray-500 mb-6">Start by adding your first smart device</p>

					<button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
						Add Device
					</button>
				</div>
			) : (
				<div className="grid gap-5 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]">
					<div className="flex w-64 h-70 bg-[rgba(250,250,250,1)] rounded-[0.5rem] cursor-pointer shadow-[0_10px_20px_rgba(0,0,0,0.3)]"></div>
				</div>
			)}
		</div>
	);
};

export default Devices;
