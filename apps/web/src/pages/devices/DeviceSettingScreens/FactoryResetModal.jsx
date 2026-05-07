import { useState } from "react";
import { elementProps } from "@packages/shared";

const FactoryResetModal = ({ open, onClose, onConfirm }) => {
	const [confirming, setConfirming] = useState(false);

	if (!open) return null;

	const handleConfirm = async () => {
		setConfirming(true);
		await onConfirm?.();
		setConfirming(false);
	};

	return (
		<div
          {...elementProps("FactoryResetModal_Container")} className="fixed inset-0 z-50 flex items-center justify-center px-4">
			<div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />

			<div className="relative bg-white w-full max-w-sm rounded-3xl shadow-2xl px-6 py-8 flex flex-col items-center gap-4">
				{/* Icon */}
				<div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center">
					<svg width="26" height="26" viewBox="0 0 24 24" fill="none">
						<path d="M12 9v4M12 17h.01" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
						<path
							d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
							stroke="#ef4444"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>

				<h3 className="text-lg font-bold text-[#1f1f1f] text-center">Factory Reset</h3>

				<p className="text-sm text-[#797979] text-center leading-relaxed">
					This will erase all device settings and restore it to factory defaults. The device will
					need to be reconfigured. This action cannot be undone.
				</p>

				<div className="flex flex-col gap-3 w-full mt-1">
					<button
						{...elementProps("FactoryResetModal_Confirm_Button")}
						onClick={handleConfirm}
						disabled={confirming}
						className="w-full py-3 rounded-full bg-red-500 text-white text-sm font-semibold
							hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
					>
						{confirming ? "Resetting…" : "Factory Reset"}
					</button>
					<button
						{...elementProps("FactoryResetModal_Close_Button")}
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

export default FactoryResetModal;
