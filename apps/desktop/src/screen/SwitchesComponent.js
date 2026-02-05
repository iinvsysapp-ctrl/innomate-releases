import { useLocation, useNavigate } from "react-router-dom";
import styles from "../styles/SwitchesScreen.module.css";
import background from "../assets/svg/background.svg";
import { APP_CONFIG } from "../constants.js";
import DisconnectSVG from "../assets/svg/DisconnectSVG.js";
import BatteryIconBgSVG from "../assets/svg/BatteryIconBgSVG.js";
import { IoChevronBack } from "react-icons/io5/index.js";
import Enable from "../assets/svg/enable.svg";
import Disable from "../assets/svg/disable.svg";
import { useCallback, useEffect, useState } from "react";
import Switch from "react-switch";
import AnalyticsSVG from "../assets/svg/AnalyticsSVG.js";
import { TbSettings } from "react-icons/tb/index.js";
import {
	instantOnOffstatusUpdate,
	offline_index_sync_wait,
	setConnectionUpdate,
	setON,
} from "../core/homeFunctionality.js";
import { useDispatch, useSelector } from "react-redux";
import eventEmitter from "../store/eventemitter.js";
import { settingInfoUpdate } from "../store/action.js";
import toast from "react-hot-toast";
import Drawer_wrapper from "../components/DrawerWrapper.js";
import Accordian_Component from "../components/Accordian.js";
import DeviceConfigComponent from "../components/DeviceConfigComponent.js";
import Stepper from "../components/StepperComponent.js";
import { getApiCall, postApiCall } from "../auth/Api.js";
import EditIconSVG from "../assets/svg/EditIconSVG.js";
import CancelIconSVG from "../assets/svg/CancelIconSVG.js";
import TickIconSVG from "../assets/svg/TickIconSVG.js";
import { saveConsoles } from "../core/logManager.js";
import { panel_energy_id } from "../helper/commonfunction/functionjson.js";
import { GENERAL, INFO } from "../core/Constant.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import RightArrowSVG from "../svgComponents/RightArrowSVG.js";
import OTAUpdateComponent from "../components/OtaUpdateComponent.js";
import TimeZoneComponent from "../components/TimeZoneComponent.js";
import Lock_Switch from "../assets/svg/lock_switch.svg";
import Invertor from "../assets/svg/invertor_icon.svg";
import CausionSVG from "../assets/svg/CausionSVG.js";
import { setDeviceLoader } from "@packages/shared/src/redux/slice/deviceStatus_slice.js";
import { store } from "@packages/shared";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";

var TimerId = 0;

