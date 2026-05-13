// VoltageMonitoring.jsx
import { useTheme } from "@innomate/theme";
import { useState } from "react";
import VoltageMonitoringCard from "./VoltageMonitoring/VoltageMonitoringCard";
import VoltageMonitoringHeader from "./VoltageMonitoring/VoltageMonitoringHeader";
import VoltageChart from "./VoltageMonitoring/VoltageChart";
import VoltageLegend from "./VoltageMonitoring/VoltageLegend";

export default function VoltageMonitoring() {
	const { theme } = useTheme();
	const [activeTab, setActiveTab] = useState("both");

	return (
		<VoltageMonitoringCard theme={theme}>
			<VoltageMonitoringHeader theme={theme} activeTab={activeTab} setActiveTab={setActiveTab} />

			{/* Single chart — dual Y-axes, all 4 series filtered by tab */}
			<VoltageChart theme={theme} activeTab={activeTab} />

			<VoltageLegend theme={theme} activeTab={activeTab} />
		</VoltageMonitoringCard>
	);
}
