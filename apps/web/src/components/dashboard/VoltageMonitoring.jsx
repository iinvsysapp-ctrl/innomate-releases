// VoltageMonitoring.jsx
import { useTheme } from "@innomate/theme";
import { useState } from "react";
import VoltageMonitoringCard from "./VoltageMonitoring/VoltageMonitoringCard";
import VoltageMonitoringHeader from "./VoltageMonitoring/VoltageMonitoringHeader";
import VoltageChart from "./VoltageMonitoring/VoltageChart";
import VoltageLegend from "./VoltageMonitoring/VoltageLegend";

const VoltageSkeleton = ({ theme }) => {
	const isDark = theme.mode === "dark";
	const base = isDark ? "#2a2a2a" : "#e5e7eb";
	const shine = isDark ? "#3a3a3a" : "#f3f4f6";
	const anim = "skVMPulse 1.5s ease-in-out infinite";
	const sk = (w = "100%", h = 12, r = 6, delay = "0s") => (
		<div style={{ width: w, height: h, borderRadius: r, background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`, backgroundSize: "200% 100%", animation: anim, animationDelay: delay }} />
	);
	return (
		<>
			<style>{`@keyframes skVMPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			<div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
				{/* Tab row */}
				<div style={{ display: "flex", gap: 8 }}>{sk("22%", 28, 99)}{sk("22%", 28, 99, "0.1s")}{sk("22%", 28, 99, "0.2s")}</div>
				{/* Chart area */}
				<div style={{ height: 200, position: "relative", overflow: "hidden", borderRadius: 8 }}>
					{sk("100%", 200, 8)}
					{/* Fake line overlay */}
					<svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0.15 }} viewBox="0 0 400 200" preserveAspectRatio="none">
						<polyline points="0,160 60,120 120,140 180,80 240,100 300,60 360,90 400,70" fill="none" stroke={isDark?"#fff":"#000"} strokeWidth="2"/>
					</svg>
				</div>
				{/* Legend */}
				<div style={{ display: "flex", gap: 16 }}>{sk("18%", 10, 5)}{sk("18%", 10, 5, "0.1s")}</div>
			</div>
		</>
	);
};

export default function VoltageMonitoring({ data, loading }) {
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

			{loading ? (
				<div style={{ padding: "0 20px 20px" }}>
					<VoltageSkeleton theme={theme} />
				</div>
			) : (
				<>
					<div style={{ paddingLeft: 4, paddingRight: 4 }}>
						<VoltageChart theme={theme} activeTab={activeTab} data={data} />
					</div>
					<div style={{ padding: "8px 16px 16px" }}>
						<VoltageLegend theme={theme} activeTab={activeTab} />
					</div>
				</>
			)}
		</VoltageMonitoringCard>
	);
}
