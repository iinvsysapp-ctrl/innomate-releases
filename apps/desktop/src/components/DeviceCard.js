import React, { useEffect, useRef, useState } from "react";
import "../styles/DeviceCard.css";
import ONSvg from "../svgComponents/ONSvg.js";
import highVoltage from "../assets/svg/high_volt.png";
import OFFSvg from "../svgComponents/OFFSvg.js";
import smazer from "../assets/svg/smazer_img.png";
import szephyr from "../assets/svg/szephyr_imge.png";
import smampmax from "../assets/svg/smamp_max_img.png";
import deviceReading from "../assets/svg/device-reading-img.png";
import vidhyuraksha from "../assets/svg/vidhyuraksha_img.png";
import DisconnectSvg from "../svgComponents/Disconnect.js";
import highTemp from "../assets/svg/high_temp_img.png";
import smokAlert from "../assets/svg/smoke_alert_img.png";
import TemperatureMonitor from "../svgComponents/temp-monitor.js";
import { useSelector } from "react-redux";
import OFFSvgButton from "../svgComponents/SvgButton.js";
import ONSvgButton from "../svgComponents/ONSvgbutton.js";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { GENERAL, INFO } from "../core/Constant.js";
import { saveConsoles } from "../core/logManager.js";
import { smokeResetFunc } from "../core/homeFunctionality.js";
import TemperatureSvg from "../svgComponents/Temperature.js";
import zIndex from "@mui/material/styles/zIndex.js";
import { HIGH_TEMP } from "../constants.js";
import High_Vol_SVG from "../assets/svg/high_vol_svg.js";
import High_voltage from "../assets/svg/High_voltage.js";
import SvgButton from "../svgComponents/SvgButton.js";
import voltageSvg from "../assets/svg/voltage.svg";
import currentSvg from "../assets/svg/current.svg";
import powerSvg from "../assets/svg/power.svg";
import highLowSvg from "../assets/svg/high_low.svg";
import disconnected from "../assets/svg/disconnected.svg";
import temperatureSvg from "../assets/svg/temperature.svg";
import { setDeviceId, setSelectedProductId } from "../helper/pojoFile/common_pojo.js";

