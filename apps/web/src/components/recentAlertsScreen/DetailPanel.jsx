import { getAlertStyles, useTheme } from "@packages/shared";
import DeviceCard from "./DeviceCard";

// ─── helpers ──────────────────────────────────────────────────────────────
const buildInfoCells = (alert) => {
	const deviceCount = alert.devices?.length ?? (alert.device && alert.device !== "—" ? 1 : 0);
	const location    = alert.loc?.split(">")[0]?.trim() || alert.loc || "—";
	return [
		{ label: "Devices Affected", value: deviceCount },
		{ label: "Location",         value: location    },
	];
};

// ─── Detail Panel ──────────────────────────────────────────────────────────
const DetailPanel = ({ alert, t, isDark, onAcknowledge, acknowledging }) => {
	const { theme } = useTheme();

	if (!alert) {
		return (
			<div
				style={{
					flex: 1,
					background: theme.colors.card1,
					borderLeft: `1px solid ${theme.colors.divider1}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: theme.colors.textSecondary,
					fontSize: 14,
					borderRadius: 16,
				}}
			>
				Click an alert to view details
			</div>
		);
	}

	const typeStyles =
		getAlertStyles(theme, isDark)[alert.type.toUpperCase()] ??
		getAlertStyles(theme, isDark).RESOLVED;
	const isCritical = alert.type === "critical";
	const infoCells  = buildInfoCells(alert);

	return (
		<div
			style={{
				flex: 1,
				background: theme.colors.card1,
				borderLeft: `1px solid ${theme.colors.divider1}`,
				overflowY: "auto",
				display: "flex",
				flexDirection: "column",
				minWidth: 0,
				borderRadius: 16,
			}}
		>
			{/* Header */}
			<div
				style={{
					padding: "16px",
					borderBottom: `1px solid ${theme.colors.divider1}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<span
					style={{
						fontSize: 14,
						fontWeight: 600,
						color: theme.colors.text,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
					}}
				>
					{alert.subtype} — {alert.device}
				</span>
				<span
					style={{
						fontSize: 10,
						fontWeight: 700,
						textTransform: "uppercase",
						letterSpacing: "0.08em",
						padding: "4px 12px",
						borderRadius: 20,
						marginLeft: 8,
						flexShrink: 0,
						color: typeStyles.typeColor,
						background: typeStyles.typeBg,
					}}
				>
					{alert.type}
				</span>

				{/* Acknowledge button in header */}
				{alert.type !== "acknowledged" && (
					<button
						onClick={() => onAcknowledge?.(alert.id)}
						disabled={!!acknowledging}
						style={{
							marginLeft: 8,
							flexShrink: 0,
							display: "inline-flex",
							alignItems: "center",
							gap: 5,
							fontSize: 11,
							fontWeight: 700,
							padding: "5px 14px",
							borderRadius: 20,
							border: "none",
							background: acknowledging === alert.id
								? `${theme.colors.primaryBrand}99`
								: theme.colors.primaryBrand,
							color: "#fff",
							cursor: acknowledging ? "not-allowed" : "pointer",
							opacity: acknowledging && acknowledging !== alert.id ? 0.5 : 1,
							transition: "all 0.15s",
						}}
					>
						{acknowledging === alert.id ? (
							<>
								<svg width="9" height="9" viewBox="0 0 24 24" fill="none"
									stroke="#fff" strokeWidth="2.5" strokeLinecap="round"
									style={{ animation: "dpSpin 0.7s linear infinite" }}>
									<style>{`@keyframes dpSpin { to { transform: rotate(360deg); } }`}</style>
									<path d="M12 2a10 10 0 0 1 10 10" />
								</svg>
								Acknowledging…
							</>
						) : "Acknowledge"}
					</button>
				)}

				{alert.type === "acknowledged" && (
					<span
						style={{
							marginLeft: 8, flexShrink: 0,
							fontSize: 11, fontWeight: 600,
							padding: "5px 14px", borderRadius: 20,
							border: `1px solid ${theme.colors.green}44`,
							color: theme.colors.green,
						}}
					>
						✓ Acknowledged
					</span>
				)}
			</div>

			{/* Type-aware info section (replaces the old fixed grid) */}
			<div style={{ padding: "14px 16px", borderBottom: `1px solid ${theme.colors.divider1}` }}>
				<div
					style={{
						fontSize: 11,
						fontWeight: 600,
						color: theme.colors.textSecondary,
						textTransform: "uppercase",
						letterSpacing: "0.1em",
						marginBottom: 10,
					}}
				>
					Alert Info
				</div>
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
					{infoCells.map(({ label, value, accent }) => (
						<div
							key={label}
							style={{
								background: theme.colors.card2,
								border: `1px solid ${theme.colors.divider1}`,
								borderRadius: 8,
								padding: "8px 10px",
								minWidth: 0,
							}}
						>
							<div
								style={{
									fontSize: 10,
									color: theme.colors.textSecondary,
									marginBottom: 2,
								}}
							>
								{label}
							</div>
							<div
								style={{
									fontSize: 13,
									fontWeight: 600,
									color: accent ? typeStyles.typeColor : theme.colors.text,
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
								}}
								title={String(value ?? "")}
							>
								{value ?? "—"}
							</div>
						</div>
					))}
				</div>
			</div>

			{/* Why + Actions */}
			<div style={{ padding: "14px 16px", borderBottom: `1px solid ${theme.colors.divider1}` }}>
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
					<div>
						<div
							style={{
								fontSize: 11,
								fontWeight: 600,
								color: theme.colors.textSecondary,
								textTransform: "uppercase",
								letterSpacing: "0.1em",
								marginBottom: 8,
							}}
						>
							Why this happens
						</div>
						<ul
							style={{
								listStyle: "none",
								padding: 0,
								margin: 0,
								display: "flex",
								flexDirection: "column",
								gap: 6,
							}}
						>
							{alert.why.map((w, i) => (
								<li
									key={i}
									style={{
										display: "flex",
										gap: 6,
										fontSize: 11,
										color: theme.colors.textSecondary,
										lineHeight: 1.4,
									}}
								>
									<span
										style={{
											color: theme.colors.textSecondary,
											flexShrink: 0,
											marginTop: 2,
										}}
									>
										•
									</span>{" "}
									{w}
								</li>
							))}
						</ul>
					</div>
					<div>
						<div
							style={{
								fontSize: 11,
								fontWeight: 600,
								color: theme.colors.textSecondary,
								textTransform: "uppercase",
								letterSpacing: "0.1em",
								marginBottom: 8,
							}}
						>
							Recommended actions
						</div>
						<ul
							style={{
								listStyle: "none",
								padding: 0,
								margin: 0,
								display: "flex",
								flexDirection: "column",
								gap: 6,
							}}
						>
							{alert.actions.map((ac, i) => (
								<li
									key={i}
									style={{
										display: "flex",
										gap: 6,
										fontSize: 11,
										color: theme.colors.textSecondary,
										lineHeight: 1.4,
									}}
								>
									<span style={{ color: theme.colors.green, flexShrink: 0, marginTop: 2 }}>✓</span> {ac}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>

			{/* Affected Devices */}
			<div>
				<div
					style={{
						padding: "10px 16px",
						borderBottom: `1px solid ${theme.colors.divider1}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<span
						style={{
							fontSize: 11,
							fontWeight: 700,
							color: theme.colors.textSecondary,
							textTransform: "uppercase",
							letterSpacing: "0.1em",
						}}
					>
						Affected Devices — {alert.loc.split(">")[0].trim()}
					</span>
					<span
						style={{
							fontSize: 10,
							background: `${theme.colors.primaryBrand}1A`,
							border: `1px solid ${theme.colors.primaryBrand}44`,
							color: theme.colors.primaryBrand,
							padding: "2px 8px",
							borderRadius: 20,
						}}
					>
						{alert.devices.length} devices
					</span>
				</div>
				<div style={{ paddingBottom: 12 }}>
					{alert.devices.map((d) => (
						<DeviceCard key={d.id} device={d} isCriticalAlert={isCritical} t={t} isDark={isDark} />
					))}
				</div>
			</div>
		</div>
	);
};

export default DetailPanel;
