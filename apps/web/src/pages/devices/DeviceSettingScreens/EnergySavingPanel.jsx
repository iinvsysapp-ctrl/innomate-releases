import { useState } from "react";
import { toastShow } from "@packages/shared/src/commonService/toast";

const modes = [
	{
		id: "high",
		title: "Upto 60% Saving",
		subtitle: "Less Cooling",
	},
	{
		id: "medium",
		title: "Upto 40% Saving",
		subtitle: "Moderate Cooling",
	},
	{
		id: "low",
		title: "Upto 20% Saving",
		subtitle: "Proper Cooling",
	},
];

const EnergySavingPanel = ({ connectivity, access, setLoading: setParentLoading }) => {
	const [enabled, setEnabled] = useState(false);
	const [selectedMode, setSelectedMode] = useState("high");
	const [saving, setSaving] = useState(false);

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

		try {
			setSaving(true);
			setParentLoading?.(true);

			// 👉 API / socket logic later
			await new Promise((res) => setTimeout(res, 800));

			toastShow("Energy saving mode updated");
		} catch (err) {
			console.error("EnergySaving save failed:", err);
			toastShow("Failed to save. Please try again.");
		} finally {
			setSaving(false);
			setParentLoading?.(false);
		}
	};

	const isSaveDisabled = saving || (enabled && !selectedMode);

	return (
		<div className="space-y-8">
			{/* Header + Save */}
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-semibold text-[#1f1f1f]">Energy Saving</h2>
					<p className="text-sm text-gray-500 mt-1">
						Monitor real-time energy usage to track performance and optimize efficiency.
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

			{/* Toggle Section */}
			<div className="flex items-start justify-between">
				<div className="max-w-xl">
					<h3 className="text-lg font-semibold text-[#2b2b2b]">Energy Saving Modes</h3>

					<p className="text-sm text-gray-500 mt-2">
						sZephyr helps AC save energy without compromising comfort. Select the AC operating
						profile below based on your preference. Selected mode will be applicable for all
						schedules and instant On.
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

			{/* Modes */}
			{enabled && (
				<div className="space-y-6 transition-all duration-300">
					<h3 className="text-xl font-semibold text-[#1f1f1f]">Mode Selection</h3>

					<div className="flex gap-6">
						{modes.map((mode) => {
							const isActive = selectedMode === mode.id;

							return (
								<div
									key={mode.id}
									onClick={() => setSelectedMode(mode.id)}
									className={`flex-1 cursor-pointer rounded-2xl p-6 text-center transition-all ${
										isActive
											? "bg-[#EFE4CF] border border-[#c9a35f] shadow-sm"
											: "bg-[#F8F6F2] hover:bg-[#f1ede6]"
									}`}
								>
									<p className="text-sm text-gray-600">{mode.title}</p>

									<div className="relative mx-auto my-4 w-12 h-12 flex items-center justify-center">
										<div
											className={`w-12 h-12 flex items-center justify-center rounded-full ${
												isActive ? "bg-[#c9a35f]" : "bg-gray-300"
											}`}
										>
											<svg
												xmlns="http://www.w3.org/2000/svg"
												viewBox="0 0 24 24"
												fill="white"
												className="w-5 h-5"
											>
												<path d="M13 2L3 14h7v8l10-12h-7z" />
											</svg>
										</div>

										{isActive && (
											<div className="absolute -top-1 -right-1 w-5 h-5 bg-[#c9a35f] rounded-full flex items-center justify-center border-2 border-white">
												<span className="text-white text-xs">✓</span>
											</div>
										)}
									</div>

									<p className={`text-sm font-medium ${isActive ? "text-[#1f1f1f]" : "text-gray-500"}`}>
										{mode.subtitle}
									</p>
								</div>
							);
						})}
					</div>

					<div className="flex items-start gap-2 text-sm text-gray-500">
						<span className="w-4 h-4 flex items-center justify-center rounded-full border border-[#c9a35f] text-[#c9a35f] text-[10px] font-semibold mt-0.5">
							i
						</span>
						<p>
							AC will be kept turned ON for first 30 mins followed by alternate OFF and ON for 30 mins
							and 15 mins respectively.
						</p>
					</div>
				</div>
			)}
		</div>
	);
};

export default EnergySavingPanel;
