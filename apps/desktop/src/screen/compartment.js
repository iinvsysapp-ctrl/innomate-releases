import smazer from "../assets/svg/smazer.png";
import szephyr from "../assets/svg/szephyr_imge.png";
import smampmax from "../assets/svg/smamp_max_img.png";
import vidhyuraksha from "../assets/svg/vidhyuraksha_img.png";
import "../styles/Compartment.css";
import { MdOutlineArrowBackIosNew } from "react-icons/md/index.js";
import background from "../assets/svg/background.svg";
import voltageSvg from "../assets/svg/voltage.svg";
import currentSvg from "../assets/svg/current.svg";
import analyticsBg from "../assets/svg/analyticsbg.svg";
import powerSvg from "../assets/svg/power.svg";

import BarChartComponent, {
	convertSecondsToHM,
	convertWatts,
} from "../components/BarChart.js";
import temperatureSvg from "../assets/svg/temperature.svg";

import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { analyticsPostApiCall, getApiCall, postApiCall } from "../auth/Api.js";
import {
	dailyAnalytics,
	monthAnalytics,
	weeklyAnalytics,
} from "../core/analyticsCalculation.js";
import {
	allDeviceUpdate,
	associateDeviceUpdate,
	energyDerviceConfigFunc,
	energySavingModeUpdateFunc,
	geyserSessionUpdate,
	instantOnOffstatusUpdate,
	offline_index_sync_wait,
	periodicDataUpdate,
	setConnectionUpdate,
	setON,
	userControlParamsUpdate,
} from "../core/homeFunctionality.js";
import Scheduler_Component from "../components/Scheduler_Component.js";
import DeviceNameEdit from "../components/DeviceNameEdit.js";
import { DIALOGS, Energy_Saving_Config, INFO, SCHEDULER } from "../core/Constant.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import {
	auto_OnOff_Temperature,
	Energy_Configuration_Feature,
	Energy_driver_Config_Data,
	queryAlaram,
} from "../helper/commonfunction/functionjson.js";
import { useDispatch, useSelector } from "react-redux";
import { setLatestTimeStamp } from "../helper/pojoFile/common_pojo.js";
import toast from "react-hot-toast";
import eventEmitter from "../store/eventemitter.js";
import { Device_power_on } from "../core/listener.js";

import { saveConsoles } from "../core/logManager.js";

import VoltageAlert from "../components/voltageAlert.js";
import SvgButton from "../svgComponents/SvgButton.js";
import EditIconSVG from "../assets/svg/EditIconSVG.js";
import Accordian_Component from "../components/Accordian.js";
import DeviceConfigComponent from "../components/DeviceConfigComponent.js";
import Stepper from "../components/StepperComponent.js";
import { disableAllSchedules, isAnyScheduleEnabled } from "../core/scheduleOperation.js";
import DialogService from "../components/PopUpComponent/popUpClass.js";
import Schedule_SettigsTab from "../components/Schedule_SettigsTab.js";
import { store } from "@packages/shared";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";
import { setAssociativeDevice } from "@packages/shared/src/redux/slice/associativeDevice_slice.js";

const productImages = {
	0: smampmax,
	1: smazer,
	6: szephyr,
	7: vidhyuraksha,
};

const DEVICEABBREVAATION = {
	1: "smz",
	6: "sac",
	0: "max",
	7: "msp",
};

