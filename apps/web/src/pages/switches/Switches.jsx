import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import CryptoJS from "crypto-js";
import { DEVICEID_SECRET_KEY } from "../../constant";
import {
	apiService,
	appEventEmitter,
	BASEURL,
	createNotify,
	DimmerControlIcon,
	EnergyIconBg,
	getDeviceDataAPI,
	getDeviceInstallation,
	getDeviceTimeZone,
	instantonoffstatusFunc,
	InventorIcon,
	IR_ControlSvg,
	LockIcon,
	MotionSensor_SVG,
	MultiSensor_SVG,
	NetworkErrorScreen,
	periodic_data_update2_ProuctType_five,
	removeDeviceLoader,
	removeOnOff,
	reset_periodic_electrical_data1_ProductType_five,
	resetConnection,
	setAllDevicesList,
	setDeviceTimeZone,
	setONPanel,
	setSwitchesDetails_Temp,
	settingsUpdateFromDevice,
	socketio_allowToListenFunc,
	socketio_room_Join,
	socketioEmit_Events,
	store,
	TemperatureIcon,
	toastError,
	toastWarning,
	updateMultipleDeviceSettings,
	useTheme,
	WaterTank_SVG,
	elementProps,
	getAllDeviceList,
	DialogService,
	auto_OnOff_Temperature,
	isScheduleRunningNow,
	disableCurrentRunningSchedule,
	leaveRoom,
} from "@packages/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ToggleSwitch from "../../components/common/on_off/on_off_toggle";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { ROLE_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import ScreenHeader from "../../components/common/ScreenHeader";
import useBreakpoint from "../../hooks/useBreakpoint";
import ContextMenu from "../../components/common/ContextMenu";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import DisconnectedSVG from "@packages/shared/src/commonAssets/icons/DisconnectedSvg";

