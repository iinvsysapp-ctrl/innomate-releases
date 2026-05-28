// components/dashboard/CostSavings.jsx
import { useState } from "react";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { elementProps, SettingsIcon } from "@packages/shared";
import CostSavingsHeader from "./CostSavings/CostSavingsHeader";
import SavingsRow from "./CostSavings/SavingsRow";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { FONT } from "../../config/fontConfig";
import CostConfigModal from "./CostSavings/CostConfigModal";
import { useSelector } from "react-redux";
import { useCostConfig } from "@packages/shared/src/dashboard/src/hooks/useCostConfig";

// ─── Coin stack icon ──────────────────────────────────────────────────────────

const CoinIcon = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<ellipse cx="16" cy="24" rx="10" ry="4" fill="rgba(201,163,95,0.18)" />
		<ellipse cx="16" cy="20" rx="10" ry="4" fill="rgba(201,163,95,0.28)" />
		<ellipse cx="16" cy="16" rx="10" ry="4" fill="rgba(201,163,95,0.4)" />
		<ellipse cx="16" cy="12" rx="10" ry="4" fill="rgba(201,163,95,0.55)" />
		<ellipse cx="16" cy="8" rx="10" ry="4" fill="rgba(201,163,95,0.75)" />
		<ellipse cx="16" cy="8" rx="10" ry="4" stroke="rgba(201,163,95,0.9)" strokeWidth="1" />
		<text x="16" y="11" textAnchor="middle" fontSize="5" fill="#92620a" fontWeight="700">
			₹
		</text>
	</svg>
);

// ─── No-config empty state ────────────────────────────────────────────────────

const NoConfigState = ({ isDark, onConfigure, theme }) => (
	<div
		className="flex flex-col items-center justify-center gap-3 py-7 px-5"
		style={{ minHeight: 330 }}
	>
		<CoinIcon />

		<div className="text-center" style={{ maxWidth: 210 }}>
			<p
				style={{
					fontSize: FONT.MEDIUM,
					fontWeight: 700,
					color: isDark ? "rgba(255,255,255,0.75)" : "#92620a",
					margin: "0 0 4px",
					letterSpacing: "-0.2px",
				}}
			>
				No Cost Configuration
			</p>
			<p
				style={{
					fontSize: FONT.SMALL,
					color: isDark ? "rgba(255,255,255,0.38)" : "rgba(146,98,10,0.62)",
					margin: 0,
					lineHeight: 1.55,
				}}
			>
				Set up energy cost slabs to start tracking your monthly savings automatically.
			</p>
		</div>

		<button
			onClick={onConfigure}
			style={{
				marginTop: 2,
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				padding: "7px 18px",
				borderRadius: 999,
				border: "1.5px solid rgba(201,163,95,0.6)",
				background: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.15)",
				color: isDark ? "rgba(255,220,130,0.9)" : "#7a500a",
				fontSize: FONT.SMALL,
				fontWeight: 600,
				cursor: "pointer",
				transition: "all 0.18s ease",
				letterSpacing: "0.01em",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.22)"
					: "rgba(201,163,95,0.28)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.9)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.12)"
					: "rgba(201,163,95,0.15)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.6)";
			}}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={15} />
			{/* <svg
				width="13"
				height="13"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
				strokeLinecap="round"
			>
				<circle cx="12" cy="12" r="3" />
				<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
			</svg> */}
			Configure Now
		</button>
	</div>
);

// ─── No-data empty state ──────────────────────────────────────────────────────

const NoDataState = ({ isDark, onViewConfig }) => (
	<div
		className="flex flex-col items-center justify-center gap-3 py-7 px-5"
		style={{ minHeight: 330 }}
	>
		<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
			<circle
				cx="16"
				cy="16"
				r="12"
				stroke={isDark ? "rgba(255,255,255,0.18)" : "rgba(146,98,10,0.25)"}
				strokeWidth="1.5"
				strokeDasharray="4 3"
			/>
			<path
				d="M12 16h8M16 12v8"
				stroke={isDark ? "rgba(255,255,255,0.22)" : "rgba(146,98,10,0.35)"}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>

		<div className="text-center" style={{ maxWidth: 210 }}>
			<p
				style={{
					fontSize: 13,
					fontWeight: 700,
					color: isDark ? "rgba(255,255,255,0.6)" : "#92620a",
					margin: "0 0 4px",
					letterSpacing: "-0.2px",
				}}
			>
				No Energy Data Yet
			</p>
			<p
				style={{
					fontSize: 11,
					color: isDark ? "rgba(255,255,255,0.35)" : "rgba(146,98,10,0.55)",
					margin: 0,
					lineHeight: 1.55,
				}}
			>
				No energy consumption recorded for any month. Data will appear here once devices start
				reporting usage.
			</p>
		</div>

		<button
			onClick={onViewConfig}
			style={{
				marginTop: 2,
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				padding: "7px 18px",
				borderRadius: 999,
				border: "1.5px solid rgba(201,163,95,0.6)",
				background: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.15)",
				color: isDark ? "rgba(255,220,130,0.9)" : "#7a500a",
				fontSize: 11,
				fontWeight: 600,
				cursor: "pointer",
				transition: "all 0.18s ease",
				letterSpacing: "0.01em",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.22)"
					: "rgba(201,163,95,0.28)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.9)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.12)"
					: "rgba(201,163,95,0.15)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.6)";
			}}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={13} />
			View Config
		</button>
	</div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CostSavings({ data, onConfigSaved }) {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const isDark = theme.mode === "dark";
	const userId = useSelector((s) => s.user_state.profileInfo?._id); // ← pull userId

	const { configOpen, openConfig, closeConfig, saveTariff, saving, saveError } = useCostConfig({
		userId,
		onSuccess: onConfigSaved,
	}); // ← hook

	const noConfig = data === null;
	const noData = data?.noData === true;
	const isLoading = data === undefined;

	return (
		<>
			<div
				className="rounded-2xl overflow-hidden mb-4"
				style={{
					border: `1px solid ${isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.38)"}`,
					background: theme.colors.primaryGradientLight,
				}}
				{...elementProps("CostSavings_Container")}
			>
				<CostSavingsHeader
					totalSaved="—"
					avgPerMonth="—"
					bestMonth="—"
					showViewMore={!noConfig && !noData && !isLoading}
					onViewMore={() => navigate(ROUTE_PATHS.COST_SAVINGS)}
				/>

				{isLoading ? null : noConfig ? (
					<NoConfigState isDark={isDark} onConfigure={openConfig} theme={theme} />
				) : noData ? (
					<NoDataState isDark={isDark} onViewConfig={openConfig} />
				) : (
					<div className="p-3.5 flex flex-col gap-2.5 h-82.5">
						{Array.isArray(data) &&
							data.map((item, i) => <SavingsRow key={i} item={item} theme={theme} />)}
					</div>
				)}
			</div>

			<CostConfigModal
				open={configOpen}
				onClose={closeConfig}
				onSave={saveTariff} // ← real API call
				saving={saving} // pass down so the modal can show a spinner
				saveError={saveError} // pass down so the modal can show an error
			/>
		</>
	);
}
