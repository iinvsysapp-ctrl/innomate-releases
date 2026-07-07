import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { AirQualitySensorIcon, COSensor_SVG, ELCBSensor_SVG, HumiditySensor_SVG, MultiSensor_SVG, NoiseSensor_SVG, SmokeSensor_SVG, TempSensor_SVG, elementProps } from "@packages/shared";

// ─── Alert Banner ──────────────────────────────────────────────────────────────
const AlertBanner = ({ theme, periodic_values }) => {
	const [flash, setFlash] = useState(true);
	const isAlert = !!periodic_values?.smoke_detector;

	useEffect(() => {
		if (!isAlert) return;
		const id = setInterval(() => setFlash((f) => !f), 600);
		return () => clearInterval(id);
	}, [isAlert]);

	return (
		<div
          {...elementProps("multiSensorCard_Container")}
			className="flex items-center justify-between rounded-2xl p-4 mb-4 border"
			style={{
				backgroundColor: isAlert ? theme.colors.darkRed : theme.colors.card1,
				borderColor: isAlert ? "rgba(232,85,74,0.35)" : "transparent",
				borderWidth: isAlert ? 1 : 0,
			}}
		>
			{/* Left */}
			<div className="flex items-center gap-3 flex-1 min-w-0">
				<div
					className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
					style={{ backgroundColor: theme.colors.card2 }}
				>
					<SmokeSensor_SVG color={isAlert ? theme.colors.red : theme.colors.green} />
				</div>
				<div>
					<p
						className="text-[13px] sm:text-sm font-bold tracking-tight mb-0.5"
						style={{ color: isAlert ? theme.colors.red : theme.colors.textPrimary }}
					>
						Smoke Detection
					</p>
					<p
						className="text-base sm:text-lg font-semibold leading-tight"
						style={{ color: theme.colors.textPrimary }}
					>
						{isAlert ? "Detected" : "Not Detected"}
					</p>
				</div>
			</div>

			{/* Alert badge — flashing when active */}
			{isAlert && (
				<div
					className="transition-opacity duration-300 flex-shrink-0"
					style={{ opacity: isAlert ? (flash ? 1 : 0.3) : 1 }}
				>
					<span
						className="px-3 sm:px-4 py-1.5 rounded-xl text-[11px] font-extrabold tracking-widest"
						style={{
							backgroundColor: isAlert ? theme.colors.red : theme.colors.green,
							color: "white",
						}}
					>
						ALERT
					</span>
				</div>
			)}
		</div>
	);
};

// ─── Status config helper ─────────────────────────────────────────────────────
const getStatus = (theme, key) =>
	({
		NORMAL: { label: "NORMAL", color: theme.colors.green, bg: "rgba(91,174,127,0.12)" },
		WARNING: { label: "WARNING", color: theme.colors.yellow, bg: "rgba(232,200,74,0.12)" },
		CRITICAL: { label: "CRITICAL", color: theme.colors.red, bg: "rgba(232,85,74,0.12)" },
		CONNECTED: { label: "CONNECTED", color: theme.colors.green, bg: "rgba(91,174,127,0.12)" },
	})[key] ?? { label: "NORMAL", color: theme.colors.green, bg: "rgba(91,174,127,0.12)" };

// ─── Sensor Tile ──────────────────────────────────────────────────────────────
const SensorTile = ({ icon, label, value, unit, status, theme, delay }) => {
	const st = getStatus(theme, status);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const t = setTimeout(() => setVisible(true), delay);
		return () => clearTimeout(t);
	}, [delay]);

	return (
		<div
			className="rounded-[18px] p-4 sm:p-5 border flex flex-col justify-between"
			style={{
				backgroundColor: theme.colors.card1,
				borderColor: "rgba(255,255,255,0.06)",
				minHeight: 140,
				opacity: visible ? 1 : 0,
				transform: visible ? "translateY(0px)" : "translateY(14px)",
				transition: "opacity 0.45s ease, transform 0.45s ease",
			}}
		>
			{/* Top row */}
			<div className="flex items-start justify-between gap-2">
				{/* Icon box */}
				<div
					className="w-10 h-10 rounded-[13px] flex items-center justify-center flex-shrink-0 border"
					style={{
						backgroundColor: theme.colors.card2,
						borderColor: "rgba(255,255,255,0.07)",
					}}
				>
					{icon}
				</div>

				{/* Status + value — right */}
				<div className="flex flex-col items-end gap-1 flex-1 min-w-0 pl-1">
					<span
						className="text-[9px] sm:text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-md whitespace-nowrap"
						style={{ backgroundColor: st.bg, color: st.color }}
					>
						{st.label}
					</span>
					<div className="flex items-end gap-0.5 flex-wrap justify-end">
						<span
							className="text-2xl sm:text-[28px] font-extrabold leading-none tracking-tight"
							style={{ color: st.color }}
						>
							{value}
						</span>
						{unit ? (
							<span
								className="text-[11px] sm:text-xs font-semibold mb-0.5"
								style={{ color: st.color, opacity: 0.85 }}
							>
								{unit}
							</span>
						) : null}
					</div>
				</div>
			</div>

			{/* Label — bottom */}
			<p
				className="text-[12px] sm:text-[13px] font-medium mt-3 truncate"
				style={{ color: theme.colors.textPrimary }}
			>
				{label}
			</p>
		</div>
	);
};