// ── SWITCH CARD ──────────────────────────────────────────────────────────────
const SwitchCard = ({ switchItem, deviceItem, theme }) => {
	const serial_no = deviceItem?.serial_no;
	const switchId = switchItem?.switch_id;
	const dev_role = deviceItem?.dev_role != ROLE_TYPE.viewAccess;
	const sensType = switchItem?.sense_type?.[0] ?? 0;
	const suppoted_sensors_relay = switchItem?.is_sense_sup;
	const productId = deviceItem?.product_id;

	const navigate = useNavigate();

	const onOffStatus = useSelector((state) => state.deviceStatus_state.onOffState?.[serial_no]);
	const loading_status = useSelector(
		(state) => state.deviceStatus_state?.deviceLoader?.[serial_no],
	);
	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);

	const isOn = onOffStatus?.[switchId] || false;
	const isLoader = loading_status?.[switchId] || false;
	// Thermostat shows the on/off toggle only when it exposes the on/off feature
	// (server maps on_off_sts -> "onOff"); other products show it directly.
	const thermoOnOff = switchItem?.onOff ?? switchItem?.on_off_sts;
	const thermoHasOnOff =
		productId == "9" &&
		(switchItem?.onOff !== undefined || switchItem?.on_off_sts !== undefined);
	const showOnOffToggle = productId != "9" || thermoHasOnOff;
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data[serial_no]);
	const energySavingMode = settingsDetails?.energy_config_mode;
	const autoOnoffEnable = settingsDetails?.auto_onoff_enable;
	console.log(settingsDetails, "settingsDetails=>");

	const handleToggleAction = async (toggleValue) => {
		function doToggle(val) {
			setONPanel(switchItem?.switch_id, val, deviceItem);
		}

		const turningOff = toggleValue === false;
		const autoOnoffEnable = settingsDetails?.auto_onoff_enable;

		if (autoOnoffEnable) {
			DialogService.show({
				model: 3,
				title: "Temperature Based ON/OFF",
				desc:
					"Temperature-based Auto ON/OFF is currently enabled. Turning the switch manually will disable it. Do you want to continue?",
				but1Text: "No",
				but2Text: "Yes",
				but1Func: () => {},
				but2Func: async () => {
					const data = {
						high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
						auto_onoff_enable: false,
						sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff,
						low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
						setorquery: 1,
					};

					const { frame } = await auto_OnOff_Temperature(data);
					sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "48");
					doToggle(toggleValue);
				},
			});
			return;
		}

		if (turningOff) {
			const isRunning = await isScheduleRunningNow(serial_no);

			if (isRunning) {
				DialogService.show({
					model: 3,
					title: "Schedule In Progress",
					desc: "A schedule is currently active. Turning off the device will disable it.",
					but1Text: "Cancel",
					but2Text: "Turn Off",
					but1Func: () => {},
					but2Func: async () => {
						const frame = await disableCurrentRunningSchedule(serial_no);
						if (frame) sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "19");

						doToggle(false);
					},
				});
				return;
			}
		}

		doToggle(toggleValue);
	};

	const handleToggle = () => {
		if (!dev_role) {
			toastWarning("You don't have enough access for this");
			return;
		}
		handleToggleAction(!isOn);
	};

	// const handleToggle = () => {
	// 	dev_role
	// 		? setONPanel(switchItem?.switch_id, !isOn, deviceItem)
	// 		: toastWarning("You don't have enough access for this");
	// };
	const handleClick = async () => {
		const alldevice = getAllDeviceList();
		const selectedDeviceIndex = alldevice?.findIndex((dev) => dev.serial_no === serial_no);
		const timeZoneInfo = await getDeviceInstallation(deviceItem?.device_Id);

		console.log(alldevice[selectedDeviceIndex]?.app_id, "deviceItem=========================>");

		if (alldevice[selectedDeviceIndex]?.app_id > 0) {
			// const encrypted = CryptoJS.AES.encrypt(
			// 	JSON.stringify({ switchId, deviceItem, serial_no, deviceInstallation: timeZoneInfo }),
			// 	DEVICEID_SECRET_KEY,
			// ).toString();
			const encrypted = CryptoJS.AES.encrypt(
				JSON.stringify({
					switchId,
					deviceItem,
					serial_no,
					product_id: deviceItem?.product_id,
					deviceInstallation: timeZoneInfo,
				}),
				DEVICEID_SECRET_KEY,
			).toString();
			navigate(`${ROUTE_PATHS.SWITCH_INFO}?id=${encodeURIComponent(encrypted)}`);
		} else {
			toastError("To proceed, make sure your device is connected for the first time.");
		}
	};

	console.log("switchItem", switchItem);

	return (
		<div
			{...elementProps("SwitchCard_Container")}
			className={`relative flex flex-col  rounded-[1.4rem] border transition-all duration-200 overflow-hidden border-[rgba(216,210,202,0.6)] hover:border-[rgba(216,210,202,1)] hover:shadow-[0_6px_24px_rgba(0,0,0,0.07)] ${
				!connectivity && "opacity-100"
			} `}
			style={{ minHeight: 220, background: theme.colors.card1 }}
			onClick={handleClick}
		>
			{isLoader && (
				<div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 rounded-[1.4rem]">
					<svg
						width="28"
						height="28"
						viewBox="0 0 24 24"
						fill="none"
						stroke="rgba(201,163,95,1)"
						strokeWidth="2.5"
						strokeLinecap="round"
						className="animate-spin"
					>
						<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
					</svg>
				</div>
			)}
			{/* Top icons row */}
			<div className="flex items-start justify-between px-4 pt-4">
				<div className="flex flex-col items-end gap-1.5">
					{/* Lock icon */}
					<div className="text-[rgba(201,163,95,0.7)]">
						{switchItem?.app_switch_lock && <LockIcon />}
					</div>
					{/* Temp On Off icon */}
					<div className="text-[rgba(201,163,95,0.7)]">
						{autoOnoffEnable && <TemperatureIcon color={"#C9A35F"} />}
					</div>
				</div>

				{/* Right icons */}
				<div className="flex flex-col items-end gap-1.5">
					{/* Schedule icon */}
					<div className="text-[rgba(201,163,95,0.7)]">
						{switchItem?.src_name == false && <InventorIcon />}
					</div>
					{/* Dimmer icon */}
					<div className="text-[rgba(201,163,95,0.7)]">
						{switchItem?.is_dimmer_supported && <DimmerControlIcon />}
					</div>
					{/*energy config mode*/}
					<div className="text-[rgba(201,163,95,0.7)]">
						{energySavingMode > 0 && <EnergyIconBg />}
					</div>
					{/* Sense type icon */}
					<div className="text-[rgba(201,163,95,0.7)]">
						{sensType == 1 && suppoted_sensors_relay ? (
							<div
								style={{ backgroundColor: "#FFF5E3" }}
								className="rounded-full  h-8 w-8 flex items-center justify-center"
							>
								<WaterTank_SVG size={25} color={"#C9A35F"} />
							</div>
						) : sensType == 2 && suppoted_sensors_relay ? (
							<MotionSensor_SVG />
						) : sensType == 3 && suppoted_sensors_relay ? (
							<IR_ControlSvg size={30} />
						) : sensType == 4 && suppoted_sensors_relay ? (
							<MultiSensor_SVG />
						) : (
							<></>
						)}
					</div>
				</div>
			</div>

			{/* Device image */}
			<div className="flex-1 flex items-center justify-center px-4 py-3">
				{switchItem?.switch_image ? (
					<img
						src={`${BASEURL}devices/download-switch-image?file_name=${encodeURIComponent(
							switchItem.switch_image,
						)}`}
						alt={switchItem.switch_type}
						className="w-[200px] h-[100px] object-contain"
						onError={(e) => {
							e.currentTarget.style.display = "none";
						}}
					/>
				) : (
					<div className="w-[90px] h-[90px] flex items-center justify-center">
						<svg
							width="56"
							height="56"
							viewBox="0 0 24 24"
							fill="none"
							stroke="rgba(201,163,95,0.3)"
							strokeWidth="1.2"
							strokeLinecap="round"
						>
							<rect x="2" y="3" width="20" height="14" rx="2" />
							<line x1="8" y1="21" x2="16" y2="21" />
							<line x1="12" y1="17" x2="12" y2="21" />
						</svg>
					</div>
				)}
			</div>

			{/* Bottom: name + toggle */}
			<div
				style={{ backgroundColor: theme.colors.card1 }}
				className="flex items-center justify-between py-3 px-4 pb-4 gap-2 "
			>
				<div className="min-w-0">
					<p
						style={{ color: theme.colors.textPrimary }}
						className="text-[14px] font-semibold truncate "
					>
						{switchItem?.switch_name}
					</p>
					<p
						style={{ color: theme.colors.textSecondary }}
						className="text-[11px] text-[rgba(107,107,107,0.7)] truncate mt-0.5"
					>
						{switchItem?.switch_type}
					</p>
				</div>
				<div
					onClick={(e) => {
						e.stopPropagation();
					}}
				>
					{!connectivity ? (
						<DisconnectedSVG />
					) : showOnOffToggle ? (
						<ToggleSwitch
							theme={theme}
							isOn={isOn}
							loading={isLoader}
							onToggle={handleToggle}
							connectivity={connectivity}
							appSwitchLock={switchItem?.app_switch_lock}
						/>
					) : null}
				</div>
			</div>
		</div>
	);
};