const SwitchesComponent = () => {
	const { state } = useLocation();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const associativeDevices = state?.associateDevice;
	const associateDevices = useSelector(
		(state) =>
			state.deviceDetails_state.associativeDevice.find(
				(item) => item.serial_no == associativeDevices?.serial_no,
			) || associativeDevices,
	);
	const [associateDevice, setAssociateDevice] = useState(associateDevices);
	const device_details = associateDevice?.device_details;

	const onOff_Status = useSelector(
		(state) => state.deviceStatus_state.onOffState[associativeDevices?.serial_no],
	);

	const user_id = useSelector((state) => state.user_state.user_id);
	const loader_Status = useSelector(
		(state) => state.deviceStatus_state.deviceLoader[associateDevice?.serial_no],
	);
	const settingsDetails = useSelector(
		(state) => state.settings_state.settings_data[associativeDevices?.serial_no],
	);
	const panelInfo = useSelector(
		(state) => state.deviceDetails_state.panel_info[associateDevice?.serial_no],
	);
	const allEnergyArray = panelInfo?.switches_details?.map((item) => item.energy_id);

	const energyArray = [...new Set(allEnergyArray)];

	console.warn("settings in switch component", panelInfo, energyArray);
	const [isOpen, setIsOpen] = useState(false);
	const [isReadOnly, setIsReadOnly] = useState(true);
	const [DeviceName, setDeviceName] = useState(associativeDevices?.name);
	const [openOTA, setOpenOTA] = useState(false);
	const [openTimeZone, setOpenTimeZone] = useState(false);
	const [fields, setFields] = useState([]);
	const [imageLoadingStates, setImageLoadingStates] = useState({});
	const deviceState = useSelector(
		(state) => state.deviceDetails_state.deviceState[associativeDevices?.serial_no],
	);
	const connection = useSelector(
		(state) => state.deviceStatus_state.connection[associativeDevices?.serial_no]?.connection,
	);
	const child = associativeDevices?.device_details?.locationPath || [];

	const handleImageLoad = (index) => {
		setImageLoadingStates((prev) => ({
			...prev,
			[index]: false,
		}));
	};

	const handleImageError = (index) => {
		setImageLoadingStates((prev) => ({
			...prev,
			[index]: false,
		}));
	};

	useEffect(() => {
		const initialLoadingStates = {};
		if (Array.isArray(device_details?.switches_details)) {
			device_details.switches_details.forEach((_, index) => {
				initialLoadingStates[index] = true;
			});
		}
		setImageLoadingStates(initialLoadingStates);
	}, [device_details?.switches_details]);

	const handleDeviceStateUpdate = async (value, id) => {
		console.log(value);

		if (id == 3) {
			try {
				let payload = {
					serial_no: associativeDevices?.serial_no,
					name: value,
				};

				const response = await postApiCall(payload, "web/devices/deviceDetials");
				console.error(response, "response==================>");
				if (response?.statusCode == 200) {
					setIsOpen(false);
					toast.success("Device name updated successfully");
					setAssociateDevice({
						...associateDevice,
						name: value,
					});
				} else {
					toast.success("Something went wrong!");
				}
			} catch (e) {
				console.error(e, "error");
			}
		}
		if (connection) {
			saveConsoles(
				`${INFO} ${GENERAL} DEVICE SETTINGS PAGE submitFunction ${JSON.stringify(value)}`,
			);
			let deviceDetails_editedData = {};
			let updateData = {};
			var data = {};
			let deviceData = {};

			switch (id) {
				case 1:
					deviceDetails_editedData = {
						enable_high_volt: Number(value.toggleState),
						high_volt_thrsh: Number(value.value),
					};

					updateData = {
						...settingsDetails,
						...deviceDetails_editedData,
					};
					deviceData = {
						serial_no: associativeDevices?.serial_no,
						settings: updateData,
					};

					store.dispatch(updateDeviceSettings(deviceData));

					data = {
						low_volt_thrs: settingsDetails?.low_volt_thrs,
						high_volt_thrsh: Number(value.value),
						enable_low_volt: Number(settingsDetails?.enable_low_volt),
						enable_high_volt: Number(value.toggleState),
					};

					console.error("Data to be sent:", data, energyArray);
					var { frame, trancact, data } = await panel_energy_id(energyArray, data);
					console.error(frame, "frame===========================>");
					await sendMessage(frame, associativeDevices?.serial_no, trancact, 61, undefined, true);
					setIsOpen(false);
					toast.success("Data updated successfully");
					break;
				case 2:
					deviceDetails_editedData = {
						enable_low_volt: Number(value.toggleState),
						low_volt_thrs: Number(value.value) ?? "160",
					};

					updateData = {
						...settingsDetails,
						...deviceDetails_editedData,
					};
					deviceData = {
						serial_no: associativeDevices?.serial_no,
						settings: updateData,
					};

					store.dispatch(updateDeviceSettings(deviceData));
					data = {
						low_volt_thrs: Number(value.value),
						high_volt_thrsh: settingsDetails?.high_volt_thrsh,
						enable_low_volt: Number(value.toggleState),
						enable_high_volt: settingsDetails?.enable_high_volt,
					};
					var { frame, trancact, data } = await panel_energy_id(energyArray, data);
					console.error(frame, "frame=================>");
					await sendMessage(frame, associativeDevices?.serial_no, trancact, 61, undefined, true);
					setIsOpen(false);
					toast.success("Data updated successfully");
					break;
				default:
					break;
			}
		} else {
			toast.dismiss();
			toast.error("Unable to Connect With Device");
		}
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
					value={settingsDetails?.high_volt_thrsh}
					toggleState={settingsDetails?.enable_high_volt}
					deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 1)}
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
					value={settingsDetails?.low_volt_thrs}
					toggleState={settingsDetails?.enable_low_volt}
					deviceDetailsUpdate={(e) => handleDeviceStateUpdate(e, 2)}
				/>
			),
		},
	];

	const fetchLocations = async () => {
		try {
			const res = await getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`);

			const locations = res.body.locations || [];
			setFields(locations);
		} catch (err) {
			console.log("Error fetching locations:", err);
		}
	};

	useEffect(() => {
		fetchLocations();
	}, []);

	useEffect(() => {
		eventEmitter.on("setConnection", setConnectionUpdate);
		eventEmitter.on("instantonoffstatus", instantOnOffstatusFunc);

		const syncData = async () => {
			try {
				const data = {
					serialNo: associativeDevices.serial_no,
					instantUpdate: true,
				};
				await offline_index_sync_wait(data);
			} catch (error) {
				console.error("Sync failed:", error);
			}
		};

		syncData();

		return () => {
			eventEmitter.off("setConnection", setConnectionUpdate);
			eventEmitter.off("instantonoffstatus", instantOnOffstatusFunc);
		};
	}, []);

	const instantOnOffstatusFunc = useCallback(async (data) => {
		await instantOnOffstatusUpdate(data);
	}, []);

	const handleOnOffClick = async (item) => {
		const relay_details = {
			serial_no: associateDevice.serial_no,
			relayId: item.switch_id,
			data: true,
		};

		console.error("switch idddd", item.switch_id);
		dispatch(setDeviceLoader(relay_details));
		if (connection) {
			setON(0, associateDevice.serial_no, item.switch_id);

			const interval = setInterval(async () => {
				if (!connection) {
					dispatch(
						setDeviceLoader({
							serial_no: associateDevice.serial_no,
							relayId: item.switch_id,
							data: false,
						}),
					);
					clearInterval(interval);
				}
			}, 1000);
		} else {
			toast.dismiss();
			toast.error("Unable to Connect With Device");
			dispatch(
				setDeviceLoader({
					serial_no: associateDevice.serial_no,
					relayId: item.switch_id,
					data: false,
				}),
			);
		}
	};

	const handleUpdateAssociated = (countryName, zoneName) => {
		console.log(countryName, zoneName, "countryName, zoneName");
		setAssociateDevice((prev) => ({
			...prev,
			region: countryName,
			timezone: zoneName,
		}));
	};

	return (
		<div className={styles.main} style={{ backgroundImage: `url(${background})` }}>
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
				<div
					style={{
						display: "flex",
						justifyContent: "center",
						flexDirection: "column",
						height: "100%",
						width: "20%",
						gap: "5px",
					}}
				>
					<div
						style={{
							fontSize: "20px",
						}}
					>
						{associateDevice?.name}
					</div>
					<div
						style={{
							color: "rgba(255, 255, 255, 0.5)",
							fontSize: "14px",
						}}
					>
						{associateDevice?.device_details?.locationPath?.join(" - ")}
					</div>
				</div>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						flexDirection: "row",
						gap: "10px",
					}}
				>
					{!connection ? (
						<>
							<DisconnectSVG style={{ width: "20px", height: "20px" }} />
							<div style={{ color: "#fff", fontSize: "24px" }}>Disconnected</div>
						</>
					) : (
						<div style={{ color: "#fff", fontSize: "24px" }}>Switch Details</div>
					)}
				</div>
				<div
					style={{
						display: "flex",
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "flex-end",
						gap: "10px",
						width: "20%",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", flexDirection: "row", gap: "10px" }}>
						{!connection ? (
							<></>
						) : deviceState === 5 ? (
							<CausionSVG style={{ width: "25px", height: "25px" }} color={"#DC3545"} />
						) : deviceState === 8 ? (
							<CausionSVG style={{ width: "25px", height: "25px" }} color={"#DC3545"} />
						) : deviceState === 9 ? (
							<CausionSVG style={{ width: "25px", height: "25px" }} color={"rgba(255, 193, 7, 1)"} />
						) : (
							<CausionSVG style={{ width: "25px", height: "25px" }} color={"rgba(74, 222, 128, 1)"} />
						)}
						<div style={{ color: "#fff", fontSize: 16 }}>
							{connection ? (
								deviceState === 5 ? (
									<div style={{ color: "#DC3545" }}>High current</div>
								) : deviceState === 8 ? (
									<div style={{ color: "#DC3545" }}>High voltage</div>
								) : deviceState === 9 ? (
									<div style={{ color: "rgba(255, 193, 7, 1)" }}>Low voltage</div>
								) : (
									<div style={{ color: "rgba(74, 222, 128, 1)" }}>Stable</div>
								)
							) : (
								<></>
							)}
						</div>
					</div>
					<div
						onClick={() =>
							navigate("/DeviceAnalytics", {
								state: { associateDevice: associateDevice },
							})
						}
						style={{ cursor: "pointer" }}
					>
						<AnalyticsSVG style={{ width: "45px", height: "45px" }} />
					</div>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							height: "6vh",
							width: "15%",
							borderRadius: "10px",
							backgroundColor: "rgba(208, 211, 217, 0.1)",
							cursor: "pointer",
						}}
						onClick={() => {
							setIsOpen(true);
						}}
					>
						<TbSettings color="white" size={25} style={{ cursor: "pointer", color: "white" }} />
					</div>
				</div>
			</div>
			<div className={styles.SwitchesOverallView}>
				{Array.isArray(device_details?.switches_details) &&
					device_details?.switches_details?.map((item, index) => {
						const isOn = onOff_Status[index + 1] || false;
						const isLoading = loader_Status[index + 1] || false;

						return (
							<div
								className={styles.switchCardWrapper}
								key={index}
								onClick={() => {
									navigate("/smartDeviceComp", {
										state: {
											associateDevice: associateDevice,
											serialNo: associativeDevices?.serial_no,
											relay_id: item.switch_id,
											energy_id: item.energy_id,
										},
									});
								}}
							>
								{isLoading && (
									<div className={styles.loaderOverlay}>
										<div className={styles.loader}></div>
									</div>
								)}
								<div className={styles.switchCard}>
									{!item.isRaw ? (
										<div className={styles.inv_card}>
											<img src={Invertor} />
										</div>
									) : (
										<></>
									)}

									<div className={styles.firstRowView}>
										<div className={styles.svgView}></div>
										<div className={styles.imageView}>
											<img
												src={`https://${APP_CONFIG.DOMAIN}:${APP_CONFIG.PORT}${APP_CONFIG.CORE_API_URL}/web/devices/download-switch-image?file_name=${item?.switch_image}`}
												alt={`switch-${index}`}
												className={styles.switchImage}
												onLoad={() => handleImageLoad(index)}
												onError={() => handleImageError(index)}
											/>
										</div>
										<div className={styles.svgView}>{item?.isRaw && <BatteryIconBgSVG />}</div>
									</div>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											flexDirection: "row",
											gap: "10px",
											height: "20%",
											width: "100%",
										}}
									>
										{!connection && <DisconnectSVG style={{ width: "20px", height: "20px" }} />}

										{!connection && (
											<div style={{ color: "#fff", fontSize: "14px" }}>"Disconnected"</div>
										)}
									</div>
									{settingsDetails?.[item?.energy_id]?.lock_on && (
										<img
											src={Lock_Switch}
											alt={"switch lock"}
											style={{ position: "absolute", left: "10%", bottom: "25%", width: "6%" }}
										/>
									)}
									<div
										style={{
											display: "flex",
											alignSelf: "center",
											alignItems: "center",
											padding: "20px",
											justifyContent: "space-between",
											flexDirection: "row",
											height: "20%",
											width: "100%",
										}}
									>
										<div>{item?.name}</div>
										<div
											onClick={(e) => {
												e.stopPropagation();
											}}
										>
											<Switch
												checked={isOn || false}
												onChange={() => {
													handleOnOffClick(item, index);
												}}
												disabled={isLoading}
												onColor="#0743e6"
												checkedIcon={
													<div
														style={{
															display: "flex",
															justifyContent: "center",
															alignItems: "center",
															height: "100%",
														}}
													>
														<img src={Enable} alt="Enable" style={{ width: "60%", height: "60%" }} />
													</div>
												}
												uncheckedIcon={
													<div
														style={{
															display: "flex",
															justifyContent: "center",
															alignItems: "center",
															height: "100%",
														}}
													>
														<img src={Disable} alt="Disable" style={{ width: "60%", height: "60%" }} />
													</div>
												}
												activeBoxShadow="0px 0px 1px 0px rgba(0, 0, 0, 0.2)"
												handleDiameter={22}
												handlestyle={{
													backgroundColor: "red",
													border: "2px solid green",
													height: 22,
													width: 22,
												}}
											/>
										</div>
									</div>
								</div>
							</div>
						);
					})}
			</div>
			<Drawer_wrapper
				isOpen={isOpen}
				setIsOpen={setIsOpen}
				clearTimeoutFunc={() => clearTimeout(TimerId)}
			>
				<div className={styles.hideScroll}>
					{openOTA ? (
						<OTAUpdateComponent associateDevice={associateDevice} close={() => setOpenOTA(false)} />
					) : openTimeZone ? (
						<TimeZoneComponent
							associateDevice={associateDevice}
							setAssociateDevice={(region, zone) => handleUpdateAssociated(region, zone)}
							close={() => setOpenTimeZone(false)}
						/>
					) : (
						<>
							<div
								style={{
									display: "flex",
									width: "90%",
									height: "100%",
									gap: "30px",
									alignItems: "center",
									flexDirection: "column",
								}}
							>
								<div style={{ fontSize: "20px", fontWeight: "500" }}>Device Settings</div>
								<div>
									<div
										style={{
											display: "flex",
											justifyContent: "space-around",
											alignItems: "center",
											marginBottom: "10px",
											height: "7vh",
											backgroundColor: "rgba(217, 217, 217, 0.1)",
											borderRadius: "10px",
											color: "white",
											padding: 10,
										}}
									>
										<input
											style={{
												outline: 0,
												border: 0,
												width: "80%",
												background: "transparent",
												color: "white",
											}}
											value={DeviceName}
											onChange={(e) => setDeviceName(e.target.value)}
											readOnly={isReadOnly}
										/>
										{isReadOnly ? (
											<EditIconSVG onClick={() => setIsReadOnly(false)} style={{ cursor: "pointer" }} />
										) : (
											<>
												<CancelIconSVG onClick={() => setIsReadOnly(true)} style={{ cursor: "pointer" }} />
												<TickIconSVG
													onClick={() => handleDeviceStateUpdate(DeviceName, 3)}
													style={{ cursor: "pointer" }}
												/>
											</>
										)}
									</div>
									<Accordian_Component items={items} />
									<div
										style={{
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											marginBottom: "10px",
											height: "7vh",
											backgroundColor: "rgba(217, 217, 217, 0.1)",
											borderRadius: "10px",
											color: "white",
											padding: 20,
										}}
									>
										<div>Firmware Auto Update</div>
										<span onClick={() => setOpenOTA(true)} style={{ cursor: "pointer" }}>
											<RightArrowSVG />
										</span>
									</div>
									<div
										style={{
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											marginBottom: "10px",
											height: "7vh",
											backgroundColor: "rgba(217, 217, 217, 0.1)",
											borderRadius: "10px",
											color: "white",
											padding: 20,
										}}
									>
										<div>Time Zone Configuration</div>
										<span onClick={() => setOpenTimeZone(true)} style={{ cursor: "pointer" }}>
											<RightArrowSVG />
										</span>
									</div>
									<div
										style={{
											height: "28vh",
											marginTop: "10px",
											padding: "10px",
											borderRadius: "10px",
											backgroundColor: "rgba(217, 217, 217, 0.2)",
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
															selectedDevice: [associateDevice],
														},
													});
												}}
												style={{
													cursor: "pointer",
													borderBottom: "1px solid #fff",
												}}
											>
												Edit <EditIconSVG />{" "}
											</div>
										</div>
										<Stepper parent={fields} child={child} />
									</div>
								</div>
							</div>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									flexDirection: "column",
									width: "100%",
									marginTop: "10px",
									gap: "5px",
								}}
							>
								<div>Firmware Version {associateDevice?.fctoryDetailsData?.cur_firm_vrs}</div>
								<div
									onClick={() => setIsOpen(false)}
									style={{
										cursor: "pointer",
										display: "flex",
										alignSelf: "center",
										alignItems: "center",
										justifyContent: "center",
										paddingTop: "20px",
										paddingBottom: "20px",
										padding: "10px",
										width: "100%",
										borderRadius: "5px",
										outline: 0,
										border: 0,
										color: "#fff",
										backgroundColor: "rgba(217, 217, 217, 0.1)",
									}}
								>
									Close
								</div>
							</div>
						</>
					)}
				</div>
			</Drawer_wrapper>
		</div>
	);
};

export default SwitchesComponent;
