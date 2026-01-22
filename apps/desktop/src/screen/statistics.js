import React, { useEffect, useState, useCallback } from "react";
import styles from "../styles/statistics.module.css";
import LineGraph from "../components/LineGraph.js";
import Thunder from "../svgComponents/Thunder.js";
import IncreaseArrow from "../svgComponents/IncreaseArrow.js";
import { analyticsPostApiCall, postApiCall } from "../auth/Api.js";
import background from "../assets/svg/background.svg";

import {
	AlldailyAnalytics,
	AllmonthAnalytics,
	AllweeklyAnalytics,
	convertWatts,
	dailyAnalytics,
	monthAnalytics,
	weeklyAnalytics,
} from "../core/analyticsCalculation.js";
import { use } from "react";
import DecreaseArrow from "../svgComponents/DecreaseArrow.js";
import DownArrowFillIcon from "../svgComponents/DownArrow.js";
import {
	allDeviceUpdate,
	energyDerviceConfigFunc,
	energySavingModeUpdateFunc,
	instantOnOffstatusUpdate,
	periodicDataUpdate,
	scheduleUpdateFromDevice,
	setConnectionUpdate,
	socketconnectionfunction,
	userControlParamsUpdate,
} from "../core/homeFunctionality.js";
import { createNotify, Device_power_on } from "../core/listener.js";
import eventEmitter from "../store/eventemitter.js";
import { saveConsoles } from "../core/logManager.js";
import { ANALYTICS, DEVICEABBREVAATION, ERROR, INFO } from "../core/Constant.js";
import LoaderComponent from "../components/LoaderComponent.js";
import toast from "react-hot-toast";
import DropdownDevices from "../components/DropdownDevices.js";
import { IoChevronBack } from "react-icons/io5/index.js";
import { useLocation, useNavigate } from "react-router-dom";

