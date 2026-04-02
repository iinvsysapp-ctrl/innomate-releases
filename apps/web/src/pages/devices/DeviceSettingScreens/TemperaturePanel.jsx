import { useState } from "react";
import { toastShow } from "@packages/shared/src/commonService/toast";

const TemperaturePanel = ({ connectivity, access, setLoading: setParentLoading }) => {
	const [enabled, setEnabled] = useState(false);
	const [autoOn, setAutoOn] = useState("");
	const [autoOff, setAutoOff] = useState("");
	const [saving, setSaving] = useState(false);

	// ── Validation ────────────────────────────────────────────────────────────
	const validate = () => {
		if (!enabled) return true;

		const onVal = Number(autoOn);
		const offVal = Number(autoOff);

		if (!autoOn || onVal < 23 || onVal > 35) {
			toastShow("Auto ON must be between 23 and 35");
			return false;
		}

		if (!autoOff || offVal < 16 || offVal > 27) {
			toastShow("Auto OFF must be between 16 and 27");
			return false;
		}

		return true;
	};

	// ── Save Handler ─────────────────────────────────────────────────────────
	const handleSave = async () => {
		if (!connectivity) {
			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
			return;
		}

		if (access != null && access !== "1") {
			toastShow("You don't have permission to modify these settings.");
			return;
		}

		if (!validate()) return;

		try {
			setSaving(true);
			setParentLoading?.(true);

			// 👉 API / socket logic later
			await new Promise((res) => setTimeout(res, 800));

			toastShow("Temperature settings saved");
		} catch (err) {
			console.error("Temperature save failed:", err);
			toastShow("Failed to save. Please try again.");
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	const isSaveDisabled =
		saving ||
		(enabled &&
			(!autoOn || !autoOff || autoOn < 23 || autoOn > 35 || autoOff < 16 || autoOff > 27));

	return (
		<div className="space-y-6">
			{/* Header + Save */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Temperature based ON/OFF</h2>
					<p className="text-sm text-gray-500 mt-1">
						Control device operation by defining temperature limits for automatic on/off.
					</p>
				</div>

				<button
					onClick={handleSave}
					disabled={isSaveDisabled}
					className={`px-6 py-2 rounded-full shadow-md transition ${
						isSaveDisabled
							? "bg-gray-300 text-gray-500 cursor-not-allowed"
							: "bg-[#c9a35f] text-white hover:opacity-90"
					}`}
				>
					{saving ? "Saving…" : "Save"}
				</button>
			</div>

			{/* Toggle Card */}
			<div className="bg-[#f6f6f6] rounded-3xl p-6 flex items-start justify-between">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Auto Power ON/OFF Enable</h3>

					<p className="text-sm text-gray-500 mt-2">
						Configuring the Auto ON/OFF. Temperature limit will update the device with the specified
						value.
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

			{/* Auto ON/OFF Section */}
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
