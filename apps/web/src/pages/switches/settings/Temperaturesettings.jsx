/**
 * screens/TemperatureSettings.jsx
 * Dummy screen — Temperature threshold & auto-control settings
 */

import React, { useState } from "react";
import { elementProps } from "@packages/shared";

const TemperatureSettings = ({ switchData, colors, onBack }) => {
	const [unit, setUnit] = useState("C"); // C | F
	const [minTemp, setMin] = useState(18);
	const [maxTemp, setMax] = useState(28);
	const [autoOff, setAutoOff] = useState(true);
	const [alertEnabled, setAlert] = useState(false);
	const [currentTemp] = useState(24); // simulated live reading

	const toDisplay = (c) => (unit === "C" ? c : Math.round((c * 9) / 5 + 32));
	const fromF = (f) => Math.round(((f - 32) * 5) / 9);

	const pct = ((currentTemp - 0) / 50) * 100;

	return (
		<div
          {...elementProps("Temperaturesettings_Container")} className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			<Header
				title="Temperature Settings"
				subtitle="Set thresholds and auto control rules"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-5 max-w-lg">
				{/* Unit toggle */}
				<div className="flex rounded-xl p-1 gap-1" style={{ background: colors.card2 }}>
					{["C", "F"].map((u) => (
						<button
							{...elementProps("Temperaturesettings_Button1")}
							key={u}
							onClick={() => setUnit(u)}
							className="flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all"
							style={{
								background: unit === u ? colors.primaryBrand : "transparent",
								color: unit === u ? "#fff" : colors.textSecondary,
								border: "none",
								cursor: "pointer",
							}}
						>
							°{u}
						</button>
					))}
				</div>

				{/* Live reading */}
				<div
					className="rounded-2xl p-5 border flex items-center justify-between"
					style={{ background: colors.secondary, borderColor: colors.border }}
				>
					<div>
						<p className="text-xs font-medium" style={{ color: colors.textSecondary }}>
							Current Temperature
						</p>
						<p className="text-4xl font-black mt-1" style={{ color: colors.primaryBrand }}>
							{toDisplay(currentTemp)}°{unit}
						</p>
					</div>
					<span className="text-5xl">🌡️</span>
				</div>

				{/* Thermometer bar */}
				<div>
					<div className="h-3 rounded-full overflow-hidden" style={{ background: colors.card3 }}>
						<div
							className="h-full rounded-full transition-all"
							style={{
								width: `${pct}%`,
								background: `linear-gradient(90deg, #60A5FA, ${colors.primaryBrand}, #F87171)`,
							}}
						/>
					</div>
					<div className="flex justify-between mt-1">
						<p className="text-[10px]" style={{ color: colors.textSecondary }}>
							0°{unit}
						</p>
						<p className="text-[10px]" style={{ color: colors.textSecondary }}>
							50°{unit}
						</p>
					</div>
				</div>

				{/* Min / Max thresholds */}
				<Section title="Temperature Range" colors={colors}>
					<div className="grid grid-cols-2 gap-3">
						<ThresholdInput
							label={`Min (°${unit})`}
							value={toDisplay(minTemp)}
							onChange={(v) => setMin(unit === "C" ? v : fromF(v))}
							colors={colors}
						/>
						<ThresholdInput
							label={`Max (°${unit})`}
							value={toDisplay(maxTemp)}
							onChange={(v) => setMax(unit === "C" ? v : fromF(v))}
							colors={colors}
						/>
					</div>
				</Section>

				{/* Auto off */}
				<LockRow
					icon="⚡"
					title="Auto OFF on Overheat"
					description={`Turn switch OFF if temp exceeds ${toDisplay(maxTemp)}°${unit}`}
					value={autoOff}
					onChange={setAutoOff}
					colors={colors}
				/>

				{/* Alert */}
				<LockRow
					icon="🔔"
					title="Temperature Alert"
					description="Send notification when threshold is crossed"
					value={alertEnabled}
					onChange={setAlert}
					colors={colors}
				/>

				<SaveButton label="Save Temperature Settings" colors={colors} onPress={() => onBack()} />
			</div>
		</div>
	);
};

export default TemperatureSettings;

// ── local helpers ─────────────────────────────────────────────────────────────
const ThresholdInput = ({ label, value, onChange, colors }) => (
	<div className="flex flex-col gap-1.5">
		<p className="text-xs font-semibold" style={{ color: colors.textSecondary }}>
			{label}
		</p>
		<input
			{...elementProps("Temperaturesettings_Input")}
			type="number"
			value={value}
			onChange={(e) => onChange(Number(e.target.value))}
			className="w-full px-3 py-2.5 rounded-xl border-[1.5px] text-center text-lg font-bold outline-none"
			style={{
				borderColor: colors.border,
				background: colors.secondary,
				color: colors.primaryBrand,
				fontFamily: "inherit",
			}}
		/>
	</div>
);

const Toggle = ({ active, onChange, brandColor }) => (
	<button
		{...elementProps("Temperaturesettings_Button_Button")}
		type="button"
		onClick={() => onChange(!active)}
		className="relative flex-shrink-0 w-14 h-[30px] rounded-full transition-colors duration-200"
		style={{ background: active ? brandColor : "#DADADA" }}
	>
		<span
			className="absolute bg-white rounded-full shadow-md transition-all duration-200"
			style={{ width: 24, height: 24, top: 3, left: active ? "calc(100% - 27px)" : 3 }}
		/>
	</button>
);

const LockRow = ({ icon, title, description, value, onChange, colors }) => (
	<div
		className="flex items-center gap-4 px-4 py-4 rounded-2xl border"
		style={{ background: colors.secondary, borderColor: colors.border }}
	>
		<span className="text-2xl flex-shrink-0">{icon}</span>
		<div className="flex-1">
			<p className="text-[14px] font-semibold" style={{ color: colors.textPrimary }}>
				{title}
			</p>
			<p className="text-[11px] mt-0.5" style={{ color: colors.textSecondary }}>
				{description}
			</p>
		</div>
		<Toggle active={value} onChange={onChange} brandColor={colors.primaryBrand} />
	</div>
);

const Header = ({ title, subtitle, onBack, colors }) => (
	<div
		className="flex items-center gap-3 px-4 sm:px-6 pt-5 pb-4 border-b"
		style={{ borderColor: colors.border }}
	>
		<button
			{...elementProps("Temperaturesettings_Back_Button")}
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
		{...elementProps("Temperaturesettings_Press_Button")}
		onClick={onPress}
		className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
		style={{ background: colors.primaryBrand }}
	>
		{label}
	</button>
);
