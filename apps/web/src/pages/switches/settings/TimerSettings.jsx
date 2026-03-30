/**
 * screens/TimerSettings.jsx
 * Dummy screen — Configure ON/OFF timer duration for a switch
 */

import React, { useState } from "react";

const PRESETS = ["15 min", "30 min", "1 hr", "2 hr", "4 hr", "8 hr"];

const TimerSettings = ({ switchData, colors, onBack }) => {
	const [selectedPreset, setSelectedPreset] = useState(null);
	const [customHours, setCustomHours] = useState("0");
	const [customMins, setCustomMins] = useState("30");
	const [action, setAction] = useState("OFF"); // ON | OFF

	return (
		<div className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			<Header
				title="Timer"
				subtitle="Auto turn ON / OFF after a duration"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-5 max-w-lg">
				{/* Action toggle */}
				<div className="flex rounded-xl p-1 gap-1" style={{ background: colors.card2 }}>
					{["ON", "OFF"].map((a) => (
						<button
							key={a}
							onClick={() => setAction(a)}
							className="flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all"
							style={{
								background: action === a ? colors.primaryBrand : "transparent",
								color: action === a ? "#fff" : colors.textSecondary,
								border: "none",
								cursor: "pointer",
							}}
						>
							Turn {a}
						</button>
					))}
				</div>

				{/* Preset chips */}
				<Section title="Quick Presets" colors={colors}>
					<div className="grid grid-cols-3 gap-2 mt-1">
						{PRESETS.map((p) => (
							<button
								key={p}
								onClick={() => setSelectedPreset(p)}
								className="py-2.5 rounded-xl border-[1.5px] text-xs font-semibold transition-all"
								style={{
									borderColor: selectedPreset === p ? colors.primaryBrand : colors.border,
									background: selectedPreset === p ? colors.primaryLight : colors.secondary,
									color: selectedPreset === p ? colors.primaryBrand : colors.textPrimary,
								}}
							>
								{p}
							</button>
						))}
					</div>
				</Section>

				{/* Custom time */}
				<Section title="Custom Duration" colors={colors}>
					<div
						className="flex items-center gap-3 p-4 rounded-2xl border"
						style={{ background: colors.secondary, borderColor: colors.border }}
					>
						<TimeInput
							label="Hours"
							value={customHours}
							onChange={setCustomHours}
							max={23}
							colors={colors}
						/>
						<span className="text-2xl font-bold" style={{ color: colors.textSecondary }}>
							:
						</span>
						<TimeInput
							label="Minutes"
							value={customMins}
							onChange={setCustomMins}
							max={59}
							colors={colors}
						/>
					</div>
				</Section>

				{/* Info pill */}
				<div
					className="flex items-center gap-2 px-4 py-3 rounded-xl border"
					style={{ background: colors.primaryLight, borderColor: colors.primaryBrand + "30" }}
				>
					<span>⏱</span>
					<p className="text-[12px]" style={{ color: colors.primaryBrand }}>
						Switch will turn <strong>{action}</strong> after the set duration.
					</p>
				</div>

				<SaveButton label="Set Timer" colors={colors} onPress={() => onBack()} />
			</div>
		</div>
	);
};

export default TimerSettings;

// ── local helpers ─────────────────────────────────────────────────────────────
const TimeInput = ({ label, value, onChange, max, colors }) => (
	<div className="flex-1 flex flex-col items-center gap-1">
		<input
			type="number"
			min={0}
			max={max}
			value={value}
			onChange={(e) => onChange(e.target.value)}
			className="w-full text-center text-2xl font-extrabold bg-transparent outline-none"
			style={{ color: colors.primaryBrand, fontFamily: "inherit" }}
		/>
		<p className="text-[10px] font-medium" style={{ color: colors.textSecondary }}>
			{label}
		</p>
	</div>
);

const Header = ({ title, subtitle, onBack, colors }) => (
	<div
		className="flex items-center gap-3 px-4 sm:px-6 pt-5 pb-4 border-b"
		style={{ borderColor: colors.border }}
	>
		<button
			onClick={onBack}
			className="w-9 h-9 rounded-xl border flex items-center justify-center text-lg hover:opacity-70"
			style={{ borderColor: colors.border, background: colors.card2, color: colors.textPrimary }}
		>
			←
		</button>
		<div>
			<h2 className="text-xl font-extrabold" style={{ color: colors.textPrimary }}>
				{title}
			</h2>
			{subtitle && (
				<p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
					{subtitle}
				</p>
			)}
		</div>
	</div>
);

const Section = ({ title, children, colors }) => (
	<div>
		<p
			className="text-xs font-semibold mb-2 uppercase tracking-wide"
			style={{ color: colors.textSecondary }}
		>
			{title}
		</p>
		{children}
	</div>
);

const SaveButton = ({ label, colors, onPress }) => (
	<button
		onClick={onPress}
		className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
		style={{ background: colors.primaryBrand }}
	>
		{label}
	</button>
);
