import React from "react";
import StatusBadge from "./StatusBadge";
import { useTheme, WaveIcon } from "@packages/shared";

const DeviceRow = ({ device, selected, onClick }) => {
	const { id, type, status, alert, energy, runtime, location } = device;
	const locStr = `${location.apt} › ${location.floor} › ${location.home}`;

	const isHighEnergy = energy !== null && energy >= 100;
	const badgeStatus = status === "OFF" ? "OFF" : alert ? "WARN" : "ON";
	const { theme } = useTheme();
	return (
		<div
			onClick={onClick}
			style={{
				display: "grid",
				gridTemplateColumns: "2fr 2.5fr 1fr 1.3fr 1.3fr",
				alignItems: "center",
				padding: "10px 12px",
				borderRadius: 10,
				cursor: "pointer",
				background: selected ? theme.colors.primaryActive : theme.colors.card5,
				boxShadow: selected ? "0 3px 12px rgba(196,154,26,0.12)" : "none",
				transition: "all 0.18s",
				marginBottom: 3,
			}}
		>
			{/* Appliance */}
			<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
				<div
					style={{
						width: 30,
						height: 30,
						borderRadius: 30,
						background: theme.colors.greenHierarchy1,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
					}}
				>
					<WaveIcon color={theme.colors.green} />
				</div>
				<div>
					<div style={{ fontSize: 12, fontWeight: 600, color: theme.colors.text }}>{type}</div>
					<div style={{ fontSize: 10, color: theme.colors.textSecondary }}>{id}</div>
				</div>
			</div>

			{/* Location */}
			<div style={{ fontSize: 11, color: theme.colors.textSecondary }}>{locStr}</div>

			{/* Status */}
			<div>
				<StatusBadge status={badgeStatus} label={status} />
			</div>

			{/* Energy */}
			<div
				style={{
					fontSize: 12,
					fontWeight: 600,
					color: theme.colors.text,
				}}
			>
				{energy !== null ? `${energy} kWh` : "—"}
			</div>

			{/* Runtime */}
			<div
				style={{
					fontSize: 12,
					fontWeight: 600,
					color: theme.colors.text,
				}}
			>
				{runtime}
			</div>
		</div>
	);
};

export default DeviceRow;