// ─── Main Component ───────────────────────────────────────────────────────────
const MultiSensorCard = ({ theme, serial_no, switchData }) => {
	// ── Redux ────────────────────────────────────────────────────────────────────
	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);
	const periodic_values = periodic_val?.[switchData?.enrg_id];

	// ── Live dot pulse ───────────────────────────────────────────────────────────
	const [livePulse, setLivePulse] = useState(true);
	useEffect(() => {
		// const id = setInterval(() => setLivePulse((p) => !p), 800);
		// return () => clearInterval(id);
	}, []);

	// ── Sensor definitions — mirrors React Native exactly ────────────────────────
	const sensors = [
		{
			icon: <COSensor_SVG />,
			label: "Carbon Monoxide",
			value: periodic_values?.co_sensor_value ?? "- ",
			unit: " PPM",
			status:
				periodic_values?.co_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.co_sensor_sts == 1
						? "WARNING"
						: periodic_values?.co_sensor_sts == 2
							? "CRITICAL"
							: "CONNECTED",
		},
		{
			icon: <AirQualitySensorIcon />,
			label: "Air Quality",
			value: periodic_values?.air_quality_sensor_value ?? "- ",
			unit: "mg/m³",
			status:
				periodic_values?.air_quality_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.air_quality_sensor_sts == 1
						? "WARNING"
						: periodic_values?.air_quality_sensor_sts == 2
							? "CRITICAL"
							: "CONNECTED",
		},
		{
			icon: <HumiditySensor_SVG />,
			label: "Humidity",
			value: periodic_values?.humidity_sensor_value ?? "- ",
			unit: " %",
			status:
				periodic_values?.humidity_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.humidity_sensor_sts == 1
						? "WARNING"
						: periodic_values?.humidity_sensor_sts == 2
							? "CRITICAL"
							: "CONNECTED",
		},
		{
			icon: <NoiseSensor_SVG />,
			label: "Noise Level",
			value: periodic_values?.noise_sensor_value ?? "- ",
			unit: " db",
			status:
				periodic_values?.noise_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.noise_sensor_sts == 1
						? "WARNING"
						: periodic_values?.noise_sensor_sts == 2
							? "CRITICAL"
							: "CONNECTED",
		},
		{
			icon: <TempSensor_SVG />,
			label: "Temperature",
			value: periodic_values?.temp ?? "- ",
			unit: " °C",
			status: "CONNECTED",
		},
		{
			icon: <ELCBSensor_SVG />,
			label: "ELCB",
			value: "",
			unit: "",
			status: "CONNECTED",
		},
	];

	return (
		<div className="w-full">
			{/* ── Header ───────────────────────────────────────────────────── */}
			<div className="flex items-center justify-between mb-5">
				<div className="flex items-center gap-3">
					{/* Hub icon */}
					<div
						className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center"
						style={{ backgroundColor: theme.colors.card1 }}
					>
						<MultiSensor_SVG />
					</div>
					<h2
						className="text-[18px] sm:text-xl font-bold tracking-tight"
						style={{ color: theme.colors.textPrimary }}
					>
						Multi-Sensors
					</h2>
				</div>

				{/* Live indicator */}
				<div
					className="flex items-center gap-2 px-3 py-1.5 rounded-full"
					style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
				>
					<span
						className="w-2 h-2 rounded-full"
						style={{
							backgroundColor: theme.colors.red,
							opacity: livePulse ? 1 : 0.2,
							transition: "opacity 0.5s ease",
						}}
					/>
					<span
						className="text-[11px] sm:text-xs font-bold tracking-widest"
						style={{ color: theme.colors.red }}
					>
						LIVE
					</span>
				</div>
			</div>

			{/* ── Smoke Alert Banner ───────────────────────────────────────── */}
			<AlertBanner theme={theme} periodic_values={periodic_values} />

			{/* ── Sensor Grid ──────────────────────────────────────────────────
           Mobile  < 640px  → 2 cols
           Tablet  640–1023 → 2 cols (cards naturally wider)
           Desktop ≥ 1024px → 3 cols  (matches Figma)
      ──────────────────────────────────────────────────────────────── */}
			<div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
				{sensors.map((s, i) => (
					<SensorTile key={s.label} {...s} theme={theme} delay={i * 80} />
				))}
			</div>
		</div>
	);
};

export default MultiSensorCard;