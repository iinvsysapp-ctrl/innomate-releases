/**
 * screens/EditSwitch.jsx
 * Dummy screen — Edit switch name & type
 */

import React, { useState } from "react";

const SwitchEdit = ({ switchData, colors, onBack }) => {
	const [name, setName] = useState(switchData?.switch_name || "");
	const [type, setType] = useState(switchData?.switch_type || "");

	const SWITCH_TYPES = ["Light", "Fan", "Dimmer", "Socket", "Curtain", "AC"];

	return (
		<div className="min-h-screen flex flex-col" style={{ background: colors.background }}>
			{/* Header */}
			<Header
				title="Edit Switch"
				subtitle="Rename and change switch type"
				onBack={onBack}
				colors={colors}
			/>

			<div className="flex-1 px-4 sm:px-6 py-5 flex flex-col gap-5 max-w-lg">
				{/* Switch Name */}
				<Section title="Switch Name" colors={colors}>
					<input
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Enter switch name"
						maxLength={25}
						className="w-full px-4 py-3 rounded-xl border-[1.5px] text-[14px] outline-none"
						style={{
							borderColor: colors.border,
							background: colors.secondary,
							color: colors.textPrimary,
							fontFamily: "inherit",
						}}
					/>
					<p className="text-xs mt-1 text-right" style={{ color: colors.textSecondary }}>
						{name.length}/25
					</p>
				</Section>

				{/* Switch Type */}
				<Section title="Switch Type" colors={colors}>
					<div className="grid grid-cols-3 gap-2 mt-1">
						{SWITCH_TYPES.map((t) => (
							<button
								key={t}
								onClick={() => setType(t)}
								className="py-2.5 rounded-xl border-[1.5px] text-xs font-semibold transition-all"
								style={{
									borderColor: type === t ? colors.primaryBrand : colors.border,
									background: type === t ? colors.primaryLight : colors.secondary,
									color: type === t ? colors.primaryBrand : colors.textPrimary,
								}}
							>
								{t}
							</button>
						))}
					</div>
				</Section>

				{/* Save */}
				<SaveButton label="Save Changes" colors={colors} onPress={() => onBack()} />
			</div>
		</div>
	);
};

export default SwitchEdit;

// ── shared sub-components (local) ─────────────────────────────────────────────
const Header = ({ title, subtitle, onBack, colors }) => (
	<div
		className="flex items-center gap-3 px-4 sm:px-6 pt-5 pb-4 border-b"
		style={{ borderColor: colors.border }}
	>
		<button
			onClick={onBack}
			className="w-9 h-9 rounded-xl border flex items-center justify-center text-lg flex-shrink-0 hover:opacity-70"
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
		className="w-full py-3.5 rounded-xl text-sm font-bold text-white mt-auto transition-opacity hover:opacity-90"
		style={{ background: colors.primaryBrand }}
	>
		{label}
	</button>
);
