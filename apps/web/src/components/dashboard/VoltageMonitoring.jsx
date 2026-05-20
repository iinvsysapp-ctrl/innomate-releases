// VoltageMonitoring.jsx
import { useTheme } from "@innomate/theme";
import { useState } from "react";
import VoltageMonitoringCard from "./VoltageMonitoring/VoltageMonitoringCard";
import VoltageMonitoringHeader from "./VoltageMonitoring/VoltageMonitoringHeader";
import VoltageChart from "./VoltageMonitoring/VoltageChart";
import VoltageLegend from "./VoltageMonitoring/VoltageLegend";

export default function VoltageMonitoring({ data }) {
	const { theme } = useTheme();
	const [activeTab, setActiveTab] = useState("both");

	return (
		<VoltageMonitoringCard theme={theme}>
			<VoltageMonitoringHeader
				theme={theme}
				activeTab={activeTab}
				setActiveTab={setActiveTab}
				hasData={data?.hasData ?? false}
			/>

			<div style={{ paddingLeft: 4, paddingRight: 4 }}>
				<VoltageChart theme={theme} activeTab={activeTab} data={data} />
			</div>

			<div style={{ padding: "8px 16px 16px" }}>
				<VoltageLegend theme={theme} activeTab={activeTab} />
			</div>
		</VoltageMonitoringCard>
	);
}
