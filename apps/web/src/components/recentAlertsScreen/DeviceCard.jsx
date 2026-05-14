import { getStatusPill } from "@packages/shared";

// ─── Device Card ─────────────────────────────────────────────────────────────
const DeviceCard = ({ device, isCriticalAlert, t, isDark }) => {
	const statusPill = getStatusPill(device.status, t);
	const isWarning = device.status === "warning";
	const metricColor = isWarning ? t.yellow : t.green;

	return (
		<div
			style={{
				margin: "6px 12px",
				borderRadius: 8,
				border: isCriticalAlert ? `1px solid ${t.red}44` : `1px solid ${t.divider1}`,
				padding: "10px 12px",
				background: isCriticalAlert
					? isDark
						? `${t.redVeryLight}`
						: `${t.redSubtleBg}`
					: isDark
						? "#2A2A2A"
						: t.card2,
				transition: "border-color 0.15s",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 6,
				}}
			>
				<span style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{device.id}</span>
				<span
					style={{
						fontSize: 10,
						fontWeight: 600,
						padding: "2px 8px",
						borderRadius: 20,
						...statusPill,
					}}
				>
					{device.status.toUpperCase()}
				</span>
			</div>

			<div style={{ fontSize: 10, color: t.textSecondary, marginBottom: 6 }}>📍 {device.loc}</div>

			{isCriticalAlert ? (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 6 }}>
					{[
						["Type", device.type, t.text],
						["Last seen", device.lastSeen, t.primaryBrand],
					].map(([lbl, val, color]) => (
						<div
							key={lbl}
							style={{
								background: isDark ? "#1A1A1A" : t.card1,
								border: `1px solid ${t.divider1}`,
								borderRadius: 6,
								padding: "6px 8px",
							}}
						>
							<div style={{ fontSize: 9, color: t.textSecondary, marginBottom: 2 }}>{lbl}</div>
							<div style={{ fontSize: 11, fontWeight: 600, color }}>{val}</div>
						</div>
					))}
				</div>
			) : (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 6 }}>
					{[
						["Voltage", device.voltage],
						["Current", device.current],
					].map(([lbl, val]) => (
						<div
							key={lbl}
							style={{
								background: isDark ? "#1A1A1A" : t.card1,
								border: `1px solid ${t.divider1}`,
								borderRadius: 6,
								padding: "6px 8px",
							}}
						>
							<div style={{ fontSize: 9, color: t.textSecondary, marginBottom: 2 }}>{lbl}</div>
							<div style={{ fontSize: 11, fontWeight: 600, color: metricColor }}>{val}</div>
						</div>
					))}
				</div>
			)}

			{isCriticalAlert ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 6,
						background: isDark ? `${t.red}15` : t.redVeryLight,
						border: `1px dashed ${t.red}44`,
						borderRadius: 6,
						padding: "4px 8px",
						fontSize: 10,
						color: t.red,
						marginTop: 6,
					}}
				>
					📡 No heartbeat — device data unavailable
				</div>
			) : (
				<div style={{ fontSize: 10, color: t.textSecondary }}>🕐 Last seen: {device.lastSeen}</div>
			)}
		</div>
	);
};
export default DeviceCard;
