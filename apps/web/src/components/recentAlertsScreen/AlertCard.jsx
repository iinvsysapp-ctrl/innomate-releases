import { getAlertStyles, useTheme } from "@packages/shared";

// ─── Alert Card ──────────────────────────────────────────────────────────────
const AlertCard = ({ alert, selected, onSelect, onAcknowledge, acknowledging, t, isDark }) => {
	const { theme } = useTheme();
	const styles =
		getAlertStyles(theme, isDark)[alert.type.toUpperCase()] ??
		getAlertStyles(theme, isDark).RESOLVED;

	const isAcknowledged  = alert.type === "acknowledged";
	const isAcknowledging = acknowledging === alert.id;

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
				transition: "box-shadow 0.15s ease",
			}}
		>
			{/* Top row: type badge + subtype + timestamp */}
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

			{/* Message */}
			<div style={{ fontSize: 13, fontWeight: 500, color: t.text, lineHeight: 1.4, marginBottom: 6 }}>
				{alert.msg}
			</div>

			{/* Location */}
			<div style={{ fontSize: 11, color: t.textSecondary, marginBottom: 10 }}>{alert.loc}</div>

			{/* Bottom row: device dot + acknowledge action */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				{/* Device name with status dot */}
				<div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, color: t.textSecondary }}>
					<span
						style={{
							width: 6, height: 6, borderRadius: "50%",
							display: "inline-block", background: styles.dot,
						}}
					/>
					{alert.device}
				</div>

				{/* Acknowledge area */}
				{isAcknowledged ? (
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
						onClick={(e) => {
							e.stopPropagation(); // don't also trigger onSelect
							onAcknowledge?.(alert.id);
						}}
						disabled={!!acknowledging}
						style={{
							fontSize: 11,
							border: `1px solid ${t.primaryBrand}66`,
							color: "#fff",
							padding: "4px 14px",
							borderRadius: 20,
							background: isAcknowledging ? `${t.primaryBrand}99` : t.primaryBrand,
							cursor: acknowledging ? "not-allowed" : "pointer",
							opacity: acknowledging && !isAcknowledging ? 0.5 : 1,
							transition: "all 0.15s",
							display: "flex",
							alignItems: "center",
							gap: 5,
						}}
					>
						{isAcknowledging ? (
							<>
								<svg
									width="9" height="9" viewBox="0 0 24 24" fill="none"
									stroke="#fff" strokeWidth="2.5" strokeLinecap="round"
									style={{ animation: "acSpin 0.7s linear infinite" }}
								>
									<style>{`@keyframes acSpin { to { transform: rotate(360deg); } }`}</style>
									<path d="M12 2a10 10 0 0 1 10 10" />
								</svg>
								Acknowledging…
							</>
						) : (
							"Acknowledge"
						)}
					</button>
				)}
			</div>
		</div>
	);
};

export default AlertCard;
