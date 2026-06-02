// ─── Device Card ─────────────────────────────────────────────────────────────
const DeviceCard = ({ device, isCriticalAlert, t, isDark }) => {
	return (
		<div
			style={{
				margin: "5px 12px",
				borderRadius: 8,
				border: isCriticalAlert
					? `1px solid ${t.red}33`
					: `1px solid ${t.divider1}`,
				padding: "9px 12px",
				background: isCriticalAlert
					? isDark ? `${t.red}10` : t.redSubtleBg
					: isDark ? "#2A2A2A" : t.card2,
				display: "flex",
				alignItems: "center",
				gap: 10,
			}}
		>
			{/* Status dot */}
			<span
				style={{
					width: 7,
					height: 7,
					borderRadius: "50%",
					flexShrink: 0,
					background: isCriticalAlert ? t.red : t.green,
				}}
			/>

			{/* Name + location */}
			<div style={{ flex: 1, minWidth: 0 }}>
				<div
					style={{
						fontSize: 12,
						fontWeight: 700,
						color: t.text,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
					}}
				>
					{device.id}
				</div>
				{device.loc && (
					<div
						style={{
							fontSize: 10,
							color: t.textSecondary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
							marginTop: 2,
						}}
					>
						{device.loc}
					</div>
				)}
			</div>

			{/* Type chip */}
			{device.type && device.type !== "Device" && (
				<span
					style={{
						fontSize: 9,
						fontWeight: 600,
						padding: "2px 7px",
						borderRadius: 99,
						background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
						color: t.textSecondary,
						flexShrink: 0,
						whiteSpace: "nowrap",
					}}
				>
					{device.type}
				</span>
			)}
		</div>
	);
};

export default DeviceCard;
