import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	ResponsiveContainer,
	ReferenceLine,
} from "recharts";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import styles from "../styles/DeviceAnalytics.module.css";
import { IoChevronBack } from "react-icons/io5/index.js";
import { useLocation, useNavigate } from "react-router-dom";
import background from "../assets/svg/background.svg";
import { analyticsPostApiCall } from "../auth/Api.js";
import AnalyticsNoDataSVG from "../assets/svg/AnalyticsNoDataSVG.js";

const AnalyticsChart = () => {
	const navigate = useNavigate();
	const { state } = useLocation();
	const associativeDevices = state?.associateDevice;
	const scrollRef = useRef(null);

	const [type, setType] = useState("day");
	const [formattedData, setFormatedData] = useState([]);
	const [visibleSeries, setVisibleSeries] = useState({
		energy_used: true,
		duration: true,
	});

	const data = useMemo(() => {
		return formattedData.map((item, index) => {
			const date = new Date(item.x);

			let label = "";
			if (type === "day") {
				label = date.toLocaleDateString("en-GB", {
					day: "2-digit",
					month: "short",
				});
			} else if (type === "week") {
				const firstDay = new Date(date.getFullYear(), 0, 1);
				const diffDays = Math.floor((date - firstDay) / (24 * 60 * 60 * 1000));
				const weekNum = Math.ceil((diffDays + firstDay.getDay() + 1) / 7);
				label = `Week ${weekNum}`;
			} else if (type === "month") {
				label = date.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
			} else if (type === "year") {
				label = date.getFullYear().toString();
			}

			return {
				day: label,
				energy: item.energy_used,
				duration: item.duration,
			};
		});
	}, [formattedData, type]);

	useEffect(() => {
		const scrollContainer = scrollRef.current;
		if (!scrollContainer) return;

		const handleWheel = (e) => {
			if (e.deltaY !== 0) {
				e.preventDefault();
				scrollContainer.scrollLeft += e.deltaY;
			}
		};

		scrollContainer.addEventListener("wheel", handleWheel, { passive: false });
		return () => {
			scrollContainer.removeEventListener("wheel", handleWheel);
		};
	}, []);

	const [minEnergy, maxEnergy, minDuration, maxDuration] = useMemo(() => {
		const energies = data.map((d) => d.energy);
		const durations = data.map((d) => d.duration);
		return [
			Math.min(...energies, 0),
			Math.max(...energies, 10),
			Math.min(...durations, 0),
			Math.max(...durations, 10),
		];
	}, [data]);

	const totalEnergy = data.reduce((sum, d) => sum + d.energy, 0);
	const totalDuration = data.reduce((sum, d) => sum + d.duration, 0);

	const getAnalytics = async () => {
		let payload = {
			type: type,
			device_Id: associativeDevices._id,
			timeStamp: Math.round(new Date() / 1000),
			limit: 30,
		};
		try {
			const response = await analyticsPostApiCall(payload, `spl/get_session_data`);
			let res = response ? JSON.parse(response) : {};
			if (res?.status == "success") {
				let time_series_data = res?.time_series_data.reverse();
				const formattedData = time_series_data.map((item) => ({
					x: item.x,
					day: new Date(item.x).toLocaleDateString("en-GB", {
						day: "2-digit",
						month: "short",
					}),
					energy_used: item.energy_used || 0,
					duration: item.duration || 0,
				}));
				setFormatedData(formattedData);
			}
		} catch (error) {
			setFormatedData([]);
			console.error("API call failed:", error.message);
		}
	};

	useEffect(() => {
		getAnalytics();
	}, [type]);

	const formatDuration = (seconds) => {
		if (seconds >= 3600) {
			return (seconds / 3600).toFixed(1) + "h";
		} else if (seconds >= 60) {
			return (seconds / 60).toFixed(1) + "min";
		} else {
			return seconds + "s";
		}
	};
	const chartWidth = data.length > 12 ? data.length * 80 : "100%";

	return (
		<div className={styles.main} style={{ flex: 1, backgroundImage: `url(${background})` }}>
			<div className={styles.FirstHeader}>
				<div
					style={{
						borderRadius: "5px",
						border: "1px solid rgba(152, 152, 152, 0.3)",
						width: "4%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						color: "white",
						padding: "0.5%",
						cursor: "pointer",
					}}
					onClick={() => navigate(-1)}
				>
					<IoChevronBack color="white" size={20} cursor={"pointer"} />
					Back
				</div>
			</div>
			<div className={styles.SecondHeader}>
				<div style={{ fontSize: "24px" }}>Statistics</div>
				<div className={styles.FilterView}>
					<div className={styles.customLegend}>
						<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
							<span
								style={{
									cursor: "pointer",
									backgroundColor: "#3b82f6",
									width: "15px",
									height: "15px",
									opacity: visibleSeries.energy_used ? 1 : 0.3, // gray out when hidden
								}}
								onClick={() =>
									setVisibleSeries((prev) => ({ ...prev, energy_used: !prev.energy_used }))
								}
							></span>
							<span style={{ opacity: visibleSeries.energy_used ? 1 : 0.3 }}>Energy Consumed</span>
						</div>
						<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
							<span
								style={{
									cursor: "pointer",
									backgroundColor: "#10b981",
									width: "15px",
									height: "15px",
									opacity: visibleSeries.duration ? 1 : 0.3,
								}}
								onClick={() => setVisibleSeries((prev) => ({ ...prev, duration: !prev.duration }))}
							></span>
							<span style={{ opacity: visibleSeries.duration ? 1 : 0.3 }}>Energy Duration</span>
						</div>
					</div>
					<select
						className={styles.selectFilter}
						value={type}
						style={{ outline: "none", boxShadow: "none" }}
						onChange={(e) => setType(e.target.value)}
					>
						<option value="day">Last 30 Days</option>
						<option value="week">Last 7 Weeks</option>
						<option value="month">Last 12 Months</option>
						<option value="year">Last 5 Years</option>
					</select>
				</div>
			</div>
			<div className={styles.pageWrapper}>
				{data.length > 0 ? (
					<div className={styles.chartContainer}>
						<div className={styles.dateFilter}></div>

						{/* Chart - with fixed Y-axes */}
						<div className={styles.chartOuter}>
							{/* Fixed Left Y-Axis */}
							<div className={styles.fixedLeft}>
								<ResponsiveContainer width="100%" height={400}>
									<BarChart data={data} margin={{ left: 19, bottom: 50 }}>
										<YAxis
											yAxisId="left"
											orientation="left"
											stroke="white"
											domain={[minEnergy, maxEnergy]}
											tick={{ fill: "white", fontSize: 12 }}
											label={{
												value: "Energy Consumed (kWh)",
												angle: -90,
												position: "insideLeft",
												fill: "white",

												style: { textAnchor: "middle" },
											}}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>

							{/* Scrollable Chart Area */}
							<div className={styles.scrollArea} ref={scrollRef}>
								<ResponsiveContainer width={chartWidth} height={400}>
									<BarChart data={data} barGap={5} barSize={25} maxBarSize={30} margin={{ bottom: 20 }}>
										<ReferenceLine yAxisId="left" y={maxEnergy} stroke="#fff" strokeDasharray="3 3" />
										{/* X Axis */}
										<XAxis
											dataKey="day"
											stroke="#fff"
											tick={{ fill: "white", fontSize: 12 }}
											angle={-45}
											textAnchor="end"
										/>

										{/* LEFT Y-AXIS - Invisible (matches fixed left) */}
										<YAxis
											yAxisId="left"
											orientation="left"
											stroke="transparent"
											domain={[minEnergy, maxEnergy]}
											tick={false}
											axisLine={false}
											width={0}
										/>

										{/* RIGHT Y-AXIS - Invisible (matches fixed right) */}
										<YAxis
											yAxisId="right"
											orientation="right"
											stroke="transparent"
											domain={[minDuration, maxDuration]}
											tick={false}
											axisLine={false}
											width={0}
										/>

										{/* Tooltip */}
										<Tooltip
											contentStyle={{
												borderRadius: "10px",
												background: "rgba(16, 22, 39, 1)",
												boxShadow: "rgba(0, 0, 0, 0.25)",
												border: 0,
											}}
											cursor={{ fill: "rgba(104, 107, 115, 0.3)" }}
											formatter={(value, name) => {
												if (name === "Energy Duration") {
													return formatDuration(value);
												}
												if (name === "Energy Consumed") {
													return value + " kWh";
												}
												return value;
											}}
										/>

										{/* Bars */}
										<Bar
											yAxisId="left"
											dataKey="energy"
											fill="#3b82f6"
											name="Energy Consumed"
											radius={[5, 5, 0, 0]}
											hide={!visibleSeries.energy_used}
										/>
										<Bar
											yAxisId="right"
											dataKey="duration"
											fill="#10b981"
											name="Energy Duration"
											radius={[5, 5, 0, 0]}
											hide={!visibleSeries.duration}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>

							{/* Fixed Right Y-Axis */}
							<div className={styles.fixedRight}>
								<ResponsiveContainer width="100%" height={400}>
									<BarChart data={data} margin={{ right: 19, bottom: 50 }}>
										<YAxis
											yAxisId="right"
											orientation="right"
											stroke="white"
											domain={[minDuration, maxDuration]}
											tickFormatter={formatDuration}
											tick={{ fill: "white", fontSize: 12 }}
											label={{
												value: "Duration",
												angle: 90,
												position: "insideRight",
												fill: "white",
												style: { textAnchor: "middle" },
											}}
										/>
									</BarChart>
								</ResponsiveContainer>
							</div>
						</div>

						{/* Summary */}
						<div className={styles.summary}>
							<div style={{ display: "flex", gap: "30px" }}>
								<span>Total Energy Consumed: {totalEnergy.toFixed(1)} kWh</span>
								<span>Total Duration: {formatDuration(totalDuration || 0)}</span>
							</div>
						</div>
					</div>
				) : (
					<div style={{ height: "60vh" }}>
						<AnalyticsNoDataSVG />
					</div>
				)}
			</div>
		</div>
	);
};

export default AnalyticsChart;
