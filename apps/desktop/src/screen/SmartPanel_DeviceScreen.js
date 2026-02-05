import "../styles/SmartPanelDeviceScreen.css";
import onSwitch from "../assets/svg/on_switch.svg";
import offSwitch from "../assets/svg/off_switch.svg";
import { MdOutlineArrowBackIosNew } from "react-icons/md/index.js";
import background from "../assets/image/background.png";
import arrow from "../assets/svg/dropdownArrow.svg";
import Disconnect from "../assets/svg/DisconnectSVG.js";
import { convertSecondsToHM } from "../components/BarChart.js";
import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { analyticsPostApiCall, getApiCall, postApiCall } from "../auth/Api.js";
import {
	convertWatts,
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
	setConnectionUpdate,
	setON,
	switchAudio,
	userControlParamsUpdate,
} from "../core/homeFunctionality.js";
import Scheduler_Component from "../components/Scheduler_Component.js";
import DeviceNameEdit from "../components/DeviceNameEdit.js";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import eventEmitter from "../store/eventemitter.js";
import { createNotify, Device_power_on } from "../core/listener.js";
import Periodic_Component from "../components/Periodic_Component/Periodic_Component.js";
import Schedule_SettigsTab from "../components/Schedule_SettigsTab.js";
import Accordian_Component from "../components/Accordian.js";
import TimerComponent from "../components/SettingsComponent.js/TimerComponent.js";
import SwitchType from "../components/SettingsComponent.js/SwitchType.js";
import LockSwitch from "../components/SettingsComponent.js/LockSwitch.js";
import { APP_CONFIG } from "../constants.js";
import Lock_Switch from "../assets/svg/lock_switch.svg";
import DualAxesChart from "../components/DualAxesAnalytics.js";
import CausionSVG from "../assets/svg/CausionSVG.js";
import { queryAlaram } from "../helper/commonfunction/functionjson.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import { INFO, SCHEDULER } from "../core/Constant.js";
import { saveConsoles } from "../core/logManager.js";
import { setDeviceLoader } from "@packages/shared/src/redux/slice/deviceStatus_slice.js";
const SmartPanel_DeviceComponent = () => {
	const navigate = useNavigate();
	const { state } = useLocation();
	const serialNumber = state.serialNo;
	const relay_id = state.relay_id;
	const [searchType, setSearchType] = useState({});
	const [allSchedules, setAllSchedule] = useState([]);

	const deviceState = useSelector(
		(state) => state.deviceDetails_state.deviceState[serialNumber],
	);
	const onOff_Status = useSelector(
		(state) => state.deviceStatus_state.onOffState[serialNumber][relay_id],
	);
	const allDevices = useSelector((state) => state.deviceDetails_state.associativeDevice);
	const selectedDevice = allDevices.find((item) => item.serial_no == serialNumber);
	const panelInfo = useSelector((state) => state.deviceDetails_state.panel_info[serialNumber]);
	const switchImage = panelInfo?.switches_details?.find(
		(item) => item.switch_id == relay_id,
	)?.switch_image;
	const switch_Detail = selectedDevice?.device_details?.switches_details?.find(
		(item) => item.switch_id == relay_id,
	);

	const settings_details = useSelector(
		(state) => state.settings_state.settings_data[serialNumber],
	);
	console.warn("image detailsssssss", switchImage);
	const lockSwitch = settings_details[relay_id]?.lock_on;

	const energy_id = state?.energy_id;
	const index = allDevices.findIndex((device) => device.serial_no === serialNumber);
	const associativeDevice = allDevices[index];
	const connection = useSelector(
		(state) => state.deviceStatus_state.connection[serialNumber]?.connection,
	);

	const loader_Status = useSelector(
		(state) => state.deviceStatus_state.deviceLoader[serialNumber]?.[relay_id] || false,
	);

	const isOn = onOff_Status ?? false;

	const handleOnOffClick = async () => {
		let relay_details = {
			serial_no: serialNumber,
			relayId: relay_id,
			data: true,
		};
		dispatch(setDeviceLoader(relay_details));

		if (connection) {
			switchAudio.currentTime = 0;
			switchAudio.play().catch((err) => console.error("Audio play error:", err));
			const duration = switch_Detail?.isTimerON ? switch_Detail?.timer_dur : 0;

			setON(duration, serialNumber, relay_id);

			const interval = setInterval(async () => {
				if (!connection) {
					dispatch(setDeviceLoader({ serial_no: serialNumber, relayId: relay_id, data: false }));
					clearInterval(interval);
				}
			}, 1000);
		} else {
			toast.dismiss();
			toast.error("Unable to Connect With Device");
			dispatch(setDeviceLoader({ serial_no: serialNumber, relayId: relay_id, data: false }));
		}
	};
	const toggleSwitch = () => {
		handleOnOffClick();
	};
	const [options, setOptions] = useState([]);
	const [typeFilter, setTypeFilter] = useState(options);

	const dispatch = useDispatch();
	const [activeTab, setActiveTab] = useState("tab1");

	const getListofSwitchTypes = async () => {
		try {
			let response = await getApiCall({}, "/spl/admin/get-switch-types");
			console.log("response of switches", response);
			if (response.statusCode === 200) {
				setOptions(response.body.SwitchTypes);
			}
		} catch (err) {
			console.error("Error fetching switch types", err);
		}
	};

	useEffect(() => {
		if (options.length > 0 && searchType) {
			const initialSelected = options.find(
				(opt) => opt.switch_image == switch_Detail?.switch_image,
			);
			if (initialSelected && initialSelected?.switch_image != searchType?.switch_image) {
				setSearchType(initialSelected);
			}
		}
	}, [searchType, options, switch_Detail]);

	useEffect(() => {
		setTypeFilter(options);
	}, [options]);

	useEffect(() => {
		if (activeTab == "tab2") {
			getListofSwitchTypes();
		}
	}, [activeTab]);

	const [isDropOpen, setDropOpen] = useState(false);
	const analyticsFilter = [
		{ value: "daily", label: "Last 30 Days" },
		{ value: "week", label: "Last 7 Weeks" },
		{ value: "month", label: "Last 12 Months" },
	];
	const [selected, setSelected] = useState(analyticsFilter[0].label);
	const dropdownRef = useRef(null);

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const [analyticsData, setAnalyticsData] = useState({
		type: "daily",
		data: [],
		total: 0,
		loader: false,
	});

	const [isOpen, setIsOpen] = useState(false);
	const [deviceSettings, setDeviceSettings] = useState(0);

	useEffect(() => {
		fetchDurationData();
	}, [selected]);

	switchAudio.preload = "auto";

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

	const fetchData = async (scheduledata) => {
		if (!scheduledata) return;

		console.warn("schedukedd", scheduledata);

		if (scheduledata.serial_no == serialNumber) {
			saveConsoles(
				`${INFO} ${SCHEDULER} ${JSON.stringify(
					serialNumber,
				)} fetchData function called data, scheduleconfig", ${JSON.stringify(scheduledata)}`,
			);
			let schedules = scheduledata.schedules || [];
			if (schedules.length) {
				console.warn("before setting the toggles", schedules);

				schedules.forEach(function (element, index) {
					var time = element.selectedtime;

					var t1 = new Date(time).getTime() / 1000;
					t1 = Math.round(t1);
					if (
						element.repeat === false &&
						t1 < Math.round(new Date().getTime() / 1000) &&
						element.appid === allDevices[index]?.app_id
					) {
						schedules[index].toggle = false;
						schedules[index].enable_disable = 0;
						schedules[index].synced = true;
					}
					if (element.enable_disable == 0) {
						schedules[index].toggle = false;
					}
				});

				console.warn("after setting the toggles", schedules);

				setAllSchedule(schedules);
			}
		} else {
			saveConsoles(
				`${INFO} ${SCHEDULER} ${JSON.stringify(
					serialNumber,
				)} scheduleData received for different device", ${JSON.stringify(scheduledata)}`,
			);
		}
	};

	const fetch_schedule = (data) => {
		fetchData(data);
	};

	const handleScheduleUpdate = (updatedSchedules) => {
		setAllSchedule(updatedSchedules);
	};

	useEffect(() => {
		eventEmitter.on("currentDeviceStatus", createNotify);
		eventEmitter.on("instantonoffstatus", instantOnOffstatusFunc);
		eventEmitter.on("DevicePowerOn", Device_power_on);
		eventEmitter.on("setConnection", setConnectionFunc);
		eventEmitter.on("user_control_params_update", user_control_params_update);
		eventEmitter.on("geyserSession", geyserSessionUpdate);
		eventEmitter.on("alldeviceUpdate", allDevicesFunc);
		eventEmitter.on("energy_drive_config", energy_drive_config_update);
		eventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
		eventEmitter.on("device_schedule_updated", fetch_schedule);
		queryschedule();

		return () => {
			eventEmitter.off("currentDeviceStatus", createNotify);
			eventEmitter.off("instantonoffstatus", instantOnOffstatusFunc);
			eventEmitter.off("DevicePowerOn", Device_power_on);
			eventEmitter.on("setConnection", setConnectionFunc);
			eventEmitter.off("user_control_params_update", user_control_params_update);
			eventEmitter.off("offline_info_json", offline_index_sync_wait);
			eventEmitter.off("alldeviceUpdate", allDevicesFunc);
			eventEmitter.off("geyserSession", geyserSessionUpdate);
			eventEmitter.off("energy_drive_config", energy_drive_config_update);
			eventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
			eventEmitter.off("device_schedule_updated", fetch_schedule);
		};
	}, []);

	const fetchDurationData = async () => {
		const type = analyticsData.type;
		setAnalyticsData((prev) => ({
			...prev,
			loader: true,
		}));

		try {
			let payload = {
				type: type,
				device_Id: associativeDevice?._id,
				timeStamp: Math.round(new Date() / 1000),
				limit: type === "daily" ? 30 : type === "week" ? 7 : 12,
				swt_id: Number(relay_id),
				energy_id: Number(energy_id),
			};

			console.warn("Fetching Duration Data:", payload);

			const response = await analyticsPostApiCall(payload, `spl/get_session_data`);
			var res = response ? JSON.parse(response) : response;
			console.error("spl duration session response..........", res);
			if (res.status === "success") {
				if (res.time_series_data?.length !== 0) {
					let response_data = res.time_series_data;
					let analyticsData = [];
					if (response_data.length) {
						if (type === "daily") {
							analyticsData = await dailyAnalytics(response_data);
						} else if (type === "week") {
							analyticsData = await weeklyAnalytics(response_data);
						} else {
							analyticsData = await monthAnalytics(response_data);
						}
					}

					let totalDuration;
					let totalEnergy;

					if (analyticsData?.length > 0) {
						totalDuration = analyticsData.reduce((sum, item) => sum + item.duration, 0);
						totalEnergy = analyticsData.reduce((sum, item) => sum + item.energy_used, 0);
					} else {
						totalDuration = [];
						totalEnergy = [];
					}

					setAnalyticsData((prev) => ({
						...prev,
						data: analyticsData,
						totalDuration: convertSecondsToHM(totalDuration) || 0,
						totalEnergy: convertWatts(totalEnergy) || 0,
						loader: false,
					}));
				}
				setAnalyticsData((prev) => ({
					...prev,
					loader: false,
				}));
			} else {
				setAnalyticsData((prev) => ({
					...prev,
					loader: false,
				}));
			}
		} catch (error) {
			console.error("Error fetching Duration Data", error);
			setAnalyticsData((prev) => ({
				...prev,
				loader: false,
			}));
		}
	};

	const deviceNameUpdateFunc = async (data, type) => {
		toast.dismiss();
		let payload;
		let updatedSwitches = [];

		if (data.id === 1) {
			const isNameExists =
				associativeDevice?.device_details?.switches_details?.some(
					(sw) => sw.name === data.inputValue,
				) || false;
			if (isNameExists) {
				return toast.error("Switches cannot have same name!");
			}

			updatedSwitches = associativeDevice?.device_details?.switches_details?.map((sw) =>
				sw.switch_id === relay_id ? { ...sw, name: data.inputValue } : sw,
			);
			console.warn(
				"associativeDevice?.............",
				associativeDevice?.device_details?.switches_details,
				relay_id,
			);
			payload = {
				serial_no: associativeDevice?.serial_no,
				name: associativeDevice?.name,
				device_details: {
					...associativeDevice?.device_details,
					switches_details: updatedSwitches,
				},
			};
		}
		console.log("paylaod", payload);
		const response = await postApiCall(payload, "web/devices/deviceDetials");
		console.log("Response:", response);

		const temp = response.body;
		if (temp.status == "success") {
			if (data.id == 1) {
				const updatedDevice = {
					...associativeDevice,
					device_details: {
						...associativeDevice.device_details,
						switches_details: updatedSwitches,
					},
				};
				console.warn("update  ////", updatedDevice);
				associateDeviceUpdate(updatedDevice);
			}
			toast.success("Switch Name updated successfully");
		} else {
			if (temp?.message) {
				toast.error(temp?.message);
			}
		}
	};

	const imageUrl = useMemo(() => {
		return `https://${APP_CONFIG.DOMAIN}:${APP_CONFIG.PORT}${APP_CONFIG.CORE_API_URL}/web/devices/download-switch-image?file_name=${switchImage}`;
	}, [switchImage]);

	const items = [
		{
			title: "Switch Type",
			component: (
				<SwitchType
					relay_id={relay_id}
					serial_no={serialNumber}
					associativeDevice={associativeDevice}
					options={typeFilter}
					value={searchType}
					setValue={setSearchType}
				/>
			),
			istextfield: true,
			options: options,
			setFunction: (value) => setTypeFilter(value),
		},
		{
			title: "Timer for ON",
			component: <TimerComponent relay_id={relay_id} serial_no={serialNumber} />,
		},
		{
			title: "Lock Switch",
			component: <LockSwitch relay_id={relay_id} serial_no={serialNumber} />,
		},
	];
	return (
		<div className="full_scr" style={{ backgroundImage: `url(${background})` }}>
			<div className="header">
				<div className="cmt-icon-view" onClick={() => navigate(-1)}>
					<MdOutlineArrowBackIosNew />
					<p style={{ margin: "0px", fontWeight: "500", fontSize: "14px" }}>Back</p>
				</div>
			</div>
			<div className="body">
				<div className="cmptspl-view1">
					<div className="cmptspl-section1">
						<div className="switch-image-cont">
							<div className="switch-image">
								<img
									src={imageUrl}
									alt="switch image"
									style={{ width: "80%", objectFit: "contain" }}
								/>
								{lockSwitch && (
									<img
										src={Lock_Switch}
										alt={"switch lock"}
										style={{ position: "absolute", right: "4%", top: "4%", width: "6%" }}
									/>
								)}
							</div>
						</div>
						<div className="ctrl-cmp">
							<div className="details-cmp">
								<h1 className="name_text">{switch_Detail?.name || "Switch"}</h1>
								<h1 className="dev_name_text">{associativeDevice?.name}</h1>

								<p className="loc_text">
									{selectedDevice?.device_details?.locationPath?.join(" - ") || ""}
								</p>
							</div>
							<div className="switch-cmp">
								<div className="switch-cmp-cont">
									{!connection ? (
										<div className="discon_Cont">
											<Disconnect />
											<p style={{ margin: "0px" }}>Disconnect</p>
										</div>
									) : (
										<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
											{deviceState === 5 ? (
												<CausionSVG style={{ width: 25, height: 25 }} color="#DC3545" />
											) : deviceState === 8 ? (
												<CausionSVG style={{ width: 25, height: 25 }} color="#DC3545" />
											) : deviceState === 9 ? (
												<CausionSVG style={{ width: 25, height: 25 }} color="rgba(255, 193, 7, 1)" />
											) : (
												<CausionSVG style={{ width: 25, height: 25 }} color="rgba(74, 222, 128, 1)" />
											)}

											{/* Device State Text */}
											<div style={{ color: "#fff", fontSize: 16 }}>
												{!connection ? (
													"Disconnected"
												) : deviceState === 5 ? (
													<div style={{ color: "#DC3545" }}>High current</div>
												) : deviceState === 8 ? (
													<div style={{ color: "#DC3545" }}>High voltage</div>
												) : deviceState === 9 ? (
													<div style={{ color: "rgba(255, 193, 7, 1)" }}>Low voltage</div>
												) : (
													<div style={{ color: "rgba(74, 222, 128, 1)" }}>Stable</div>
												)}
											</div>
										</div>
									)}
								</div>
								<>
									<img
										src={isOn ? onSwitch : offSwitch}
										alt="switch"
										draggable="false"
										onClick={() => toggleSwitch()}
										style={{
											cursor: "pointer",
											width: "auto",
											height: "100%",
											opacity: loader_Status ? "0.5" : "1",
										}}
									/>

									{loader_Status && (
										<div
											style={{
												position: "absolute",
												top: 0,
												left: 0,
												right: 0,
												bottom: 0,
												display: "flex",
												justifyContent: "center",
												alignItems: "center",
												zIndex: 10,
											}}
										>
											<span className="Loader"></span>
										</div>
									)}
								</>
							</div>

							<div className="peri-cmp">
								<Periodic_Component serial_no={serialNumber} energyId={energy_id} />
							</div>
						</div>
					</div>
					<div className="cmptspl-section2">
						<div className="analytics_head">
							<h1 className="anal_title">Statistics</h1>
							{associativeDevice.device_details.node_type != "1" && (
								<p className="anal_info">
									Statistics of energy usage are displayed with 50% accuracy for the switch.
								</p>
							)}
							<div className="dropdown-wrapper" ref={dropdownRef}>
								<div className="dropdown-header" onClick={() => setDropOpen(!isDropOpen)}>
									<div className="dropdown-content">
										<p className="dropdown-text">{selected}</p>
										<div
											style={{
												width: "20%",
												display: "flex",
												justifyContent: "center",
												alignItems: "center",
											}}
										>
											<img src={arrow} alt="arrow" className={`arrow-icon ${isDropOpen ? "open" : ""}`} />
										</div>
									</div>
								</div>

								{isDropOpen && (
									<ul className="dropdown-list">
										{analyticsFilter.map((item) => (
											<li
												key={item.value}
												onClick={() => {
													setAnalyticsData((prev) => ({
														...prev,
														type: item.value,
													}));
													setSelected(item.label);
													setDropOpen(false);
												}}
												className={item.label === selected ? "selected" : ""}
											>
												{item.label}
											</li>
										))}
									</ul>
								)}
							</div>
						</div>
						<div className="analytics_compt">
							<div
								style={{
									width: "100%",
									height: "100%",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								{analyticsData.loader == true ? (
									<span className="Loader"></span>
								) : analyticsData.data.length ? (
									<DualAxesChart formattedData={analyticsData.data} />
								) : (
									<h1>No Data Found</h1>
								)}
							</div>
						</div>
					</div>
				</div>
				<div className="cmptspl-view2">
					<Schedule_SettigsTab activeTab={activeTab} setActiveTab={setActiveTab} />
					{activeTab == "tab1" ? (
						<Scheduler_Component
							selectedIndex={index}
							connectionStatus={connection}
							relay_id={relay_id}
							scheduledata={allSchedules}
							handleScheduleUpdate={handleScheduleUpdate}
						/>
					) : (
						<div className="settings_outer">
							<div className="settings_inner">
								<div style={{ width: "100%", marginBottom: "10px" }}>
									<DeviceNameEdit
										title={false}
										submit={deviceNameUpdateFunc}
										value={switch_Detail.name || ""}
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
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default SmartPanel_DeviceComponent;