// ── MAIN PAGE ────────────────────────────────────────────────────────────────
const Switches = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const userState = useSelector((state) => state.user_state);
	const dispatch = useDispatch();
	const breakPoint = useBreakpoint();
	const isDesktop = breakPoint >= 1024;

	const [switches, setSwitches] = useState([]);
	const [switchData, setSwitchData] = useState(null);
	const [networkError, setNetworkError] = useState(null);
	// const switchDataRef = useRef(null);
	const { theme } = useTheme();

	// const [deviceInstallation, setDeviceInstallation] = useState(null);

	const getDeviceData = async () => {
		const queryParams = new URLSearchParams(location.search);
		const encryptedData = queryParams.get("id");
		if (!encryptedData) return;

		// Decryption / parse failures are not network problems — keep existing behaviour.
		let data;
		try {
			const bytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), DEVICEID_SECRET_KEY);
			const decrypted = bytes.toString(CryptoJS.enc.Utf8);
			data = JSON.parse(decrypted);
		} catch (err) {
			setSwitchData(null);
			//console.error("Decryption failed", err);
			return;
		}

		const deviceData = await getDeviceDataAPI(data);
		if (!deviceData) throw new Error("Network error");
		setSwitchData(deviceData);
		setSwitches(deviceData?.switches || []);
		roomJoinEstablish(deviceData?.serial_no);
		try {
			await settingsUpdateFromDevice(deviceData, dispatch);
		} catch (_) {
			/* non-fatal: device data already loaded */
		}
	};

	const runInitialFetch = () => {
		setNetworkError(null);
		getDeviceData().catch((err) => {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		});
	};

	const roomJoinEstablish = async (serial_no) => {
		socketio_allowToListenFunc(true);
		console.warn("Joining room for serial_no:", serial_no);
		await socketio_room_Join([serial_no]);
	};

	// const periodic_data_reset = useCallback(() => {
	// 	const newData = store.getState().deviceStatus_state.periodic_data;
	// 	reset_periodic_electrical_data1_ProductType_five(switchData?.serial_no, switchData, newData);
	// }, [switchData?.serial_no, switchData]);

	// const periodic_data_update = useCallback(
	// 	async (data) => {
	// 		await periodic_data_update2_ProuctType_five(data);
	// 	},
	// 	[switchData],
	// );
	// useEffect(() => {
	// 	appEventEmitter.on("periodic_data_update", periodic_data_update);
	// 	appEventEmitter.on("periodic_data_reset", periodic_data_reset);
	// 	return () => {
	// 		appEventEmitter.off("periodic_data_update", periodic_data_update);
	// 		appEventEmitter.off("periodic_data_reset", periodic_data_reset);
	// 	};
	// }, [periodic_data_update, periodic_data_reset]);
	// useEffect(() => {
	// 	switchDataRef.current = switchData;
	// }, [switchData]);
	// const leaveRoom = useCallback(() => {
	// 	clearRedux();
	// 	socketioEmit_Events(switchDataRef.current?.serial_no, "9");
	// }, []);
	// const clearRedux = async () => {
	// 	if (switchDataRef.current?.switches?.length > 0) {
	// 		dispatch(removeOnOff(switchDataRef.current?.serial_no));
	// 	}
	// 	dispatch(removeDeviceLoader(switchDataRef.current?.serial_no));
	// 	dispatch(resetConnection());
	// };

	useEffect(() => {
		runInitialFetch();
	}, [location.search]);

	// React Router (v6) handles POP navigation (browser back/forward) with
	// flushSync, which unmounts this component — and removes any popstate
	// listener registered here — before that listener ever gets invoked.
	// window.location.pathname is already updated to the destination by the
	// time this cleanup runs (for both PUSH and POP navigations), so check it
	// here instead of relying on a popstate listener.
	useEffect(() => {
		return () => {
			if (window.location?.pathname === ROUTE_PATHS.DEVICES) {
				leaveRoom();
			}
		};
	}, []);

	useEffect(() => {
		appEventEmitter.on("instantonoffstatus", instantonoffstatusFunc);
		appEventEmitter.on("currentDeviceStatus", createNotify);
		return () => {
			appEventEmitter.off("instantonoffstatus", instantonoffstatusFunc);
			appEventEmitter.off("currentDeviceStatus", createNotify);
		};
	}, []);

	const roomName = switchData?.name;
	const categoryImage = switchData?.catagory_image;
	const breadcrumb =
		switchData?.location_ancestors?.length > 0
			? [...switchData?.location_ancestors, switchData?.location_name].join(" > ")
			: switchData?.location_name || "";

	return (
		<div {...elementProps("Switches_Container")} className="flex flex-col min-h-screen">
			{/* ── HEADER ── */}
			<ScreenHeader
				title={switchData?.name || "Hall Devices"}
				subtitle={isDesktop ? "Manage and control all smart devices in this room." : null}
				onBack={() => {
					window.history.back();
				}}
				rightSlot={
					isDesktop ? (
						<button
							{...elementProps("Switches_DeviceSettingsButton")}
							onClick={() => {
								const encrypted = CryptoJS.AES.encrypt(
									JSON.stringify({
										switchId: switchData?.switch_id,
										serial_no: switchData?.serial_no,
										product_id: switchData?.product_id,
									}),
									DEVICEID_SECRET_KEY,
								).toString();
								navigate(`${ROUTE_PATHS.DEVICE_SETTINGS}?id=${encodeURIComponent(encrypted)}`, {
									state: {
										serial_no: switchData?.serial_no,
										product_id: switchData?.product_id,
										access: switchData?.dev_role || null,
									},
								});
							}}
							className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[rgba(201,163,95,1)] text-white text-[13.5px] font-medium border-none cursor-pointer hover:opacity-85 transition-opacity"
						>
							Device Settings
						</button>
					) : (
						<ContextMenu
							items={[
								{
									label: "Device Settings",
									onClick: () => {
										const encrypted = CryptoJS.AES.encrypt(
											JSON.stringify({
												switchId: switchData?.switch_id,
												serial_no: switchData?.serial_no,
												product_id: switchData?.product_id,
											}),
											DEVICEID_SECRET_KEY,
										).toString();
										navigate(`${ROUTE_PATHS.DEVICE_SETTINGS}?id=${encodeURIComponent(encrypted)}`, {
											state: {
												serial_no: switchData?.serial_no,
												product_id: switchData?.product_id,
												access: switchData?.dev_role || null,
											},
										});
									},
								},
							]}
						/>
					)
				}
			/>

			{/* ── ROOM INFO CARD ── */}
			<div
				style={{ background: theme.colors.card1 }}
				className="w-full  rounded-3xl border border-[rgba(216,210,202,0.5)] flex items-center gap-5 px-5 py-4 mt-4 mb-5"
			>
				{/* Room image */}
				<div
					style={{ backgroundColor: theme.colors.card2 }}
					className="w-[110px] h-[90px] rounded-[14px] overflow-hidden flex-shrink-0 bg-[rgba(244,244,244,1)]"
				>
					{categoryImage ? (
						<img
							src={`${BASEURL}users/v2/download-room-images?user_id=${
								userState?.shareScreen?.isSharedScreen
									? userState?.shareScreen?.user_id
									: userState?.user_id
							}&file_name=${encodeURIComponent(categoryImage)}`}
							alt={roomName}
							className="w-full h-full object-cover"
							onError={(e) => {
								e.currentTarget.style.display = "none";
							}}
						/>
					) : (
						<div
							style={{ backgroundColor: theme.colors.card2 }}
							className="w-full h-full flex items-center justify-center "
						>
							<span style={{ color: theme.colors.primaryBrand }} className="text-[22px] font-bold ">
								{`${roomName?.[0] || ""}${roomName?.[roomName?.length - 1] || ""}`.toUpperCase()}
							</span>
						</div>
					)}
				</div>

				{/* Room details */}
				<div style={{ color: theme.colors.textSecondary }} className="flex flex-col gap-1 min-w-0">
					<h3
						style={{ color: theme.colors.textPrimary }}
						className="text-[20px] font-bold  leading-tight truncate"
					>
						{roomName}
					</h3>
					<p className="text-[13px] font-medium">
						{switchData?.dev_role == 1
							? "Full Access"
							: switchData?.dev_role == 2
								? "Partial Access"
								: switchData?.dev_role == 3
									? "view only"
									: "Owner"}
					</p>
					{breadcrumb && <p className="text-[12px] font-medium truncate">{breadcrumb}</p>}
				</div>
			</div>

			{/* ── SWITCH GRID ── */}
			<div className="flex-1 overflow-y-auto">
				{networkError ? (
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ minHeight: 320 }}
					/>
				) : (
					<div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
						{switches.map((switchItem, index) => (
							<SwitchCard
								key={switchItem._id || index}
								switchItem={switchItem}
								deviceItem={switchData}
								theme={theme}
							/>
						))}

						{/* Empty state */}
						{switches.length === 0 && (
							<div className="col-span-full flex flex-col items-center justify-center py-20 gap-3">
								<svg
									width="48"
									height="48"
									viewBox="0 0 24 24"
									fill="none"
									stroke="rgba(201,163,95,0.35)"
									strokeWidth="1.5"
									strokeLinecap="round"
								>
									<rect x="2" y="3" width="20" height="14" rx="2" />
									<line x1="8" y1="21" x2="16" y2="21" />
									<line x1="12" y1="17" x2="12" y2="21" />
								</svg>
								<p className="text-[15px] font-semibold text-[rgba(28,28,30,0.5)]">
									No switches found
								</p>
								<p className="text-[13px] text-[rgba(107,107,107,0.6)]">
									This device has no configured switches
								</p>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default Switches;
