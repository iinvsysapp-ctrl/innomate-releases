import { getAlertStyles, useTheme } from "@packages/shared";

// ─── Alert Card ──────────────────────────────────────────────────────────────
const AlertCard = ({ alert, selected, onSelect, t, isDark }) => {
	const { theme } = useTheme();
	const styles =
		getAlertStyles(theme, isDark)[alert.type.toUpperCase()] ??
		getAlertStyles(theme, isDark).RESOLVED;
	console.warn("isdark", isDark, styles);
	return (
		<div
			onClick={() => onSelect(alert.id)}
			style={{
				borderRadius: 10,
				padding: "14px 16px",
				cursor: "pointer",
				backgroundColor: styles.cardBg,
				border: `1px solid ${styles.border}`,
				borderLeft: `3px solid ${styles.border}`,
				...(selected ? styles.ring : {}),
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
				<span
					style={{
						fontSize: 10,
						fontWeight: 700,
						textTransform: "uppercase",
						letterSpacing: "0.08em",
						padding: "2px 8px",
						borderRadius: 16,
						backgroundColor: styles.typeBg,
						color: styles.typeColor,
					}}
				>
					{alert.type}
				</span>
				<span
					style={{
						fontSize: 11,
						padding: "2px 8px",
						borderRadius: 4,
						background: styles.titleBadgeBg,
						fontWeight: 600,
						color: t.textSecondary,
					}}
				>
					{alert.subtype}
				</span>
				<div style={{ marginLeft: "auto", textAlign: "right" }}>
					<div style={{ fontSize: 10, color: t.textSecondary }}>{alert.time}</div>
					<div style={{ fontSize: 9, color: t.textSecondary }}>({alert.ago})</div>
				</div>
			</div>

			<div
				style={{ fontSize: 13, fontWeight: 500, color: t.text, lineHeight: 1.4, marginBottom: 6 }}
			>
				{alert.msg}
			</div>
			<div style={{ fontSize: 11, color: t.textSecondary, marginBottom: 10 }}>{alert.loc}</div>

			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 6,
						fontSize: 12,
						fontWeight: 600,
						color: t.textSecondary,
					}}
				>
					<span
						style={{
							width: 6,
							height: 6,
							borderRadius: "50%",
							display: "inline-block",
							background: styles.dot,
						}}
					/>
					{alert.device}
				</div>
				{alert.type === "acknowledged" ? (
					<span
						style={{
							fontSize: 11,
							border: `1px solid ${t.green}44`,
							color: t.green,
							padding: "4px 14px",
							borderRadius: 20,
						}}
					>
						✓ Acknowledged
					</span>
				) : (
					<button
						style={{
							fontSize: 11,
							border: `1px solid ${t.primaryBrand}66`,
							color: "white",
							padding: "4px 14px",
							borderRadius: 20,
							background: t.primaryBrand,
							cursor: "pointer",
							transition: "all 0.15s",
						}}
					>
						Acknowledge
					</button>
				)}
			</div>
		</div>
	);
};
export default AlertCard;
