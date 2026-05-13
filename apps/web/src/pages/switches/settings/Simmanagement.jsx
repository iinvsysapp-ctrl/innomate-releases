/**
 * screens/SimManagement.jsx
 * Dummy screen — SIM card / cellular connectivity management
 */

import React, { useState } from "react";
import { elementProps } from "@packages/shared";

const SIM_STATUS = {
	operator: "Airtel IoT",
	iccid: "8991101200003204510",
	signal: 4, // out of 5
	dataUsed: "12.4 MB",
	dataLimit: "100 MB",
	status: "Active",
};

const SimManagement = ({ switchData, colors, onBack }) => {
	const [apn, setApn] = useState("airtelgprs.com");
	const [roaming, setRoaming] = useState(false);
	const [autoConnect, setAuto] = useState(true);

	const usedPct = (12.4 / 100) * 100;

	return (
		<div {...elementProps("SimManagement_Container")} className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			<Header
				title="SIM Management"
				subtitle="Cellular & connectivity settings"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-lg">
				{/* SIM Status Card */}
				<div
					className="rounded-2xl p-5 border flex flex-col gap-3"
					style={{ background: colors.secondary, borderColor: colors.border }}
				>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2">
							<span className="text-2xl">📡</span>
							<div>
								<p className="text-[14px] font-bold" style={{ color: colors.textPrimary }}>
									{SIM_STATUS.operator}
								</p>
								<p className="text-[11px]" style={{ color: colors.textSecondary }}>
									ICCID: {SIM_STATUS.iccid}
								</p>
							</div>
						</div>
						<span
							className="text-[11px] font-bold px-2.5 py-1 rounded-full"
							style={{ background: "#DCFCE7", color: "#16A34A" }}
						>
							{SIM_STATUS.status}
						</span>
					</div>

					{/* Signal bars */}
					<div className="flex items-center gap-2">
						<p className="text-xs" style={{ color: colors.textSecondary }}>
							Signal:
						</p>
						<div className="flex items-end gap-0.5 h-4">
							{[1, 2, 3, 4, 5].map((b) => (
								<div
									key={b}
									className="w-2 rounded-sm"
									style={{
										height: `${b * 20}%`,
										background: b <= SIM_STATUS.signal ? colors.primaryBrand : colors.card3,
										minHeight: 4,
									}}
								/>
							))}
						</div>
						<p className="text-xs font-semibold" style={{ color: colors.primaryBrand }}>
							{SIM_STATUS.signal}/5
						</p>
					</div>

					{/* Data usage */}
					<div>
						<div className="flex justify-between mb-1">
							<p className="text-xs" style={{ color: colors.textSecondary }}>
								Data Used
							</p>
							<p className="text-xs font-bold" style={{ color: colors.textPrimary }}>
								{SIM_STATUS.dataUsed} / {SIM_STATUS.dataLimit}
							</p>
						</div>
						<div className="h-2 rounded-full" style={{ background: colors.card3 }}>
							<div
								className="h-full rounded-full"
								style={{ width: `${usedPct}%`, background: colors.primaryBrand }}
							/>
						</div>
					</div>
				</div>

				{/* APN */}
				<Section title="APN Settings" colors={colors}>
					<input
						{...elementProps("SimManagement_ApnInput")}
						value={apn}
						onChange={(e) => setApn(e.target.value)}
						placeholder="Access Point Name"
						className="w-full px-4 py-3 rounded-xl border-[1.5px] text-[14px] outline-none"
						style={{
							borderColor: colors.border,
							background: colors.secondary,
							color: colors.textPrimary,
							fontFamily: "monospace",
						}}
					/>
				</Section>

				{/* Toggles */}
				<LockRow
					icon="🌍"
					title="Roaming"
					description="Allow data usage while roaming"
					value={roaming}
					onChange={setRoaming}
					colors={colors}
				/>
				<LockRow
					icon="🔄"
					title="Auto Reconnect"
					description="Reconnect automatically on signal loss"
					value={autoConnect}
					onChange={setAuto}
					colors={colors}
				/>

				<SaveButton label="Save SIM Settings" colors={colors} onPress={() => onBack()} />
			</div>
		</div>
	);
};

export default SimManagement;

// ── local helpers ─────────────────────────────────────────────────────────────
const Toggle = ({ active, onChange, brandColor }) => (
	<button
		{...elementProps("Simmanagement_Button_Button")}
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
			{...elementProps("Simmanagement_Back_Button")}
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
		{...elementProps("Simmanagement_Press_Button")}
		onClick={onPress}
		className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
		style={{ background: colors.primaryBrand }}
	>
		{label}
	</button>
);
