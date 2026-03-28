import { useState } from "react";

const HighVoltagePanel = () => {
	const [enabled, setEnabled] = useState(false);
	const [voltage, setVoltage] = useState("");

	return (
		<div className="space-y-6">
			<div>
				<h2 className="text-2xl font-semibold text-[#1f1f1f]">High Voltage Cutoff</h2>
				<p className="text-sm text-gray-500 mt-1">
					Set a voltage threshold to automatically disconnect power and prevent damage from high
					voltage.
				</p>
			</div>

			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">
						Enable auto cut off during High voltage
					</h3>

					<p className="text-sm text-gray-500 mt-2">
						When the voltage increases above the chosen threshold, the device will automatically cut
						off the supply and turn it back ON only when the voltage is within the desired operating
						range.
					</p>

					<p className="text-sm text-gray-500 mt-3">
						<span className="font-medium">Note:</span> Please consult an appropriate technician
						before modifying this value.
					</p>
				</div>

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

			{enabled && (
				<div className="bg-[#f6f6f6] rounded-3xl p-6 transition-all duration-300">
					<h3 className="text-lg font-semibold text-[#2b2b2b] mb-4">High Voltage Threshold</h3>

					<input
						type="number"
						placeholder="Enter Voltage Value"
						value={voltage}
						onChange={(e) => setVoltage(e.target.value)}
						className="w-full rounded-xl bg-[#eaeaea] px-4 py-3 text-sm outline-none"
					/>

					<p className="text-sm text-gray-500 mt-3">
						Note : Input value must be between{" "}
						<span className="text-[#c9a35f] font-medium">231</span> and{" "}
						<span className="text-[#c9a35f] font-medium">275</span>.
					</p>
				</div>
			)}
		</div>
	);
};

export default HighVoltagePanel;