function Statistics() {
	const navigate = useNavigate();
	const options = ["Last 30 days", "Last 5 weeks", "Last 12 months"];

	const screen = localStorage.getItem("View") || "multi";

	const [selected, setSelected] = useState("daily");
	const [isOpen, setIsOpen] = useState(false);
	const [loading, setLoading] = useState(false);
	const [statisticsData, setStatisticsData] = useState([]);
	const [totalConsumption, setTotalConsumption] = useState("");
	const [lastUsedPercentage, setLastUsedPercentage] = useState("");
	const [selectedDevice, setSelectedDevice] = useState("smaZer");

	const handleChange = (event) => {
		const selectedValue = event.target.value;
		setSelectedDevice(selectedValue);
		getStatisticsApi(DEVICEABBREVAATION[selectedValue] || "");
	};

	const handleSelect = (option) => {
		setSelected(option);
		setIsOpen(false);
		getStatisticsApi(DEVICEABBREVAATION[selectedDevice] || "");
	};
	const getLatestState = async () => {
		return new Promise((resolve) => {
			let temp = "";
			setSelected((nextState) => {
				temp = nextState;
				resolve(temp);
				return nextState;
			});
		});
	};
	const getStatisticsApi = async (deviceType) => {
		if (!deviceType) return;

		toast.dismiss();
		setLoading(true);

		try {
			var data = await getLatestState();

			saveConsoles(
				`${INFO} ${ANALYTICS} getStatisticsApi function called ${JSON.stringify(data)}`
			);

			var payload = {
				type: data,
				timeStamp: Math.round(new Date() / 1000),
				limit: data === "daily" ? 30 : data === "week" ? 5 : 12,
			};

			let productType = screen === "multi" ? deviceType : "spl";
			console.error("splaaaaaaaaaaaaaaaa", productType);

			const response = await analyticsPostApiCall(payload, `${productType}/product_wise_session`);

			// Check if response is already parsed
			var temp = typeof response === "string" ? JSON.parse(response) : response;
			const totalConsumption = temp?.TotalConsumption;
			console.error("totalconsumption//......", totalConsumption);
			setLoading(false);

			if (temp.status === "success") {
				console.log(productType, "deviceName");
				console.error(response, "analyticsResponse");

				var modifiedData;

				const hasData = temp.Consumption.some((point) => point.y > 0);

				if (hasData) {
					try {
						if (data === "daily") {
							modifiedData = await AlldailyAnalytics(temp.Consumption);
						} else if (data === "week") {
							modifiedData = await AllweeklyAnalytics(temp.Consumption);
						} else if (data === "month") {
							modifiedData = await AllmonthAnalytics(temp.Consumption);
						}

						console.log("Modified data:", modifiedData); // DEBUG LOG
					} catch (transformError) {
						console.error("Error in Statistics transformation:", transformError);
						saveConsoles(
							`${ERROR} ${ANALYTICS} Statistics transformation ERROR: ${transformError.message || transformError.toString()}`
						);
						throw transformError;
					}
				} else {
					setStatisticsData([]);
				}

				saveConsoles(
					`${INFO} ${ANALYTICS} getStatisticsApi response after modified : ${JSON.stringify(
						modifiedData
					)}`
				);

				// Validate modifiedData exists and has data
				if (!modifiedData || !Array.isArray(modifiedData) || modifiedData.length === 0) {
					console.warn("Modified data is empty or invalid:", modifiedData);
					setStatisticsData([]);
					setLastUsedPercentage(temp.percentage || 0);
					setTotalConsumption(0);
					return;
				}

				// Validate modifiedData[0] exists
				if (!modifiedData[0]) {
					console.warn("modifiedData[0] is undefined");
					setStatisticsData([]);
					setLastUsedPercentage(temp.percentage || 0);
					setTotalConsumption(0);
					return;
				}

				var wattConvertion = convertWatts(totalConsumption);
				setStatisticsData(modifiedData);
				setLastUsedPercentage(temp.percentage);
				setTotalConsumption(wattConvertion);
			}
		} catch (error) {
			setLoading(false);

			// Proper error logging
			console.error("Full error:", error);
			console.error("Error name:", error.name);
			console.error("Error message:", error.message);
			console.error("Error stack:", error.stack);

			toast.error("Network Error!, Please change the network connection");

			// Log the actual error message, not stringified object
			saveConsoles(
				`${ERROR} ${ANALYTICS} getStatisticsApi response ERROR : ${
					error.message || error.toString() || "Unknown error"
				} | Stack: ${error.stack || "No stack trace"}`
			);
		}
	};
	const setConnectionFunc = useCallback(async (data) => {
		await setConnectionUpdate(data);
	}, []);

	const instantOnOffstatusFunc = useCallback(async (data) => {
		await instantOnOffstatusUpdate(data);
	}, []);

	const allDevicesFunc = useCallback(async (data) => {
		allDeviceUpdate(data);
	}, []);

	const Energy_Saving_Update_Func = async (data) => {
		await energySavingModeUpdateFunc(data);
	};

	const energy_drive_config_update = async (data) => {
		await energyDerviceConfigFunc(data);
	};

	const user_control_params_update = async (data) => {
		await userControlParamsUpdate(data);
	};
	useEffect(() => {
		getStatisticsApi(DEVICEABBREVAATION["smaZer"]);

		eventEmitter.on("setConnection", socketconnectionfunction);
		eventEmitter.on("instantonoffstatus", instantOnOffstatusFunc);

		eventEmitter.on("user_control_params_update", user_control_params_update);
		// eventEmitter.on("periodic_data_update", periodicDataUpdate);

		eventEmitter.on("currentDeviceStatus", createNotify);
		eventEmitter.on("DevicePowerOn", Device_power_on);

		eventEmitter.on("alldeviceUpdate", allDevicesFunc);

		eventEmitter.on("energy_drive_config", energy_drive_config_update);

		eventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
		return () => {
			eventEmitter.off("setConnection", setConnectionFunc);
			eventEmitter.off("instantonoffstatus", instantOnOffstatusFunc);
			eventEmitter.off("user_control_params_update", user_control_params_update);
			// eventEmitter.off("periodic_data_update", periodicDataUpdate);

			eventEmitter.off("currentDeviceStatus", createNotify);
			eventEmitter.off("DevicePowerOn", Device_power_on);

			eventEmitter.off("alldeviceUpdate", allDevicesFunc);

			eventEmitter.off("energy_drive_config", energy_drive_config_update);

			eventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
		};
	}, []);
	return (
		<div className={styles.fullScreen} style={{ backgroundImage: `url(${background})` }}>
			{loading ? (
				<div
					style={{
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						height: "100vh",
					}}
				>
					<LoaderComponent text={true} />
				</div>
			) : (
				<>
					<div className={styles.headerContainer}>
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
						<div className={styles.headerText}>Overall Statistics</div>
					</div>

					<div className={styles.bodyContainer}>
						<div
							style={{
								width: "83%",
								display: "flex",
								justifyContent: "flex-end",
								alignItems: "center",
							}}
						>
							{screen === "multi" ? (
								<div className={styles.productsDropdown}>
									<select
										className={styles.deviceDropdown}
										value={selectedDevice}
										onChange={handleChange}
									>
										<option value="smaZer" className={styles.dropdownValue}>
											Smazer
										</option>
										<option value="sZephyr" className={styles.dropdownValue}>
											Szephyr
										</option>
										<option value="smAmpMax" className={styles.dropdownValue}>
											SmAmp Max
										</option>
									</select>
								</div>
							) : (
								<></>
							)}
						</div>
						<div className={styles.buttonContainer}>
							<div className={styles.buttonContainer1}>
								<div className={styles.buttonNameContainer}>
									<Thunder />
									ENERGY CONSUMED
								</div>
								<div className={styles.buttonValueContainer}>{totalConsumption}</div>
								<div className={styles.buttonUsedContainer}>
									<div
										style={{
											color: "#FFD401",
											fontFamily: "SF Pro Regular",
											fontSize: "0.8vw",
										}}
									>
										{lastUsedPercentage < 0 ? (
											<>
												<DecreaseArrow /> {Math.abs(lastUsedPercentage)}%
											</>
										) : (
											<>
												<IncreaseArrow /> {lastUsedPercentage}%
											</>
										)}
									</div>
									<div
										style={{
											color: "rgba(255, 255, 255, 0.7)",
											paddingLeft: "1%",
											fontFamily: "SF Pro Regular",
											fontSize: "0.8vw",
										}}
									>
										{selected == "daily"
											? "vs Last day"
											: selected == "week"
												? "vs Last week"
												: "vs Last month"}
									</div>
								</div>
							</div>
							<div>
								<div className={styles.productsDropdown}>
									<select
										className={styles.deviceDropdown}
										onChange={(e) => handleSelect(e.target.value)}
										value={selected}
									>
										<option
											value="daily"
											className={styles.dropdownValue}
											style={{ border: "2px solid red" }}
										>
											Last 30 days
										</option>
										<option value="week" className={styles.dropdownValue}>
											Last 5 weeks
										</option>
										<option value="month" className={styles.dropdownValue}>
											Last 12 months
										</option>
									</select>
								</div>
							</div>
						</div>
						<div className={styles.graphyContainer}>
							<div className={styles.graphBox}>
								<LineGraph statisticsData={statisticsData} type={selected} />
							</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
}

export default Statistics;
