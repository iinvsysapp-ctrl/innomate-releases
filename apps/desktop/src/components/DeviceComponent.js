import React from "react";
import styles from "../styles/DeviceComponent.module.css";
import VoltageSvg from "../svgComponents/Voltage.js";
import CurentSvg from "../svgComponents/Current.js";
import PowerSvg from "../svgComponents/Power.js";
import TemperatureSvg from "../svgComponents/Temperature.js";
import ONSvg from "../svgComponents/ONSvg.js";
import OFFSvg from "../svgComponents/OFFSvg.js";
import DisconnectSvg from "../svgComponents/Disconnect.js";
import { downloadLogs, saveConsoles } from "../core/logManager.js";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { GENERAL, INFO } from "../core/Constant.js";

function DeviceComponent({ data, index, onOffFunc, loader, smokeResetFunc }) {
	const associativeDevice = useSelector((state) => state.associativeDevice);
	const navigate = useNavigate();
	//  console.error("onof======================>", data?.a);
	//  var a = { ...data };

	return (
		<>
			<div
				onClick={() => {
					if (data?.connection !== true) {
						var allDeviceIndex = associativeDevice.findIndex(
							(val) => val.serial_no == data.serial_no
						);
						saveConsoles(
							`${INFO} ${GENERAL} user selected index value ===>", ${JSON.stringify(allDeviceIndex)}`
						);
						navigate("/compartment", { state: { device_info: data, index: allDeviceIndex } });
					} else {
						toast.dismiss();
						toast.error("Unable to Connect With Device");
					}
				}}
				className={styles.container}
			>
				{data?.connection == false && (
					<div className={styles.disconnectContainer}>
						<div>
							<DisconnectSvg />
						</div>
						<div className={styles.disconnectedText}>Disconnected</div>
					</div>
				)}

				<div
					className={styles.deviceBox1}
					style={{ opacity: data?.connection == true ? 1 : 0.25 }}
				>
					<div className={styles.titleContainer}>{data?.name}</div>
					<div className={styles.bodyContainer}>
						<div className={styles.roomNameContainer}>Room Temp</div>
						<div className={styles.svgContanier}>
							<div className={styles.boxContainer1}>
								<div className={styles.subBoxContainer}>
									<div className={styles.subBoxContainer1}>{data?.voltage}</div>
									<div className={styles.subBoxContainer2}>Voltage</div>
									<div className={styles.subBoxContainer3}>
										<VoltageSvg />
									</div>
								</div>
								<div className={styles.subBoxContainer}>
									<div className={styles.subBoxContainer1}>{data?.current}</div>
									<div className={styles.subBoxContainer2}>Current</div>
									<div className={styles.subBoxContainer3}>
										<CurentSvg />
									</div>
								</div>
								<div className={styles.subBoxContainer}>
									<div className={styles.subBoxContainer1}>{data?.power}</div>
									<div className={styles.subBoxContainer2}>Power</div>
									<div className={styles.subBoxContainer3}>
										<PowerSvg />
									</div>
								</div>
							</div>
							<div className={styles.boxContainer2}>
								<div>
									<TemperatureSvg temp={data?.temp} width={0.08} />
								</div>
								<div
									style={{
										cursor: "pointer",
										//   background: "red",
										width: "100%",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										height: "100%",
									}}
									onClick={(e) => {
										e.stopPropagation();
										onOffFunc(index);
									}}
								>
									{data?.onOffStatus == false ? (
										<OFFSvg loaderState={loader == index ? true : false} />
									) : (
										<ONSvg loaderState={loader == index ? true : false} />
									)}
								</div>
							</div>
							<div className={styles.boxContainer3}>
								<div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.smokeDetector == true ? "red" : "#5B5B5B" }}
									>
										Smoke
									</div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.smokeDetector == true ? "red" : "#5B5B5B" }}
									>
										Alert
									</div>
								</div>
								<div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.temp > 50 && !data?.temp == 255 ? "red" : "#5B5B5B" }}
									>
										High
									</div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.temp > 50 && !data?.temp == 255 ? "red" : "#5B5B5B" }}
									>
										Temp
									</div>
								</div>
								<div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.voltage > data?.high_volt_thrsh ? "red" : "#5B5B5B" }}
									>
										High
									</div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.voltage > data?.high_volt_thrsh ? "red" : "#5B5B5B" }}
									>
										Voltage
									</div>
								</div>
								<div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.voltage < data?.low_volt_thrs ? "red" : "#5B5B5B" }}
									>
										Low
									</div>
									<div
										className={styles.errorTextStyle}
										style={{ color: data?.voltage < data?.low_volt_thrs ? "red" : "#5B5B5B" }}
									>
										Voltage
									</div>
								</div>
							</div>
						</div>
					</div>
					{data.smokeDetector == false ? (
						<div className={`${styles.alertContainer}`}>{""}</div>
					) : (
						<div className={`${styles.alertContainer} ${styles.blinkingRow}`}>
							<div> Alert! Smoke Detected</div>
							<div
								onClick={(e) => {
									e.stopPropagation();
									smokeResetFunc(index);
								}}
								className={styles.smokeReset}
							>
								RESET
							</div>
						</div>
					)}
				</div>
			</div>
		</>
	);
}

export default DeviceComponent;