function DeviceCard({
	voltage,
	power,
	current,
	connected,
	deviceName,
	serial_no,
	associativeDevice,
	data,
	index,
	onOffFunc,
	loader,
	connectionStatus,
}) {
	const navigate = useNavigate();
	const [voltageVal, setVoltageVal] = useState(null);
	const [currVal, setCurrVal] = useState(null);
	const [powerVal, setPowerVal] = useState(null);
	console.log(associativeDevice, data, data?.connection, "dsfdsdfdsfdfsdssdfd==>");
	const [trackLoader, setTrackLoader] = useState(null); // Track loading state
	const timeoutRef = useRef(null); // Reference to store timeout

	const productImages = {
		0: smampmax,
		1: smazer,
		6: szephyr,
		7: vidhyuraksha,
	};

	useEffect(() => {
		if (data?.serial_no && associativeDevice.length > 0) {
			const allDeviceIndex = associativeDevice.findIndex(
				(val) => val.serial_no == data.serial_no
			);

			if (allDeviceIndex !== -1) {
				const device = associativeDevice[allDeviceIndex];
				setVoltageVal(device?.voltage ?? 0);
				setCurrVal(device?.current ?? 0);
				setPowerVal(device?.power ?? 0);
			} else {
				// Reset to 0 if the device is not found
				setVoltageVal(0);
				setCurrVal(0);
				setPowerVal(0);
			}
		} else {
			// Reset to 0 if data or associativeDevice is empty
			setVoltageVal(0);
			setCurrVal(0);
			setPowerVal(0);
		}
	}, [data.serial_no, associativeDevice]);

	const voltageValue = Number(associativeDevice[index]?.voltage);
	const hasValidVoltage = voltageValue !== 0 && voltageValue !== "" && !isNaN(voltageValue);

	// Only check high voltage if `enable_high_volt` is true
	const highVoltageConfig =
		associativeDevice[index]?.enable_high_volt &&
		hasValidVoltage &&
		voltageValue > associativeDevice[index]?.high_volt_thrsh;

	// Only check low voltage if `enable_low_volt` is true
	const lowVoltageConfig =
		associativeDevice[index]?.enable_low_volt &&
		hasValidVoltage &&
		voltageValue < associativeDevice[index]?.low_volt_thrs;

	const colorCode = () => {
		if (highVoltageConfig) {
			return "#E6070B";
		} else if (lowVoltageConfig) {
			return "rgba(255, 178, 0, 1)";
		} else {
			return "rgba(9, 136, 56, 0.7)";
		}
	};

	return (
		<div
			className={`device-box`}
			onClick={() => {
				if (data?.connection === true) {
					var allDeviceIndex = associativeDevice.findIndex(
						(val) => val.serial_no == data.serial_no
					);
					saveConsoles(
						`${INFO} ${GENERAL} user selected index value ===>", ${JSON.stringify(allDeviceIndex)}`
					);
					setSelectedProductId(data.product_Id);

					setDeviceId(data._id);
					navigate("/compartment", {
						state: {
							device_info: data,
							index: allDeviceIndex,
							serialNumber: serial_no,
							associativeDevice: associativeDevice,
						},
					});
					console.log(associativeDevice[allDeviceIndex]?.voltage, "sdfsdfsdfsdfsdfsdfsdfsdfsdf");
				} else {
					toast.dismiss();
					toast.error("Unable to Connect With Device");
				}
			}}
			style={{
				position: "relative",
				border: data?.connection
					? `1px solid ${colorCode()}`
					: "1px solid rgba(152, 152, 152, 0.3)",
				display: "flex",

				alignItems: "center",
				justifyContent: "center",
			}}
		>
			{!data?.connection && (
				<div
					style={{
						borderRadius: "8px",
						position: "absolute",
						right: "0.1%",
						bottom: "0.1%",
						zIndex: 99,
						width: "100%",
						height: "100%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						backgroundColor: "rgba(0, 0, 0, 0.92)",
					}}
				>
					<div
						style={{
							width: "90%",
							height: "90%",

							backgroundImage: `url(${disconnected})`,
							backgroundRepeat: "no-repeat",
							backgroundSize: "contain",
							backgroundPosition: "center",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<p
							style={{
								margin: "0px",
								fontSize: "20px",
								fontWeight: "700",
								color: "rgba(255, 255, 255, 1)",
							}}
						>
							Disconnected
						</p>
					</div>
				</div>
			)}
			<div
				className="device-connection-card"
				style={{
					opacity: "1",
					position: "relative",
				}}
			>
				<div className="device-name-header">
					<div className="device-name" style={{ position: "absolute", zIndex: "100" }}>
						<p
							style={{
								margin: "0px",
								width: "60%",
								height: "100%",
								color: "#fff", // <-- Make sure text is visible over background
								position: "relative", // <-- Required for zIndex to work
								zIndex: 10,
								wordWrap: "break-word", //
							}}
						>
							{deviceName}
						</p>
					</div>

					<div className="high-low-voltage">
						{highVoltageConfig ||
							(lowVoltageConfig && (
								<div className="high-low-voltage-cont" style={{ "--blink-color": colorCode() }}>
									<img src={highLowSvg} alt="High Low Icon" />
									<p style={{ fontSize: "8px", margin: "0px", color: "white" }}>
										{highVoltageConfig ? "High Voltage" : "Low Voltage"}
									</p>
								</div>
							))}
					</div>
				</div>
				<div className="power-button-container">
					{/* <div
						className="high-voltage"
						style={{
							visibility: data.product_Id !== 7 ? "hidden" : "visible",
						}}
					>
						<div className="high-voltage-container">
							<img src={smokAlert} className="high-voltage-img" />
							<div>Smoke Alert</div>
						</div>
						<div className="high-voltage-container">
							<img src={highTemp} className="high-voltage-img" />
							<div>High Temp</div>
						</div>
					</div> */}

					{/* <div className="power-button"> */}

					<div
						className="device-onOff"
						style={{ borderRadius: "50%", padding: "2px" }}
						onClick={(e) => {
							e.stopPropagation();
							onOffFunc(serial_no);
							console.log(index, serial_no, "dsfdsfdssdddss");
						}}
					>
						<SvgButton
							loaderState={loader == serial_no}
							onOffState={associativeDevice[index]?.onOffStatus}
						/>
					</div>
					<div className="vidyuraksha-img-container">
						<img src={productImages[data?.product_Id]} className="device-img" alt="Device" />
						{data.product_Id == 7 && <div className="vidyuraksha-title">VIDYURAKSHA</div>}
						<div className="temp-container">
							<div
								style={{
									width: "30%",
									height: "100%",
									// backgroundColor: "red",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<img src={temperatureSvg} alt="temperature" />
							</div>

							<div className="temp-value-container">
								<p
									style={{
										width: "100%",
										height: "40%",
										margin: "0px",
										color: "rgba(255, 255, 255, 1)",
										fontSize: "10px",
									}}
								>
									TEMPERATURE
								</p>
								<p
									style={{
										margin: "0px",
										color: data.temp > HIGH_TEMP && !data.temp == 255 ? "red" : "white",
										fontSize: "12px",
										fontWeight: "bold",
									}}
								>
									{data.temp === 255 || data.temp === undefined ? "-" : data.temp + "\xB0" + "C"}
								</p>
							</div>
						</div>
					</div>
					{/* </div> */}

					{/* <div className="high-voltage">
						<div className="high-voltage-container">
							<High_voltage color={highVoltageConfig ? "red" : "#5B5B5B"} />
							<div
								style={{ color: highVoltageConfig ? "red" : "#5B5B5B" }}
								className="errorTextStyle"
							>
								High Voltage
							</div>
						</div>
						<div className="high-voltage-container">
							<High_voltage color={lowVoltageConfig ? "red" : "#5B5B5B"} />
							<div style={{ color: lowVoltageConfig ? "red" : "#5B5B5B" }} className="errorTextStyle">
								Low Voltage
							</div>
						</div>
					</div> */}
				</div>

				{/* <div
					className="image-degree-container"
					style={
						data.product_Id == "0"
							? { display: "flex", justifyContent: "center", alignItems: "center" }
							: {}
					}
				>
					{data.product_Id !== "0" && (
						<TemperatureSvg temp={associativeDevice[index]?.temp} width={0.068} />
					)}
				</div> */}
				<div className="periodic-units">
					<div className="periodic-container">
						<img src={voltageSvg} />
						<p style={{ color: "white", fontSize: "10px", margin: "0px" }}>VOLTAGE</p>
						<p
							style={{
								color: "white",
								fontSize: "12px",
								fontWeight: "bold",
								// backgroundColor: "yellow",
								margin: "0px",
								// marginTop: "5px",
							}}
						>
							{voltageVal === 0 ? "0V" : voltageVal ? voltageVal + "V" : "-"}
						</p>
					</div>
					<div className="periodic-container">
						<img src={currentSvg} />
						<p style={{ color: "white", fontSize: "10px", margin: "0px" }}>CURRENT</p>
						<p
							style={{
								color: "white",
								fontSize: "12px",
								fontWeight: "bold",
								margin: "0px",
							}}
						>
							{currVal === 0 ? "0A" : currVal ? currVal + "A" : "-"}
						</p>
					</div>
					<div className="periodic-container">
						<img src={powerSvg} />
						<p style={{ color: "white", fontSize: "10px", margin: "0px" }}>POWER</p>
						<p
							style={{
								color: "white",
								fontSize: "12px",
								fontWeight: "bold",
								margin: "0px",
							}}
						>
							{powerVal === 0 ? "0W" : powerVal ? powerVal + "W" : "-"}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}

export default DeviceCard;
