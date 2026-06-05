import { useTheme, LocationIcon } from "@packages/shared";

// ─── Same palette as dashboard RecentAlerts ───────────────────────────────────
const getTokens = (type, isDark) => {
	// Map screen type → dashboard styleKey
	const styleMap = { critical: "CRITICAL", warning: "WARNING", acknowledged: "RESOLVED" };
	const key = styleMap[type] ?? "WARNING";

	const palette = {
		CRITICAL: {
			bar:       isDark ? "#f87171"                : "#DC2626",
			typeBg:    isDark ? "rgba(239,68,68,0.22)"  : "#FEE2E2",
			typeColor: isDark ? "#fca5a5"               : "#DC2626",
			cardBg:    isDark ? "rgba(239,68,68,0.08)"  : "#FFF5F5",
			border:    isDark ? "rgba(239,68,68,0.28)"  : "#FECACA",
			dot:       isDark ? "#f87171"               : "#DC2626",
		},
		WARNING: {
			bar:       isDark ? "#facc15"               : "#D97706",
			typeBg:    isDark ? "rgba(234,179,8,0.20)"  : "#FEF3C7",
			typeColor: isDark ? "#fde047"               : "#D97706",
			cardBg:    isDark ? "rgba(234,179,8,0.07)"  : "#FFFBEB",
			border:    isDark ? "rgba(234,179,8,0.25)"  : "#FDE68A",
			dot:       isDark ? "#facc15"               : "#D97706",
		},
		RESOLVED: {
			bar:       isDark ? "#6B7280"               : "#9CA3AF",
			typeBg:    isDark ? "rgba(107,114,128,0.18)": "#F3F4F6",
			typeColor: isDark ? "#D1D5DB"               : "#6B7280",
			cardBg:    isDark ? "rgba(107,114,128,0.06)": "#F9FAFB",
			border:    isDark ? "rgba(107,114,128,0.22)": "#E5E7EB",
			dot:       isDark ? "#6B7280"               : "#9CA3AF",
		},
	};
	return palette[key];
};

