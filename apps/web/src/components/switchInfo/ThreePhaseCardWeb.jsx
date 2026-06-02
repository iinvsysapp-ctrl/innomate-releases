import ElectricSvg from "./ElectricSvg";
import ReactivePowerSvg from "./ReactivePowerSvg";
import PowerFactorSvg from "./PowerFactorSvg";
import * as React from "react";

// ── Phase definitions ─────────────────────────────────────────────────────────
const PHASES = [
	{ id: "1", label: "R", color: "#E53935" },
	{ id: "2", label: "Y", color: "#FBC02D" },
	{ id: "3", label: "B", color: "#1E88E5" },
];

// ─────────────────────────────────────────────────────────────────────────────
//  ThreePhaseCard — web (static, no tabs — mirrors app exactly)
//
//  Props:
//    periodicVal  — periodic_data slice (same shape as app)
//    theme        — web theme { colors: { ... } }
//    serial_no
// ─────────────────────────────────────────────────────────────────────────────
const ThreePhaseCard = ({ periodicVal, theme, serial_no }) => {
	const colors = theme?.colors ?? {};
	const cardBg = colors.card1 ?? "#FFFFFF";
	const textPri = colors.textPrimary ?? "#111827";
	const textMuted = colors.textSecondary ?? "#6B7280";
	const divider = colors.divider1 ?? "#E5E7EB";

	// ── Values — mirrors app: || "-" so null/undefined fall back to "-" ───────
	const activePower = periodicVal?.Active_power || "-";
	const reactivePower = periodicVal?.Reactive_power || "-";
	const powerFactor = periodicVal?.Power_factor || "-";

	// Display strings — mirrors app exactly
	const activePowerDisplay = activePower !== "-" ? `${activePower}W` : "-";
	const reactivePowerDisplay = reactivePower !== "-" ? `${reactivePower}VAR` : "-";
	const powerFactorDisplay = powerFactor; // no unit in app

	// ── 3 summary cards — same order as app ──────────────────────────────────
	const SUMMARY_CARDS = [
		{ Icon: ElectricSvg, label: "Active Power", value: activePowerDisplay },
		{ Icon: ReactivePowerSvg, label: "Reactive Power", value: reactivePowerDisplay },
		{ Icon: PowerFactorSvg, label: "Power Factor", value: powerFactorDisplay },
	];

	// Frequency — single shared value, shown on middle (Y) row only
	const freqVal = periodicVal?.frequency != null ? `${periodicVal.frequency}Hz` : "-";

	return (
		<div className="flex flex-col gap-4 w-full">
			{/* ── "Power Summary" title — mirrors app's summaryTitle ────────── */}
			<p className="font-bold text-sm md:text-base m-0" style={{ color: textPri }}>
				Power Summary
			</p>

			{/* ── 3 Summary Cards — mirrors app's powerSummaryContainer ────── */}
			<div className="grid grid-cols-3 gap-3">
				{SUMMARY_CARDS.map(({ Icon, label, value }) => (
					<div
						key={label}
						className="flex flex-col items-center justify-center gap-2 rounded-[20px] py-5 px-2"
						style={{
							background: cardBg,
							boxShadow: "0 2px 8px 0 rgba(0,0,0,0.06)",
						}}
					>
						{/* Icon — mirrors app's iconContainer */}
						<Icon color={textMuted} size={24} />

						{/* Label — mirrors app's summaryLabel */}
						<span
							className="text-[11px] font-medium text-center leading-tight"
							style={{ color: textMuted }}
						>
							{label}
						</span>

						{/* Value — mirrors app's summaryValue
						    "-" when no data, value+unit when present */}
						<span className="text-sm md:text-base font-bold text-center" style={{ color: textPri }}>
							{value}
						</span>
					</div>
				))}
			</div>

			{/* ── Phase Table — mirrors app's cpvcenterview ─────────────────── */}
			<div
				className="w-full rounded-[20px] overflow-hidden"
				style={{
					background: cardBg,
					boxShadow: "0 2px 12px 0 rgba(0,0,0,0.07)",
				}}
			>
				{/* Header row */}
				<div
					className="grid grid-cols-4 py-3.5 px-5"
					style={{ borderBottom: `1px solid ${divider}` }}
				>
					{["Phase", "Voltage", "Current", "Frequency"].map((h, i) => (
						<span
							key={h}
							className="text-sm font-medium"
							style={{
								color: textMuted,
								textAlign: i === 0 ? "left" : "center",
							}}
						>
							{h}
						</span>
					))}
				</div>

				{/* Phase rows R / Y / B */}
				{PHASES.map((phase, idx) => {
					const data = periodicVal?.[phase.id];
					const isLast = idx === PHASES.length - 1;

					return (
						<div
							key={phase.id}
							className="grid grid-cols-4 items-center py-4 px-5"
							style={{
								borderBottom: !isLast ? `1px solid ${divider}` : "none",
							}}
						>
							{/* Phase badge */}
							<div className="flex items-center">
								<div
									className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
									style={{ background: phase.color }}
								>
									<span className="font-bold text-white" style={{ fontSize: 12 }}>
										{phase.label}
									</span>
								</div>
							</div>

							{/* Voltage */}
							<span
								className="text-center font-bold text-sm md:text-[15px]"
								style={{ color: textPri }}
							>
								{data?.voltage != null ? `${data.voltage}V` : "-"}
							</span>

							{/* Current */}
							<span
								className="text-center font-semibold text-sm md:text-[15px]"
								style={{ color: textPri }}
							>
								{data?.current != null ? `${data.current}A` : "-"}
							</span>

							{/* Frequency — single shared value, middle row only
							    mirrors app's absolute-positioned overlay */}
							<span
								className="text-center font-semibold text-sm md:text-[15px]"
								style={{ color: textMuted }}
							>
								{idx === 1 ? freqVal : ""}
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default ThreePhaseCard;