const Compartment = () => {
	const [activeTab, setActiveTab] = useState("energy");
	const [tabSection, setTabSection] = useState("tab1");
	const navigate = useNavigate();
	const location = useLocation();
	const { device_info, index, serialNumber } = location.state || {};
	const connection = useSelector(
		(state) => state.deviceStatus_state.connection[serialNumber]?.connection,
	);
	const associativeDevice = useSelector((state) => state.deviceDetails_state.associativeDevice);
	const [associativeDevices, setAssociativeDevices] = useState(associativeDevice);

	const associative_device = associativeDevice[index];
	const child = device_info?.device_details?.locationPath || [];

	const [analyticDataType, setAnalyticDataType] = useState({
		Consumption: {
			type: "daily",
			data: [],
			total: 0,
			loader: false,
		},
		Duration: { type: "daily", data: [], total: 0, loader: false },
		WaterConsumption: { type: "daily", data: [], total: 0, loader: false },
		WaterDuration: { type: "daily", data: [], total: 0, loader: false },
	});
	const [isOpen, setIsOpen] = useState(false);
	const [deviceSettings, setDeviceSettings] = useState(0);
	const [submitLocation, setSubmitLocation] = useState(false);
	const [onOffloader, setOnOffLoader] = useState(false);
	const [allSchedules, setAllSchedule] = useState([]);

	const [totalWater, setTotalWater] = useState();
	const [totalWaterDuration, setTotalWaterDuration] = useState();
	const [totalEnergyConsumption, setTotalEnergyConsumption] = useState();
	const [totalEnergyDuration, setTotalEnergyDuration] = useState();
	const devicePeriodic = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serialNumber]?.[1],
	);
	const onOffState = useSelector(
		(state) => state.deviceStatus_state.onOffState[serialNumber]?.[1],
	);
	const SettingsData = useSelector((state) => state.settings_state.settings_data[serialNumber]);
	console.error("settings dataaaaaa", SettingsData);
	const firmwareData = useSelector(
		(state) => state.firmware_state.firmware_details[serialNumber],
	);

	const loaderFunc = () => {
		setOnOffLoader(false);
	};
	const [title, setTitle] = useState([]);
	const user_id = useSelector((state) => state.user_state.user_id);

	useEffect(() => {
		const totalDuration = analyticDataType.Duration.data.reduce((sum, item) => sum + item.y, 0);

		console.log("Total of all y values:", totalDuration);
		setTotalEnergyDuration(totalDuration);
	}, [analyticDataType]);

	useEffect(() => {
		if (!device_info?.device_details?.location) return;

		fetchLocations();
		// fetchHierarchy();
	}, []);

	const fetchLocations = async () => {
		try {
			const res = await getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`);

			const locations = res.body.locations || [];
			console.log("Initial titles:", res.body);

			setTitle(locations);
		} catch (err) {
			console.log("Error fetching locations:", err);
		}
	};

	const handleOnOffClick = () => {
		if (connection) {
			setOnOffLoader(true);
			setON(0, serialNumber, 1);

			// Check connection status every second
			const interval = setInterval(() => {
				if (!connection) {
					setOnOffLoader(false); // Stop loader if device disconnects
					clearInterval(interval);
				}
			}, 1000);
		} else {
			toast.dismiss();
			console.error("1111111");

			toast.error("Unable to Connect With Device");
			setOnOffLoader(false);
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

	const queryschedule = async () => {
		const encode_info = await queryAlaram();
		sendMessage(encode_info.frame, serialNumber);
	};

	const handleScheduleUpdate = (updatedSchedules) => {
		setAllSchedule(updatedSchedules);
	};

	useEffect(() => {
		eventEmitter.on("loaderCallFunc", loaderFunc);
		eventEmitter.on("instantonoffstatus", instantOnOffstatusFunc);
		eventEmitter.on("DevicePowerOn", Device_power_on);
		eventEmitter.on("setConnection", setConnectionFunc);
		// eventEmitter.on("Schedule_data_setup", scheduleUpdateFromDevice);
		eventEmitter.on("user_control_params_update", user_control_params_update);
		eventEmitter.on("periodic_data_update", periodicDataUpdate);
		eventEmitter.on("geyserSession", geyserSessionUpdate);
		eventEmitter.on("offline_info_json", offline_index_sync_wait);
		eventEmitter.on("alldeviceUpdate", allDevicesFunc);
		eventEmitter.on("energy_drive_config", energy_drive_config_update);
		eventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
		queryschedule();
		return () => {
			eventEmitter.off("loaderCallFunc", loaderFunc);
			eventEmitter.off("instantonoffstatus", instantOnOffstatusFunc);
			eventEmitter.off("DevicePowerOn", Device_power_on);
			eventEmitter.on("setConnection", setConnectionFunc);
			// eventEmitter.off("Schedule_data_setup", scheduleUpdateFromDevice);
			eventEmitter.off("user_control_params_update", user_control_params_update);
			eventEmitter.off("periodic_data_update", periodicDataUpdate);
			eventEmitter.off("alldeviceUpdate", allDevicesFunc);
			eventEmitter.off("geyserSession", geyserSessionUpdate);
			eventEmitter.off("energy_drive_config", energy_drive_config_update);
			eventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
		};
	}, []);

	const handleClick = async () => {
		if (activeTab !== "water") {
			setActiveTab("water");
			fetchWaterData();
			fetchWaterDurationData();
		}
	};

	const fetchWaterData = async () => {
		setAnalyticDataType((prev) => ({
			...prev,
			WaterConsumption: {
				...prev.WaterConsumption,
				loader: true,
			},
		}));

		try {
			let payload = {
				type: analyticDataType.WaterConsumption.type, // 🔹 Use WaterConsumption type
				device_Id: device_info._id,
				timeStamp: Math.round(new Date() / 1000),
				limit:
					analyticDataType.WaterConsumption.type === "daily"
						? 30
						: analyticDataType.WaterConsumption.type === "week"
							? 7
							: 12,
			};

			const response = await analyticsPostApiCall(payload, `smz/water_session_data`);
			var res = response ? JSON.parse(response) : response;
			if (res.status === "success") {
				console.log(res, "Water Session Data Response");
				setTotalWater(res.TotalConsumption);
				const waterConsumedData =
					analyticDataType.WaterConsumption.type === "daily"
						? await dailyAnalytics(res.Consumption)
						: analyticDataType.WaterConsumption.type === "week"
							? await weeklyAnalytics(res.Consumption)
							: await monthAnalytics(res.Consumption);

				setAnalyticDataType((prev) => ({
					...prev,
					WaterConsumption: {
						...prev.WaterConsumption,
						data: waterConsumedData.reverse(),
						total: convertWatts(res.TotalConsumption) || 0,
						loader: false,
					},
				}));
			} else {
				setAnalyticDataType((prev) => ({
					...prev,
					WaterConsumption: { ...prev.WaterConsumption, loader: false },
				}));
			}
		} catch (error) {
			console.error("Error fetching Water Data", error);
			setAnalyticDataType((prev) => ({
				...prev,
				WaterConsumption: { ...prev.WaterConsumption, loader: false },
			}));
		}
	};

	const fetchWaterDurationData = async () => {
		console.error("water duration api calling ");
		setAnalyticDataType((prev) => ({
			...prev,
			Duration: { ...prev.Duration, loader: true },
		}));

		try {
			let payload = {
				type: analyticDataType.WaterDuration.type,
				device_Id: device_info._id,
				timeStamp: Math.round(new Date() / 1000),
				limit:
					analyticDataType.WaterDuration.type === "daily"
						? 30
						: analyticDataType.WaterDuration.type === "week"
							? 7
							: 12,
			};

			const response = await analyticsPostApiCall(payload, `smz/water_session_data`);
			var res = response ? JSON.parse(response) : response;
			if (res.status === "success") {
				setTotalWaterDuration(res.TotalDuration);
				const durationData =
					analyticDataType.WaterDuration.type === "daily"
						? await dailyAnalytics(res.Duration)
						: analyticDataType.WaterDuration.type === "week"
							? await weeklyAnalytics(res.Duration)
							: monthAnalytics(res.Duration);

				setAnalyticDataType((prev) => ({
					...prev,
					WaterDuration: {
						...prev.WaterDuration,
						data: durationData.reverse(),
						total: convertSecondsToHM(res.TotalDuration) || 0,
						loader: false,
					},
				}));
			} else {
				setAnalyticDataType((prev) => ({
					...prev,
					WaterDuration: { ...prev.WaterDuration, loader: false },
				}));
			}
		} catch (error) {
			console.error("Error fetching WaterDuration Data", error);
			setAnalyticDataType((prev) => ({
				...prev,
				WaterDuration: { ...prev.WaterDuration, loader: false },
			}));
		}
	};

	const handleEnergyClick = () => {
		if (activeTab !== "energy") {
			setActiveTab("energy");
			fetchEnergyData();
			fetchDurationData();
		}
	};
	const showConfirmDialog = ({ title, desc, onConfirm }) => {
		DialogService.show({
			model: 3,
			title,
			desc,
			but1Text: "No",
			but2Text: "Yes",
			but1Func: () => {},
			but2Func: onConfirm,
		});
	};
	const condition_Handler = async (inputData) => {
		const isEnabled_Schedule = await isAnyScheduleEnabled(associative_device?.serial_no);
		let settings = {
			[1]: {},
		};
		let deviceData = {};
		if (
			inputData?.toggleState == true &&
			isEnabled_Schedule &&
			associative_device.energy_config_mode != 0
		) {
			return showConfirmDialog({
				...DIALOGS.BOTH_ENABLED_WARNING,
				onConfirm: async () => {
					if (connection) {
						const serial_no = associative_device?.serial_no;

						await disableAllSchedules(serial_no);
						let final_update_Value = Energy_Saving_Config.E_Default;

						let modified_data = {
							auto_onoff_enable: Number(inputData?.toggleState),
							sch_ovr_auto_onoff: SettingsData?.sch_ovr_auto_onoff || 0,
							high_temp_thrs: Number(inputData?.autoOn),
							low_temp_thrs: Number(inputData?.autoOff),
						};
						settings = {
							...SettingsData,
							modified_data,
						};

						deviceData = {
							serial_no: serialNumber,
							settings: settings,
						};

						store.dispatch(updateDeviceSettings(deviceData));

						var energy_config_data = {
							serial_no: serial_no,
							energy_config_mode: final_update_Value?.energy_config_mode,
							initial_dur: final_update_Value?.initial_dur,
							rly_off_dur: final_update_Value?.rly_off_dur,
							rly_on_dur: final_update_Value?.rly_on_dur,
							low_tmp: final_update_Value?.low_tmp,
							high_tmp: final_update_Value?.high_tmp,
						};
						var { energy_frame } = await Energy_Configuration_Feature(energy_config_data);
						var { frame, trancact, data } = await auto_OnOff_Temperature(modified_data);
						await sendMessage(energy_frame, serial_no);
						await sendMessage(frame, serial_no, undefined, undefined, undefined, 48, trancact, data);
						toast.success("Data updated successfully");
					}
				},
			});
		}
		if (inputData?.toggleState == true && isEnabled_Schedule) {
			return showConfirmDialog({
				...DIALOGS.SCHEDULE_WARNING,
				onConfirm: async () => {
					const serial_no = associative_device?.serial_no;

					await disableAllSchedules(serial_no);
					if (connection) {
						let modified_data = {
							auto_onoff_enable: Number(inputData?.toggleState),
							sch_ovr_auto_onoff: SettingsData?.sch_ovr_auto_onoff || 0,
							high_temp_thrs: Number(inputData?.autoOn),
							low_temp_thrs: Number(inputData?.autoOff),
						};
						settings = {
							...SettingsData,
							modified_data,
						};

						deviceData = {
							serial_no: serialNumber,
							settings: settings,
						};

						store.dispatch(updateDeviceSettings(deviceData));

						var { frame, trancact, data } = await auto_OnOff_Temperature(modified_data);
						await sendMessage(
							frame,
							serialNumber,
							undefined,
							undefined,
							undefined,
							48,
							trancact,
							data,
						);
						toast.success("Data updated successfully");
					}
				},
			});
		} else if (inputData?.toggleState == true && associative_device.energy_config_mode != 0) {
			return showConfirmDialog({
				...DIALOGS.ENERGY_SAVING_WARNING,
				onConfirm: async () => {
					if (connection) {
						let final_update_Value = Energy_Saving_Config.E_Default;

						let modified_data = {
							auto_onoff_enable: Number(inputData?.toggleState),
							sch_ovr_auto_onoff: SettingsData?.sch_ovr_auto_onoff || 0,
							high_temp_thrs: Number(inputData?.autoOn),
							low_temp_thrs: Number(inputData?.autoOff),
						};

						settings = {
							...SettingsData,
							modified_data,
						};
						deviceData = {
							serial_no: serialNumber,
							settings: settings,
						};
						store.dispatch(updateDeviceSettings(deviceData));

						var energy_config_data = {
							serial_no: serialNumber,
							energy_config_mode: final_update_Value?.energy_config_mode,
							initial_dur: final_update_Value?.initial_dur,
							rly_off_dur: final_update_Value?.rly_off_dur,
							rly_on_dur: final_update_Value?.rly_on_dur,
							low_tmp: final_update_Value?.low_tmp,
							high_tmp: final_update_Value?.high_tmp,
						};

						var { energy_frame } = await Energy_Configuration_Feature(energy_config_data);
						var { frame, trancact, data } = await auto_OnOff_Temperature(modified_data);

						await sendMessage(energy_frame, serialNumber);
						await sendMessage(
							frame,
							serialNumber,
							undefined,
							undefined,
							undefined,
							48,
							trancact,
							data,
						);
						toast.success("Data updated successfully");
					}
				},
			});
		} else {
			if (connection) {
				let modified_data = {
					auto_onoff_enable: Number(inputData?.toggleState),
					sch_ovr_auto_onoff: SettingsData?.sch_ovr_auto_onoff || 0,
					high_temp_thrs: Number(inputData?.autoOn),
					low_temp_thrs: Number(inputData?.autoOff),
				};
				settings = {
					...SettingsData,
					modified_data,
				};

				deviceData = {
					serial_no: serialNumber,
					settings: settings,
				};

				store.dispatch(updateDeviceSettings(deviceData));

				var { frame, trancact, data } = await auto_OnOff_Temperature(modified_data);
				await sendMessage(
					frame,
					serialNumber,
					undefined,
					undefined,
					undefined,
					48,
					trancact,
					data,
				);
				toast.success("Data updated successfully");
			}
		}
	};

	const handleDeviceStateUpdate = async (value, id) => {
		console.log("value submitted", value, id);
		let updated_assoc = { ...associative_device };
		let settings = {};
		let deviceData = {};
		switch (id) {
			case 1:
				try {
					updated_assoc.name = value;
					let payload = {
						serial_no: associative_device?.serial_no,
						name: value,
						device_details: {
							...associative_device?.device_details,
						},
					};

					const response = await postApiCall(payload, "web/devices/deviceDetials");
					if (response?.body.status == "success") {
						await associateDeviceUpdate(updated_assoc);
						toast.success("Device name updated successfully");
					} else {
						toast.error("Something went wrong!");
					}
				} catch (e) {
					console.error(e, "error");
				}
				break;
			case 2:
				var data = {
					low_volt_thrs: Number(value?.value),
					high_volt_thrsh: SettingsData?.high_volt_thrsh,
					enable_low_volt: Number(value?.toggleState), //0- disable 1-enable
					enable_high_volt: Number(SettingsData?.enable_high_volt),
				};
				settings = {
					...SettingsData,
					...data,
				};
				deviceData = {
					serial_no: serialNumber,
					settings: settings,
				};
				store.dispatch(updateDeviceSettings(deviceData));
				var { frame, trancact, data } = await Energy_driver_Config_Data(data);
				await sendMessage(
					frame,
					serialNumber,
					undefined,
					undefined,
					undefined,
					61,
					trancact,
					data,
				);
				toast.success("Data updated successfully");
				break;
			case 3:
				var data = {
					low_volt_thrs: SettingsData?.low_volt_thrs,
					high_volt_thrsh: Number(value?.value),
					enable_low_volt: Number(SettingsData?.enable_low_volt), //0- disable 1-enable
					enable_high_volt: Number(value?.toggleState),
				};
				settings = {
					...SettingsData,
					...data,
				};
				deviceData = {
					serial_no: serialNumber,
					settings: settings,
				};
				store.dispatch(updateDeviceSettings(deviceData));
				var { frame, trancact } = await Energy_driver_Config_Data(data);
				await sendMessage(frame, serialNumber, undefined, undefined, undefined, 61);
				toast.success("Data updated successfully");

				break;
			case 4:
				let final_update_Value = 0;
				console.error("valueeeeee", value);
				if (value?.toggleState) {
					if (value?.value == 0) {
						final_update_Value = Energy_Saving_Config.E_Default;
					} else if (value?.value == 1) {
						final_update_Value = Energy_Saving_Config.E_Mode1;
					} else if (value?.value == 2) {
						final_update_Value = Energy_Saving_Config.E_Mode2;
					} else if (value?.value == 3) {
						final_update_Value = Energy_Saving_Config.E_Mode3;
					} else {
					}
				} else {
					final_update_Value = Energy_Saving_Config.E_Default;
				}
				settings = {
					...SettingsData,
					energy_config_mode: value?.value,
				};
				deviceData = {
					serial_no: serialNumber,
					settings: settings,
				};

				store.dispatch(updateDeviceSettings(deviceData));
				var data = {
					serial_no: serialNumber,
					energy_config_mode: final_update_Value?.energy_config_mode,
					initial_dur: final_update_Value?.initial_dur,
					rly_off_dur: final_update_Value?.rly_off_dur,
					rly_on_dur: final_update_Value?.rly_on_dur,
					low_tmp: final_update_Value?.low_tmp,
					high_tmp: final_update_Value?.high_tmp,
				};
				var { frame } = await Energy_Configuration_Feature(data);
				await sendMessage(frame, serialNumber);
				toast.success("Data updated successfully");
				break;
			case 5:
				await condition_Handler(value);

				break;

			default:
				break;
		}
	};

	const hasValidConsumption = (data) =>
		Array.isArray(data) && data.some((item) => item.y && item.y !== 0);
	const fetchEnergyData = async () => {
		setAnalyticDataType((prev) => ({
			...prev,
			Consumption: { ...prev.Consumption, loader: true },
		}));

		try {
			let payload = {
				type: analyticDataType.Consumption.type,
				device_Id: device_info._id,
				timeStamp: Math.round(new Date() / 1000),
				limit:
					analyticDataType.Consumption.type === "daily"
						? 30
						: analyticDataType.Consumption.type === "week"
							? 7
							: 12,
			};

			const response = await analyticsPostApiCall(
				payload,
				`${DEVICEABBREVAATION[device_info?.product_Id]}/get_session_data`,
			);
			let res = JSON.parse(response);

			if (res.status === "success") {
				console.log(res, "Consumption Data Response");

				setLatestTimeStamp(res.latestTimeStamp);
				const data = {
					serialNo: associativeDevices[index]?.serial_no,
					instantUpdate: true,
				};
				await offline_index_sync_wait(data);

				setTotalEnergyConsumption(res.TotalConsumption);

				const energyConsumedData =
					analyticDataType.Consumption.type === "daily"
						? await dailyAnalytics(res.Consumption)
						: analyticDataType.Consumption.type === "week"
							? await weeklyAnalytics(res.Consumption)
							: await monthAnalytics(res.Consumption);
				const finalData = hasValidConsumption(energyConsumedData) ? energyConsumedData : [];
				setAnalyticDataType((prev) => ({
					...prev,
					Consumption: {
						...prev.Consumption,
						data: finalData,
						total: convertWatts(res.TotalConsumption) || 0,
						loader: false,
					},
				}));
			} else {
				setAnalyticDataType((prev) => ({
					...prev,
					Consumption: { ...prev.Consumption, loader: false },
				}));
			}
		} catch (error) {
			console.error("Error fetching Consumption Data", error);
			setAnalyticDataType((prev) => ({
				...prev,
				Consumption: { ...prev.Consumption, loader: false },
			}));
		}
	};

	const fetchDurationData = async () => {
		setAnalyticDataType((prev) => ({
			...prev,
			Duration: { ...prev.Duration, loader: true },
		}));

		try {
			let payload = {
				type: analyticDataType.Duration.type,
				device_Id: device_info._id,
				timeStamp: Math.round(new Date() / 1000),
				limit:
					analyticDataType.Duration.type === "daily"
						? 30
						: analyticDataType.Duration.type === "week"
							? 7
							: 12,
			};

			console.log("Fetching Duration Data:", payload);

			const response = await analyticsPostApiCall(
				payload,
				`${DEVICEABBREVAATION[device_info?.product_Id]}/get_session_data`,
			);
			var res = response ? JSON.parse(response) : response;

			if (res.status === "success") {
				console.log(res, "Duration Data Response");

				const durationData =
					analyticDataType.Duration.type === "daily"
						? await dailyAnalytics(res.Duration)
						: analyticDataType.Duration.type === "week"
							? await weeklyAnalytics(res.Duration)
							: await monthAnalytics(res.Duration);

				const finalData = hasValidConsumption(durationData) ? durationData : [];

				setAnalyticDataType((prev) => ({
					...prev,
					Duration: {
						...prev.Duration,
						data: finalData,
						total: convertSecondsToHM(res.TotalDuration) || 0,
						loader: false,
					},
				}));
			} else {
				setAnalyticDataType((prev) => ({
					...prev,
					Duration: { ...prev.Duration, loader: false },
				}));
			}
		} catch (error) {
			console.error("Error fetching Duration Data", error);
			setAnalyticDataType((prev) => ({
				...prev,
				Duration: { ...prev.Duration, loader: false },
			}));
		}
	};

	useEffect(() => {
		if (analyticDataType.Consumption?.type) {
			fetchEnergyData();
		}
	}, [analyticDataType.Consumption?.type]);

	useEffect(() => {
		if (analyticDataType.Duration?.type) {
			fetchDurationData();
		}
	}, [analyticDataType.Duration?.type]);

	useEffect(() => {
		if (
			DEVICEABBREVAATION[device_info?.product_Id] === "smz" &&
			analyticDataType.WaterConsumption?.type
		) {
			fetchWaterData();
		}
	}, [analyticDataType.WaterConsumption?.type, device_info?.product_Id]);

	useEffect(() => {
		if (
			DEVICEABBREVAATION[device_info?.product_Id] === "smz" &&
			analyticDataType.WaterDuration?.type
		) {
			fetchWaterDurationData();
		}
	}, [analyticDataType.WaterDuration?.type, device_info?.product_Id]);

	const deviceNameUpdateFunc = async (data) => {
		toast.dismiss();
		let payload1;
		if (data.id == 1) {
			payload1 = {
				serial_no: associativeDevices[index]?.serial_no,
				name: associativeDevices[index]?.name,
				device_details: associativeDevices[index]?.device_details,
				name: data.inputValue,
			};
		} else if (data.id === 2) {
			payload1 = {
				serial_no: associativeDevices[index]?.serial_no,
				name: associativeDevices[index]?.name,
				device_details: {
					location: data,
				},
			};
		} else if (data.id === 3) {
			payload1 = {
				serial_no: associativeDevices[index]?.serial_no,
				name: data.inputValue,
				device_details: {
					location: associativeDevices[index]?.device_details?.location,
				},
			};
		}

		console.log(
			"associaaaaaaaaaaaaaa",
			associativeDevices[index],
			payload1,
			associativeDevices[index]?.device_details,
		);

		const response = await postApiCall(payload1, "web/devices/deviceDetials");
		console.log("temp..............", response);
		const temp = response.body;
		if (temp.status === "success") {
			if (data.id == 1) {
				const associative = [...associativeDevices]; // clone the array
				associative[index].name = data.inputValue;
			} else if (data.id === 2) {
				const associative = [...associativeDevices]; // clone the array

				if (associative[index].device_details) {
					associative[index].device_details.location = data;
				} else {
					associative[index].device_details = { location: data };
				}

				store.dispatch(setAssociativeDevice(associative));
			} else if (data.id === 3) {
				const associative = [...associativeDevices];

				store.dispatch(setAssociativeDevice(associative));
			} else {
				// associativeDevices.name = data.inputValue;
			}

			store.dispatch(setAssociativeDevice(associativeDevices));
			toast.success("Data updated successfully");
		} else {
			if (temp?.message) {
				toast.success(temp?.message);
			}
		}
	};

	const convertOnlyLiters = (value) => {
		return (value / 1000).toFixed(1) + " L";
	};

	const items = [
		{
			title: "High Voltage",
			component: (
				<DeviceConfigComponent
					description={
						"When the voltage increases below the chosen threshold, the device will automatically cut off the supply and turn it back ON when the voltage within the desired operation range."
					}
					note={"Note : Please consult an appropriate technician before modifying this value."}
					toggleDescription={"Enable auto cut off during high voltage"}
					inputDescription={"Note: Input value must be between 231 and 300"}
					minValue={231}
					maxValue={300}
					value={SettingsData?.high_volt_thrsh}
					toggleState={SettingsData?.enable_high_volt}
					deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 3)}
				/>
			),
		},
		{
			title: "Low Voltage",
			component: (
				<DeviceConfigComponent
					description={
						"When the voltage decreases below the chosen threshold, the device will automatically cut off the supply and turn it back ON when the voltage rises above 20 volts from the chosen threshold."
					}
					note={"Note : Please consult an appropriate technician before modifying this value"}
					toggleDescription={"Enable auto cut off during low voltage"}
					inputDescription={"Note : Input value must be between 100 to 200"}
					minValue={100}
					maxValue={200}
					value={SettingsData?.low_volt_thrs || 160}
					toggleState={SettingsData?.enable_low_volt || false}
					deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 2)}
				/>
			),
		},

		DEVICEABBREVAATION[device_info?.product_Id] === "sac"
			? {
					title: "Energy saving mode",
					component: (
						<DeviceConfigComponent
							description={
								"Szephyr helps device save energy without compromising comfort. Select the device operation profile below based on your prefernce. Select mode will be applicable for all schedules."
							}
							note={""}
							toggleDescription={"Enable Energy Saving Mode"}
							inputDescription={""}
							minValue={0}
							maxValue={0}
							value={SettingsData?.energy_config_mode}
							toggleState={Number(SettingsData?.energy_config_mode) > 0 ? true : false}
							deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 4)}
							isEnergySave={true}
						/>
					),
				}
			: null,
		DEVICEABBREVAATION[device_info?.product_Id] === "sac"
			? {
					title: "Temperature Based ON/OFF",
					component: (
						<DeviceConfigComponent
							description={
								"Configuring the Szephyr Auto ON/OFF Temperature limit will update the device with the specified value."
							}
							note={""}
							toggleDescription={"Enable Auto Power ON/OFF"}
							inputDescription={""}
							minValue={0}
							maxValue={0}
							value={{
								high_temp_thrs: SettingsData?.high_temp_thrs,
								low_temp_thrs: SettingsData?.low_temp_thrs,
							}}
							toggleState={SettingsData?.auto_onoff_enable}
							deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 5)}
							isTempBased={true}
						/>
					),
				}
			: null,
	];
	return (
		<div className="full_screen" style={{ backgroundImage: `url(${background})` }}>
			<div className="cmpt-container">
				<div className="header">
					<div className="cmt-multi-icon-outer">
						<div className="cmt-mul-icon-view" onClick={() => navigate(-1)}>
							<MdOutlineArrowBackIosNew />
							<p style={{ margin: "0px", fontWeight: "500", fontSize: "14px" }}>Back</p>
						</div>
					</div>

					<div className="cmpt-multi-section2-title-name">
						{device_info?.product_Id == "1" && (
							<div className="cmt-water-energy">
								<div
									className={`cmt-device-energy ${activeTab === "energy" ? "active" : ""}`}
									onClick={() => {
										if (activeTab !== "energy") handleEnergyClick(); // Prevent clicking if already active
									}}
								>
									ENERGY
								</div>

								<div
									className={`cmt-device-water ${activeTab === "water" ? "active" : ""}`}
									onClick={() => {
										if (activeTab !== "water") handleClick(); // Prevent clicking if already active
									}}
								>
									WATER
								</div>
							</div>
						)}
						<span>{associative_device?.name}</span>
					</div>

					<div
						style={{
							width: "10%",
							height: "100%",
							display: "flex",
							justifyContent: "center",
							alignItems: "center",
						}}
					>
						<img
							src={productImages[device_info?.product_Id]}
							className="device-img"
							height={50}
							alt="Device"
						/>
					</div>
				</div>
				<div className="body">
					<div className="cmpt-sec-dir">
						<div className="cmpt-section1">
							<div className="cmpt-stv-en-dis">
								<div className="cmpt-volt-cont">
									<div style={{ width: "30%", height: "100%" }}>
										<VoltageAlert
											voltageType={"normal"}
											state={
												devicePeriodic?.voltage > SettingsData?.low_volt_thrs &&
												devicePeriodic?.voltage < SettingsData?.high_volt_thrsh
											}
										/>
									</div>
									<div style={{ width: "30%", height: "100%" }}>
										<VoltageAlert
											voltageType={"low"}
											state={
												devicePeriodic?.enable_low_volt &&
												devicePeriodic?.voltage < SettingsData?.low_volt_thrs
											}
										/>
									</div>
									<div style={{ width: "30%", height: "100%" }}>
										<VoltageAlert
											voltageType={"high"}
											state={
												devicePeriodic?.enable_high_volt &&
												devicePeriodic?.voltage > SettingsData?.high_volt_thrsh
											}
										/>
									</div>
								</div>
								<div className="cmpt-stv-val">
									<div className="periodic-container">
										<img src={voltageSvg} style={{ height: "55%", width: "60%" }} />
										<p
											style={{
												color: "white",
												width: "100%",
												height: "20%",
												fontSize: "14px",
												textAlign: "center",
												margin: "0px",
											}}
										>
											VOLTAGE
										</p>
										<p
											style={{
												color: "white",
												fontSize: "18px",
												fontWeight: "bold",
												width: "100%",
												height: "20%",
												textAlign: "center",
												margin: "0px",
											}}
										>
											{devicePeriodic?.voltage === 0
												? "0V"
												: devicePeriodic?.voltage
													? devicePeriodic?.voltage + "V"
													: "0V"}
										</p>
									</div>
									<div className="periodic-container">
										<img src={currentSvg} style={{ height: "55%", width: "60%" }} />
										<p
											style={{
												color: "white",
												width: "100%",
												height: "20%",
												fontSize: "14px",
												textAlign: "center",
												margin: "0px",
											}}
										>
											CURRENT
										</p>
										<p
											style={{
												color: "white",
												fontSize: "18px",
												fontWeight: "bold",
												width: "100%",
												height: "20%",
												textAlign: "center",
												margin: "0px",
											}}
										>
											{devicePeriodic?.current === 0
												? "0A"
												: devicePeriodic?.current
													? devicePeriodic?.current + "A"
													: "0A"}
										</p>
									</div>
									<div className="periodic-container">
										<img src={powerSvg} style={{ height: "55%", width: "60%" }} />
										<p
											style={{
												color: "white",
												width: "100%",
												height: "20%",
												fontSize: "14px",
												textAlign: "center",
												margin: "0px",
											}}
										>
											POWER
										</p>
										<p
											style={{
												color: "white",
												fontSize: "18px",
												fontWeight: "bold",
												width: "100%",
												height: "20%",
												textAlign: "center",
												margin: "0px",
											}}
										>
											{devicePeriodic?.power === 0
												? "0W"
												: devicePeriodic?.power
													? devicePeriodic?.power + "W"
													: "0W"}
										</p>
									</div>
								</div>
							</div>
							<div className="cmpt-temp-val">
								<div className="cmpt-temp-inner">
									<img src={temperatureSvg} className="temp-img" height={45} alt="Device" />
									<div className="temp-cont">
										<p style={{ margin: "0px" }}>TEMPERATURE</p>
										<p style={{ margin: "0px", fontWeight: "bold", fontSize: "18px" }}>
											{devicePeriodic?.temp === 255 || devicePeriodic?.temp === undefined
												? "-"
												: devicePeriodic?.temp + "°C"}
										</p>
									</div>
								</div>
							</div>

							<div className="cmpt-on-off">
								<div onClick={handleOnOffClick} style={{ borderRadius: "50%" }}>
									<div className="on-off-device">
										<SvgButton loaderState={onOffloader} onOffState={onOffState} svgsize={0.09} />
									</div>
								</div>
							</div>
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "center",
								alignItems: "flex-start",
								flexDirection: "column",
								// backgroundColor: "green",
								width: "75%",
							}}
						>
							<div className="cmpt-section2">
								{/* Energy / Water Consumption Section */}
								<div className="cmpt-enrgy-cons" style={{ backgroundImage: analyticsBg }}>
									<div className="cmpt-enrgy-cons-header">
										<div className="cmpt-section2-title">
											{activeTab === "energy" ? "ENERGY CONSUMED" : "WATER CONSUMED"}
										</div>
										<div className="cmpt-enrgy-cons-header-view">
											<div className="cmpt-total-text">
												{activeTab === "energy" ? "Total Energy" : "Total Water"}{" "}
												<span style={{ fontSize: "1vw", color: "#ffffff" }}>
													{activeTab === "energy"
														? convertWatts(totalEnergyConsumption || 0) // Default to 0 if undefined
														: convertOnlyLiters(totalWater || 0)}
												</span>
											</div>
											<select
												className="cmpt-dropdown"
												onChange={(e) =>
													setAnalyticDataType((prev) => ({
														...prev,
														[activeTab === "energy" ? "Consumption" : "WaterConsumption"]: {
															...prev[activeTab === "energy" ? "Consumption" : "WaterConsumption"],
															type: e.target.value,
														},
													}))
												}
												value={
													analyticDataType[activeTab === "energy" ? "Consumption" : "WaterConsumption"]
														?.type
												}
											>
												<option value="" disabled>
													Weekly
												</option>
												<option value="daily">Last 30 Days</option>
												<option value="week">Last 7 Weeks</option>
												<option value="month">Last 12 Months</option>
											</select>
										</div>
									</div>

									{analyticDataType[activeTab === "energy" ? "Consumption" : "WaterConsumption"]
										?.loader ? (
										<div className="cmpt-loader">
											<div className="cmpt-spinner"></div>
										</div>
									) : (
										<>
											{analyticDataType[activeTab === "energy" ? "Consumption" : "WaterConsumption"]?.data
												.length ? (
												<div style={{ height: "37vh" }}>
													<BarChartComponent
														height={360}
														data={
															analyticDataType[activeTab === "energy" ? "Consumption" : "WaterConsumption"]
																?.data
														}
														chart={activeTab === "energy" ? "ENERGY" : "WATER"}
														type={
															analyticDataType[activeTab === "energy" ? "Consumption" : "WaterConsumption"]
																?.type
														}
													/>
												</div>
											) : (
												<div style={{ height: "37vh" }}>
													<div className="cmpt-bar-view-empty">No data found</div>
												</div>
											)}
										</>
									)}
								</div>

								{/* Energy / Water Duration Section */}
								<div className="cmpt-enrgy-cons" style={{ backgroundImage: analyticsBg }}>
									<div className="cmpt-enrgy-cons-header">
										<div className="cmpt-section2-title">DURATION</div>
										<div className="cmpt-enrgy-cons-header-view">
											<div className="cmpt-total-text">
												Total Duration
												<span style={{ fontSize: "1vw", color: "#ffffff" }}>
													{activeTab === "energy"
														? `${Math.floor((totalEnergyDuration || 0) / 3600)} H ${Math.floor(
																((totalEnergyDuration || 0) % 3600) / 60,
															)} M`
														: `${Math.floor((totalWaterDuration || 0) / 3600)} H ${Math.floor(
																((totalWaterDuration || 0) % 3600) / 60,
															)} M`}
												</span>
											</div>
											<select
												className="cmpt-dropdown"
												onChange={(e) =>
													setAnalyticDataType((prev) => ({
														...prev,
														[activeTab === "energy" ? "Duration" : "WaterDuration"]: {
															...prev[activeTab === "energy" ? "Duration" : "WaterDuration"],
															type: e.target.value,
														},
													}))
												}
												value={
													analyticDataType[activeTab === "energy" ? "Duration" : "WaterDuration"]?.type
												}
											>
												<option value="" disabled>
													Weekly
												</option>
												<option value="daily">Last 30 Days</option>
												<option value="week">Last 7 Weeks</option>
												<option value="month">Last 12 Months</option>
											</select>
										</div>
									</div>

									{analyticDataType[activeTab === "energy" ? "Duration" : "WaterDuration"]?.loader ? (
										<div className="cmpt-loader">
											<div className="cmpt-spinner"></div>
										</div>
									) : (
										<>
											{analyticDataType[activeTab === "energy" ? "Duration" : "WaterDuration"]?.data
												?.length ? (
												<div style={{ height: "37vh" }}>
													<BarChartComponent
														height={360}
														data={
															analyticDataType[activeTab === "energy" ? "Duration" : "WaterDuration"]?.data
														}
														chart="DURATION"
														type={
															analyticDataType[activeTab === "energy" ? "Duration" : "WaterDuration"]?.type
														}
													/>
												</div>
											) : (
												<div style={{ height: "37vh" }}>
													<div className="cmpt-bar-view-empty">No data found</div>
												</div>
											)}
										</>
									)}
								</div>
							</div>
						</div>
					</div>
					<div className="cmpt-view2">
						<Schedule_SettigsTab activeTab={tabSection} setActiveTab={setTabSection} />
						{tabSection == "tab1" ? (
							<Scheduler_Component
								productImages={device_info}
								selectedIndex={index}
								connectionStatus={connection}
								allDevices={associativeDevices}
								scheduledata={allSchedules}
								handleScheduleUpdate={handleScheduleUpdate}
							/>
						) : (
							<div className="settings_outer">
								<div
									className="settings_inner"
									style={{ display: "flex", flexDirection: "column", height: "100%" }}
								>
									<div style={{ flex: 1 }}>
										<div style={{ width: "100%", marginBottom: "10px" }}>
											<DeviceNameEdit
												title={false}
												submit={deviceNameUpdateFunc}
												value={associativeDevices[index].name || ""}
												id={1}
												maxValue={20}
												minValue={1}
												inputValidationNote={"Note: Input value must be atleast 1 character"}
												deviceSettings={deviceSettings}
												setDeviceSetting={setDeviceSettings}
												isOpen={isOpen}
											/>
										</div>
										<Accordian_Component items={items} />
										<div
											style={{
												height: "28vh",
												marginTop: "10px",
												padding: "10px",
												borderRadius: "10px",
												backgroundColor: "rgba(217, 217, 217, 0.2)",
												color: "white",
											}}
										>
											<div
												style={{
													display: "flex",
													flexDirection: "row",
													justifyContent: "space-between",
													marginBottom: 30,
												}}
											>
												<div>Device location</div>
												<div
													onClick={() => {
														navigate("/addData", {
															state: {
																screen: "devicePage",
																selectedDevice: [device_info],
															},
														});
													}}
													style={{
														cursor: "pointer",
														borderBottom: "1px solid #fff",
													}}
												>
													Edit <EditIconSVG />
												</div>
											</div>
											<Stepper parent={title} child={child} />
										</div>
									</div>
									<div
										style={{
											color: "white",
											width: "100%",
											marginTop: "auto",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
										}}
									>
										Firmware Version: {firmwareData?.cur_firm_vrs || 0.1}
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	);
};

export default Compartment;
