import { useState } from "react";
import Button from "../../../utils/Button";
import { SpinnerIcon as SpinnerSvg } from "@packages/shared/src/commonAssets";

const TemperaturePanel = () => {
	const [enabled, setEnabled] = useState(false);
	const [autoOn, setAutoOn] = useState("");
	const [autoOff, setAutoOff] = useState("");

	return (
		<div className="space-y-6">
			{/* Heading */}
			<div>
				<h2 className="text-2xl font-semibold text-[#1f1f1f]">Temperature based ON/OFF</h2>
				<p className="text-sm text-gray-500 mt-1">
					Control device operation by defining temperature limits for automatic on/off.
				</p>
			</div>

			<Button
				onClick={handleSave}
				disabled={saving || !hasNodes}
				Icon={saving ? () => <SpinnerSvg /> : null}
				title={saving ? "Saving…" : "Save Changes"}
			/>

			{/* Toggle Card */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Auto Power ON/OFF Enable</h3>

					<p className="text-sm text-gray-500 mt-2">
						Configuring the sZephyr Auto ON/OFF. Temperature limit will update the device with the
						specified value.
					</p>
				</div>

				{/* Toggle */}
				<button
					onClick={() => setEnabled(!enabled)}
					className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
						enabled ? "bg-[#c9a35f]" : "bg-gray-300"
					}`}
				>
					<div
						className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
							enabled ? "translate-x-6" : "translate-x-0"
						}`}
					/>
				</button>
			</div>

			{/* ✅ Auto ON/OFF Section (only when enabled) */}
			{enabled && (
				<div className="bg-[#f6f6f6] rounded-3xl p-6 space-y-6 transition-all duration-300">
					{/* Auto ON */}
					<div>
						<h3 className="text-lg font-semibold text-[#2b2b2b] mb-3">Auto ON</h3>

						<input
							type="number"
							value={autoOn}
							onChange={(e) => setAutoOn(e.target.value)}
							className="w-full rounded-xl bg-[#eaeaea] px-4 py-3 text-sm outline-none"
						/>

						<p className="text-sm text-gray-500 mt-2">
							Note: The auto ON temperature value should be between{" "}
							<span className="text-[#c9a35f] font-medium">23</span> and{" "}
							<span className="text-[#c9a35f] font-medium">35</span>.
						</p>
					</div>

					{/* Auto OFF */}
					<div>
						<h3 className="text-lg font-semibold text-[#2b2b2b] mb-3">Auto OFF</h3>

						<input
							type="number"
							value={autoOff}
							onChange={(e) => setAutoOff(e.target.value)}
							className="w-full rounded-xl bg-[#eaeaea] px-4 py-3 text-sm outline-none"
						/>

						<p className="text-sm text-gray-500 mt-2">
							Note: The auto-OFF temperature value should be between{" "}
							<span className="text-[#c9a35f] font-medium">16</span> and{" "}
							<span className="text-[#c9a35f] font-medium">27</span>.
						</p>
					</div>
				</div>
			)}
		</div>
	);
};

export default TemperaturePanel;
