// components/dashBoard/VoltageMonitoring.jsx

import React, { useState } from "react";
import { useTheme } from "@packages/shared";

import VoltageMonitoringCard from "./VoltageMonitoringCard";
import VoltageMonitoringHeader from "./VoltageMonitoringHeader";
import VoltageChart from "./VoltageChart";
import VoltageLegend from "./VoltageLegend";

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
			<VoltageChart theme={theme} activeTab={activeTab} data={data} />
			<VoltageLegend theme={theme} activeTab={activeTab} />
		</VoltageMonitoringCard>
	);
}
