import { useState } from "react";

const RemoveDeviceModal = ({ open, onClose, onConfirm }) => {
	if (!open) return null;

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center">
			{/* Background Overlay (blur + dim) */}
			<div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>

			{/* Modal Card */}
			<div className="relative bg-white w-[90%] max-w-md rounded-2xl p-6 text-center shadow-lg">
				<h2 className="text-xl font-semibold text-[#2b2b2b]">Remove Device</h2>

				<p className="text-gray-500 mt-4 text-sm leading-relaxed">
					Are you sure you want to remove this device from your account?
				</p>

				{/* Remove Button */}
				<button
					onClick={onConfirm}
					className="mt-6 w-full py-3 rounded-xl bg-[#c9a35f] text-white font-medium"
				>
					Remove
				</button>

				{/* Cancel */}
				<button onClick={onClose} className="mt-4 text-gray-500 font-medium">
					Cancel
				</button>
			</div>
		</div>
	);
};

export default RemoveDeviceModal;
