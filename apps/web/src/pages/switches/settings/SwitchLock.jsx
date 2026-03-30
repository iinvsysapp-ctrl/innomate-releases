/**
 * screens/SwitchLock.jsx
 * Dummy screen — App switch lock & physical lock settings
 */

import React, { useState } from "react";

const SwitchLock = ({ switchData, colors, onBack }) => {
	const [appLock, setAppLock] = useState(false);
	const [physicalLock, setPhysical] = useState(false);
	const [pinEnabled, setPinEnabled] = useState(false);
	const [pin, setPin] = useState("");

	return (
		<div className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			<Header
				title="Switch Lock"
				subtitle="Control who can operate this switch"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-4 max-w-lg">
				{/* App Lock */}
				<LockRow
					icon="📱"
					title="App Lock"
					description="Prevent this switch from being toggled via the app"
					value={appLock}
					onChange={setAppLock}
					colors={colors}
				/>

				{/* Physical Lock */}
				<LockRow
					icon="🔘"
					title="Physical Lock"
					description="Disable the physical button on the device"
					value={physicalLock}
					onChange={setPhysical}
					colors={colors}
				/>

				{/* PIN Protection */}
				<LockRow
					icon="🔐"
					title="PIN Protection"
					description="Require a PIN before changing switch state"
					value={pinEnabled}
					onChange={setPinEnabled}
					colors={colors}
				/>

				{/* PIN input (visible only when PIN enabled) */}
				{pinEnabled && (
					<div
						className="rounded-2xl p-4 border flex flex-col gap-2"
						style={{ background: colors.secondary, borderColor: colors.primaryBrand + "40" }}
					>
						<p className="text-xs font-semibold" style={{ color: colors.textSecondary }}>
							Set 4-digit PIN
						</p>
						<input
							type="password"
							inputMode="numeric"
							maxLength={4}
							value={pin}
							onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
							placeholder="• • • •"
							className="w-full text-center text-2xl tracking-[0.5em] py-2 rounded-xl border outline-none"
							style={{
								borderColor: colors.border,
								background: colors.card2,
								color: colors.textPrimary,
								fontFamily: "inherit",
							}}
						/>
					</div>
				)}

				{/* Status summary */}
				<div
					className="rounded-2xl p-4 border flex items-start gap-3"
					style={{ background: colors.card2, borderColor: colors.border }}
				>
					<span className="text-xl">🔒</span>
					<div>
						<p className="text-[13px] font-semibold" style={{ color: colors.textPrimary }}>
							Lock Status
						</p>
						<p className="text-[12px] mt-0.5" style={{ color: colors.textSecondary }}>
							{!appLock && !physicalLock && !pinEnabled
								? "No locks active — switch is fully accessible."
								: [
										appLock && "App lock ON",
										physicalLock && "Physical lock ON",
										pinEnabled && "PIN required",
									]
										.filter(Boolean)
										.join(" · ")}
						</p>
					</div>
				</div>

				<SaveButton label="Save Lock Settings" colors={colors} onPress={() => onBack()} />
			</div>
		</div>
	);
};

export default SwitchLock;

// ── local helpers ─────────────────────────────────────────────────────────────
const Toggle = ({ active, onChange, brandColor }) => (
	<button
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
		<div className="flex-1 min-w-0">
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

const SaveButton = ({ label, colors, onPress }) => (
	<button
		onClick={onPress}
		className="w-full py-3.5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
		style={{ background: colors.primaryBrand }}
	>
		{label}
	</button>
);
