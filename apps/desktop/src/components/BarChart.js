import React, { useEffect, useState } from "react";
import "../styles/Compartment.css";
// import { Chart as ChartJS, defaults } from "chart.js/auto";
import { Bar } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels"; // Import plugin
import "chart.js/auto";
const BarChartComponent = React.memo((props) => {
	const { data } = props;

	const getDynamicFontSize = () => {
		const width = window.innerWidth;

		if (width > 1200) {
			return { size: 14, family: "SF Pro Regualr" }; // Large screens
		} else if (width > 768) {
			return { size: 10, family: "SF Pro Regualr" }; // Tablets
		} else {
			return { size: 8, family: "SF Pro Regualr" }; // Mobile
		}
	};
	const [fontSettings, setFontSettings] = useState(getDynamicFontSize());

	useEffect(() => {
		const handleResize = () => {
			setFontSettings(getDynamicFontSize());
		};

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);
	const convertOnlyLiters = (value) => {
		return (value / 1000).toFixed(1) + " L";
	};
	const formatLabel = (value) => {
		if (props.chart === "ENERGY") {
			return convertWatts(value); // Add 'kW' to Energy values
		} else if (props.chart === "WATER") {
			return convertOnlyLiters(value);
		} else {
			return convertSecondsToHM(value); // Add 'mins' to Duration values
		}
	};

	return (
		<div className="cmpt-bar-chart-container">
			<div
				className="cmpt-bar-chart-wrapper"
				style={{
					width: props.type == "daily" ? "2000px" : props.type == "week" ? "600px" : "800px",
				}}
			>
				<Bar
					data={{
						labels: data.map((item) => item.x),
						datasets: [
							{
								label: props.chart === "ENERGY" ? "Watts" : "DURATION",
								data: data.map((item) => item.y),
								backgroundColor: ["rgba(7, 67, 230, 1)"],
								borderRadius: 5,
								barPercentage: 0.6,
								categoryPercentage: 1.1,
							},
						],
					}}
					options={{
						responsive: true,
						maintainAspectRatio: false,

						layout: {
							padding: {
								top: 20, // Add padding to prevent labels from getting cut off
							},
						},
						plugins: {
							legend: { display: false },
							tooltip: { enabled: false },
							datalabels: {
								anchor: "end",
								align: "end",
								color: "white",
								font: {
									size: fontSettings.size,
									// family: fontSettings.family,
									weight: "bold",
								},
								formatter: formatLabel,
							},
						},
						scales: {
							x: {
								ticks: {
									color: "white",
									font: {
										size: fontSettings.size,
										// family: fontSettings.family,
									},
								},
								grid: { display: false },
							},
							y: {
								display: false, // Hide the Y-axis
								suggestedMin: 0, // Ensures bars start from zero
								suggestedMax: Math.max(...data.map((item) => item.y)) * 1.1, // Adjust max dynamically
							},
						},
					}}
					plugins={[ChartDataLabels]} // Apply the data labels plugin
				/>
			</div>
		</div>
	);
});

export default BarChartComponent;

export const convertWatts = (watts) => {
	if (watts >= 1000000000) {
		return (watts / 1000000000).toFixed(2) + " GW"; // Convert to GW
	} else if (watts >= 1000000) {
		return (watts / 1000000).toFixed(2) + " MW"; // Convert to MW
	} else if (watts >= 1000) {
		return (watts / 1000).toFixed(2) + " kW"; // Convert to kW
	} else {
		return watts + " W"; // Keep in watts
	}
};

export const convertLiters = (liters) => {
	if (liters >= 1000000000) {
		return (liters / 1000000000).toFixed(2) + " GL"; // Convert to Gigaliters
	} else if (liters >= 1000000) {
		return (liters / 1000000).toFixed(2) + " ML"; // Convert to Megaliters
	} else if (liters >= 1000) {
		return (liters / 1000).toFixed(2) + " kL"; // Convert to Kiloliters
	} else {
		return liters + " L"; // Keep in Liters
	}
};

export const convertSecondsToHM = (seconds) => {
	if (seconds < 120) {
		return `${seconds}s`; // Return formatted time
	} else {
		const hours = Math.floor(seconds / 3600); // Calculate hours
		const minutes = Math.floor((seconds % 3600) / 60); // Calculate minutes
		return `${hours}h ${minutes}m`; // Return formatted time
	}
};
