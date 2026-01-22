import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	BarChart,
	Bar,
	ResponsiveContainer,
} from "recharts";

const LineGraph = ({ statisticsData, type }) => {
	console.error("statisticsData in LineGraph:", statisticsData);
	// Function to convert seconds to hours and minutes
	const convertSecondsToHM = (seconds) => {
		const hours = Math.floor(seconds / 3600); // Calculate hours
		const minutes = Math.floor((seconds % 3600) / 60); // Calculate minutes
		return `${hours}h ${minutes}m`; // Return formatted time
	};

	// Custom Tooltip component
	const DurationCustomTooltip = ({ payload, label, active }) => {
		if (active && payload && payload.length) {
			const data = payload[0].payload;
			const yValueInHM = convertSecondsToHM(data.y); // Convert the 'y' value from seconds to hours and minutes

			return (
				<div className="custom-tooltip">
					{/* <p>{label}</p> */}
					<p style={{ color: "white", fontFamily: "SF Pro Regular", fontSize: "18px" }}>
						{yValueInHM}
					</p>
				</div>
			);
		}

		return null;
	};

	// Function to convert watts to appropriate units (kW, MW, or GW)
	const convertWatts = (watts) => {
		if (watts >= 1000000000) {
			return (watts / 1000000000).toFixed(2) + " GW"; // Convert to GW
		} else if (watts >= 1000000) {
			return (watts / 1000000).toFixed(2) + " MW"; // Convert to MW
		} else if (watts >= 1000) {
			return (watts / 1000).toFixed(2) + " KW"; // Convert to kW
		} else {
			return watts + " W"; // Keep in watts
		}
	};

	// Custom Tooltip component
	const WattCustomTooltip = ({ payload, label, active }) => {
		if (active && payload && payload.length) {
			const data = payload[0].payload;
			const yValueInUnits = convertWatts(data.y); // Convert watts to appropriate units

			return (
				<div className="custom-tooltip">
					<p style={{ color: "white", fontFamily: "SF Pro Regular", fontSize: "0.9vw" }}>
						{yValueInUnits}
					</p>
				</div>
			);
		}

		return null;
	};
	return (
		<div
			style={{
				display: "flex",
				width: "100%",
				justifyContent: "center",
				alignItems: "center",
			}}
		>
			<div
				style={{
					overflowX: "auto",
					whiteSpace: "nowrap",
					width: "69vw",
					height: "55vh",
					display: "flex",
				}}
			>
				<div
					style={{
						width: type === "daily" ? 2000 : 1200,
						height: "100%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					{statisticsData && statisticsData.length > 0 ? (
						<ResponsiveContainer width="100%" height="100%">
							<LineChart data={statisticsData} margin={{ top: 5, right: 30, left: 20, bottom: 40 }}>
								<YAxis
									label={{
										value: "Watts",
										angle: -90,
										position: "insideLeft",
									}}
									axisLine={{ stroke: "#ff0000", strokeWidth: 3 }}
									tick={{
										fill: "white",
										fontSize: "0.7vw",
										fontFamily: "SF Pro Regular",
									}}
								/>
								<XAxis
									dataKey="x"
									label={{
										value: type == "daily" ? "Days" : type == "week" ? "Weeks" : "Months",
										position: "insideBottom",
										offset: -10,
									}}
									axisLine={{ stroke: "#ff0000", strokeWidth: 3 }}
									tick={{
										fill: "white",
										fontSize: "0.7vw",
										fontFamily: "SF Pro Regular",
									}}
								/>
								<Tooltip content={<WattCustomTooltip />} cursor={false} />
								<Line type="monotone" dataKey="y" stroke="white" activeDot={{ r: 8 }} />
							</LineChart>
						</ResponsiveContainer>
					) : (
						<p
							style={{
								color: "white",
								fontSize: "20px",
								textAlign: "center",
								fontFamily: "SF Pro Regular",
							}}
						>
							No data available
						</p>
					)}
				</div>
			</div>
		</div>
	);
};

export default LineGraph;
