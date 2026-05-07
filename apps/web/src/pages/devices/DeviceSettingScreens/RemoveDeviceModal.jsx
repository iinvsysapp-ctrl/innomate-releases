import { useState } from "react";
import { elementProps } from "@packages/shared";

const RemoveDeviceModal = ({ open, onClose, onConfirm }) => {
	const [confirming, setConfirming] = useState(false);

	if (!open) return null;

	const handleConfirm = async () => {
		setConfirming(true);
		await onConfirm?.();
		setConfirming(false);
	};

	return (
		<div
          {...elementProps("RemoveDeviceModal_Container")} className="fixed inset-0 z-50 flex items-center justify-center px-4">
			<div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

			<div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl px-6 py-8 flex flex-col items-center gap-4">
				{/* Icon */}
				<div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
					<svg width="26" height="26" viewBox="0 0 24 24" fill="none">
						<path
							d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
							stroke="#ef4444"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path d="M10 11v6M14 11v6" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
					</svg>
				</div>

				<h3 className="text-lg font-bold text-[#1f1f1f] text-center">Remove Device</h3>

				<p className="text-sm text-[#797979] text-center leading-relaxed">
					Are you sure you want to remove this device from your account? This action cannot be
					undone.
				</p>

				<div className="flex flex-col gap-3 w-full mt-1">
					<button
						{...elementProps("RemoveDeviceModal_Confirm_Button")}
						onClick={handleConfirm}
						disabled={confirming}
						className="w-full py-3 rounded-full bg-red-500 text-white text-sm font-semibold
							hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{confirming ? "Removing…" : "Remove Device"}
					</button>
					<button
						{...elementProps("RemoveDeviceModal_Close_Button")}
						onClick={onClose}
						disabled={confirming}
						className="w-full py-3 rounded-full border border-gray-300 text-sm font-medium
							text-[#444] hover:bg-gray-50 transition disabled:opacity-50"
					>
						Cancel
					</button>
				</div>
			</div>
		</div>
	);
};

export default RemoveDeviceModal;
