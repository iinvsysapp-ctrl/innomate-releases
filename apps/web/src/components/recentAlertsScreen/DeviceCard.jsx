import { useTheme } from "@packages/shared";

// ─── Device Card ─────────────────────────────────────────────────────────────
const DeviceCard = ({ device, isCriticalAlert, t, isDark }) => {
	const { theme } = useTheme();
	const dotColor = isCriticalAlert ? theme.colors.red : theme.colors.green;

	return (
		<div style={{
			display: "flex",
			alignItems: "center",
			gap: 10,
			padding: "9px 12px",
			borderRadius: 10,
			border: `1px solid ${isCriticalAlert
				? `${theme.colors.red}28`
				: theme.colors.divider1}`,
			background: isCriticalAlert
				? isDark ? `${theme.colors.red}08` : "#FFF8F7"
				: isDark ? "rgba(255,255,255,0.03)" : theme.colors.background,
		}}>
			{/* Status dot */}
			<span style={{
				width: 8, height: 8, borderRadius: "50%",
				background: dotColor, flexShrink: 0,
				boxShadow: `0 0 0 3px ${dotColor}22`,
			}} />

			{/* Name + location */}
			<div style={{ flex: 1, minWidth: 0 }}>
				<div style={{
					fontSize: 12, fontWeight: 700,
					color: theme.colors.textPrimary,
					overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
				}}>
					{device.id}
				</div>
				{device.loc && (
					<div style={{
						fontSize: 10, color: theme.colors.textSecondary,
						overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
						marginTop: 1,
					}}>
						{device.loc}
					</div>
				)}
			</div>

			{/* Type chip */}
			{device.type && device.type !== "Device" && (
				<span style={{
					fontSize: 9, fontWeight: 600,
					padding: "2px 8px", borderRadius: 99,
					background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
					color: theme.colors.textSecondary,
					flexShrink: 0, whiteSpace: "nowrap",
				}}>
					{device.type}
				</span>
			)}
		</div>
	);
};

export default DeviceCard;