// ─── Alert Card ───────────────────────────────────────────────────────────────
const AlertCard = ({ alert, selected, onSelect, onAcknowledge, acknowledging, showOpenIcon = false, t, isDark }) => {
	const { theme } = useTheme();
	const tk              = getTokens(alert.type, isDark);
	const isAcknowledged  = alert.type === "acknowledged";
	const isAcknowledging = acknowledging === alert.id;

	return (
		<div
			onClick={() => onSelect(alert.id)}
			style={{
				borderRadius: 12,
				padding: "10px 13px 10px 13px",
				cursor: "pointer",
				height: 140,
				flexShrink: 0,
				display: "flex",
				flexDirection: "column",
				background: selected
					? isDark ? "rgba(201,163,95,0.1)" : "rgba(201,163,95,0.06)"
					: tk.cardBg,
				border: `1px solid ${selected ? theme.colors.primaryBrand : tk.border}`,
				boxShadow: selected
					? `0 0 0 2px ${theme.colors.primaryBrand}33, 0 2px 10px rgba(0,0,0,0.06)`
					: "0 1px 3px rgba(0,0,0,0.05)",
				overflow: "hidden",
				transition: "all 0.15s ease",
			}}
		>
			{/* Row 1 — type pill + subtype + date + open icon (top-right) */}
			<div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
				<span style={{
					fontSize: 9, fontWeight: 800, letterSpacing: "0.07em",
					textTransform: "uppercase", padding: "2px 7px", borderRadius: 6,
					background: tk.typeBg, color: tk.typeColor, flexShrink: 0,
				}}>
					{alert.type}
				</span>
				<span style={{
					fontSize: 10, fontWeight: 600, padding: "2px 7px", borderRadius: 5,
					background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
					color: t.textSecondary,
					whiteSpace: "nowrap",
				}}>
					{alert.subtype}
				</span>
				<span style={{ fontSize: 9, color: t.textSecondary, whiteSpace: "nowrap", marginLeft: "auto" }}>
					{alert.time}
				</span>
				{/* Open icon — top-right, tablet/mobile only */}
				{showOpenIcon && (
					<button
						onClick={(e) => { e.stopPropagation(); onSelect(alert.id); }}
						title="View details"
						style={{
							width: 24, height: 24, borderRadius: 7, flexShrink: 0,
							border: `1px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"}`,
							background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
							display: "flex", alignItems: "center", justifyContent: "center",
							cursor: "pointer",
						}}
					>
						<svg width="11" height="11" viewBox="0 0 24 24" fill="none"
							stroke={t.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
							<polyline points="15 3 21 3 21 9"/>
							<line x1="10" y1="14" x2="21" y2="3"/>
						</svg>
					</button>
				)}
			</div>

			{/* Row 2 — message (2 lines) */}
			<p style={{
				margin: "0 0 5px",
				fontSize: 11.5, fontWeight: 500, color: t.text, lineHeight: 1.4,
				overflow: "hidden", display: "-webkit-box",
				WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
				flex: 1,
			}}>
				{alert.msg || "No description"}
			</p>

			{/* Row 3 — location + voltage + acknowledge */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginTop: "auto" }}>
				{/* Location + voltage */}
				<div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0, flex: 1 }}>
					{/* Location */}
					{alert.loc && (
						<div style={{ display: "flex", alignItems: "center", gap: 3, minWidth: 0 }}>
							<LocationIcon color={tk.dot} size={9} />
							<span style={{
								fontSize: 10, fontWeight: 600, color: t.textSecondary,
								overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
							}}>
								{alert.loc}
							</span>
						</div>
					)}

					{/* Voltage chip */}
					{alert.info?.voltage != null && (
						<span style={{
							fontSize: 9, fontWeight: 700, flexShrink: 0,
							padding: "2px 7px", borderRadius: 99,
							background: tk.typeBg, color: tk.typeColor,
							fontVariantNumeric: "tabular-nums",
						}}>
							⚡ {alert.info.voltage}
						</span>
					)}
				</div>

					{/* Right side: acknowledge + open icon */}
				<div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
					{isAcknowledged ? (
						<span style={{
							fontSize: 9, fontWeight: 600,
							padding: "3px 9px", borderRadius: 99,
							color: isDark ? "#9CA3AF" : "#6B7280",
							background: isDark ? "rgba(75,85,99,0.18)" : "#F3F4F6",
							border: `1px solid ${isDark ? "rgba(75,85,99,0.3)" : "#D1D5DB"}`,
						}}>
							✓ Acknowledged
						</span>
					) : (
						<button
							onClick={(e) => { e.stopPropagation(); onAcknowledge?.(alert.id); }}
							disabled={!!acknowledging}
							style={{
								fontSize: 10, fontWeight: 700,
								padding: "4px 11px", borderRadius: 99, border: "none",
								background: isAcknowledging
									? `${theme.colors.primaryBrand}99`
									: theme.colors.primaryBrand,
								color: "#fff",
								cursor: acknowledging ? "not-allowed" : "pointer",
								opacity: acknowledging && !isAcknowledging ? 0.45 : 1,
								transition: "all 0.15s",
								display: "inline-flex", alignItems: "center", gap: 4,
							}}
						>
							{isAcknowledging ? (
								<>
									<svg width="8" height="8" viewBox="0 0 24 24" fill="none"
										stroke="#fff" strokeWidth="2.5" strokeLinecap="round"
										style={{ animation: "acSpin 0.7s linear infinite" }}>
										<style>{`@keyframes acSpin{to{transform:rotate(360deg)}}`}</style>
										<path d="M12 2a10 10 0 0 1 10 10" />
									</svg>
									Acknowledging…
								</>
							) : "Acknowledge"}
						</button>
					)}

					</div>
			</div>
		</div>
	);
};

export default AlertCard;
