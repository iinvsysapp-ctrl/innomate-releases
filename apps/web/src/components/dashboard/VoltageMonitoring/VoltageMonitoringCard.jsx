import { elementProps } from "@packages/shared";

// VoltageMonitoring/VoltageMonitoringCard.jsx
export default function VoltageMonitoringCard({ children, theme }) {
	return (
		<div
			className="rounded-2xl p-4 sm:p-5 mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("VoltageMonitoring_Container")}
		>
			{children}
		</div>
	);
}
