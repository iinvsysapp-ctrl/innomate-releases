import { useCallback, useEffect, useMemo, useState } from "react";
import styles from "../styles/HomeScreen.module.css";
import { getApiCall } from "../auth/Api.js";
import { useDispatch, useSelector } from "react-redux";
import eventEmitter from "../store/eventemitter.js";

import {
	allDeviceUpdate,
	applicationStateUpdateFunc,
	driverAbstraction_Func,
	energySavingModeUpdateFunc,
	instantOnOffstatusUpdate,
	periodic_data_update_ProuctType_five,
	periodicDataUpdate,
	scheduleUpdateFromDevice,
	setConnectionUpdate,
	setON,
	socketconnectionfunction,
	userControlParamsUpdate,
} from "../core/homeFunctionality.js";
import { setSwitchesDetails_Temp } from "../helper/pojoFile/common_pojo.js";
import { createNotify, Device_power_on } from "../core/listener.js";
import MultiProduct_DeviceCard from "./MultiProduct_DeviceCard.js";
import Pagination from "../components/Pagination.js";
import {
	PanelAllInformation_Update,
	reset_Loader,
	reset_OnOff,
	reset_Panel_data,
	reset_Periodic_data,
} from "../store/action.js";
import BreadCrumbsName from "./BreadCrumbsName.js";
import OptionCard from "./OptionCard.js";
import DeviceList from "./DeviceList.js";
import Card_Skeleton from "./Skeleton_Loader/Card_Skeleton.js";
import {
	resetPanelInfo,
	setAssociativeDevice,
	setPanelInfo,
} from "@packages/shared/src/redux/slice/associativeDevice_slice.js";
import { store } from "@packages/shared";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";
import {
	resetDeviceLoader,
	resetOnOff,
	resetPeriodic,
} from "@packages/shared/src/redux/slice/deviceStatus_slice.js";

const productMap = {
	0: "smAmpMax",
	1: "smaZer",
	6: "sZephyr",
	7: "vidhyuraksha",
};

const MultiProduct = ({ multiUnlinked, panelUnlinked }) => {
	const [showOptions, setShowOptions] = useState(false);

	const view = localStorage.getItem("View") || "multi";

	const selected_id = useSelector((state) => state.seletedId);

	const devices = useSelector((state) => state.deviceDetails_state.associativeDevice);

	const associativeDevice = useMemo(() => {
		return devices.filter((device) => {
			if (view === "multi") {
				return device.serial_no?.slice(0, 3) !== "SPL";
			} else {
				return device.serial_no?.slice(0, 3) === "SPL";
			}
		});
	}, [devices, view]);

	const dispatch = useDispatch();
	const user_id = useSelector((state) => state.user_state.user_id);
	const [selectedDevice, setSelectedDevice] = useState("all");
	const [loading, setLoading] = useState(true);
	const [loaderIndex, setLoaderIndex] = useState(-1);

	const [devicePage, setDevicePage] = useState(1);
	const [totalDevicePages, setTotalDevicePages] = useState(1);

	const [fields, setFields] = useState(() => {
		const stored = localStorage.getItem("fields");
		try {
			return stored ? JSON.parse(stored) : [];
		} catch (e) {
			console.error("Invalid JSON in localStorage:", e);
			return [];
		}
	});

	const [fieldValues, setFieldValues] = useState([]);

	const [breadCrumbField, setBreadCrumbField] = useState(() => {
		const stored = localStorage.getItem("BreadCrumbs");
		try {
			return stored ? JSON.parse(stored) : [];
		} catch (e) {
			console.error("Invalid JSON in localStorage:", e);
			return [];
		}
	});
	const selectedIdState =
		breadCrumbField.length > 0 ? breadCrumbField[breadCrumbField.length - 1]._id : null;
	const [selectedId, setSelectedId] = useState(selected_id || selectedIdState);
	const handleOnOff = (serial_no) => {
		setON(0, serial_no);
		setLoaderIndex(serial_no);

		const interval = setInterval(() => {
			const connection = store.getState().deviceStatus_state.connection[serial_no]?.connection;
			if (!connection) {
				setLoaderIndex(-1);
				clearInterval(interval);
			}
		}, 1000);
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
		await driverAbstraction_Func(data);
	};

	const user_control_params_update = async (data) => {
		await userControlParamsUpdate(data);
	};
	const loaderFunc = (data) => {
		setLoaderIndex(data);
	};

	useEffect(() => {
		const fetchAllData = async () => {
			try {
				setLoading(true);
				dispatch(setAssociativeDevice([]));
				let currentId = null;

				if (breadCrumbField.length === 0) {
					const res = await getApiCall({}, `/web/users/getTitle?userId=${user_id}&name=Title`);
					const locations = res.body.locations || [];
					setFields(locations);

					currentId = locations[0]?._id;
					setSelectedId(currentId);
				} else {
					currentId = breadCrumbField[breadCrumbField.length - 1]?._id;
					setSelectedId(currentId);
				}

				if (!currentId) return;

				const resField = await getApiCall(
					{},
					`/web/users/getFieldValue?userId=${user_id}&Id=${currentId}&page=1&limit=18`,
				);
				setFieldValues(resField.body.firstLevel || []);

				const resDevices = await getApiCall(
					{},
					`/web/devices/getFilteredDevice?id=${currentId}&userId=${user_id}&page=${devicePage}&limit=10&fetch_all_devices=false${view ? `&product_id=${view}` : ""}`,
				);

				const newDevices = resDevices.body.devices || [];
				console.error("NEW DEVICES:", JSON.stringify(newDevices));

				const existingSerials = associativeDevice.map((d) => d.serial_no);
				const newlyAddedDevices = newDevices.filter((d) => !existingSerials.includes(d.serial_no));
				if (newlyAddedDevices.length > 0) {
					dispatch(await reset_Periodic_data());
					dispatch(await reset_Panel_data());
					dispatch(await resetDeviceLoader());
					dispatch(await reset_OnOff());
					socketconnectionfunction(newlyAddedDevices);
				}

				const updatedDevices = updateAssociativeDevices(associativeDevice, newDevices);
				console.warn("updated devicessss", updatedDevices);

				if (updatedDevices.length) {
					let list = {};
					updatedDevices.forEach((item) => {
						if (item?.device_details?.switches_details?.length) {
							list[item.serial_no] = {
								switches_details: item?.device_details?.switches_details,
								node_type: item?.device_details?.node_type,
							};
						}
						item?.device_details?.switches_details?.map((data) => {
							let updateData = {
								serial_no: item.serial_no,
								relayId: String(data.switch_id),
								settings: {
									timer_dur: data.timer_dur,
									isTimerON: data.isTimerON,
								},
							};

							store.dispatch(updateDeviceSettings(updateData));
						});
						let region = item?.region;
						let timeZone = item?.timezone;
						let timezoneUpdate = {
							serial_no: item.serial_no,
							settings: {
								region,
								timeZone,
							},
						};
						store.dispatch(updateDeviceSettings(timezoneUpdate));
					});

					setSwitchesDetails_Temp(list);
					console.warn("list panel info", list);
					dispatch(setPanelInfo(list));
				}
				dispatch(setAssociativeDevice(updatedDevices));

				setDevicePage(resDevices.body.page);
				setTotalDevicePages(resDevices.body.totalPages);
			} catch (err) {
				console.error("Error fetching all data:", err);
			} finally {
				setLoading(false);
			}
		};

		fetchAllData();
	}, [breadCrumbField, devicePage, view]);

	const fetchDevices = async (parentId, searchQuery) => {
		try {
			const minDelay = new Promise((resolve) => setTimeout(resolve, 500));

			let productId = view || "multi";

			console.log("parentid receeee", parentId, "user", user_id, "devicePage", devicePage);
			const apiCall = getApiCall(
				{},
				`/web/devices/getFilteredDevice?id=${parentId}&userId=${user_id}&page=${devicePage}&limit=10&search_query=${encodeURIComponent(
					searchQuery || "",
				)}&fetch_all_devices=false${productId ? `&product_id=${productId}` : ""}`,
			);

			const [res] = await Promise.all([apiCall, minDelay]);

			const newDevices = res.body.devices || [];
			console.error(newDevices, "newDevices======================>");

			const existingSerials = associativeDevice.map((d) => d.serial_no);
			const newlyAddedDevices = newDevices.filter((d) => !existingSerials.includes(d.serial_no));

			if (newlyAddedDevices.length > 0) {
				dispatch(resetPeriodic());
				dispatch(resetPanelInfo());
				dispatch(resetDeviceLoader());
				dispatch(resetOnOff());
				socketconnectionfunction(newlyAddedDevices);
			}

			console.log("responsssssssss", res.body);
			setDevicePage(res.body.page);
			setTotalDevicePages(res.body.totalPages);

			let updatedDevices = updateAssociativeDevices(associativeDevice, newDevices);
			if (updatedDevices.length) {
				let list = {};
				updatedDevices.forEach((item) => {
					if (item?.device_details?.switches_details?.length) {
						list[item.serial_no] = {
							switches_details: item?.device_details?.switches_details,
							node_type: item?.device_details?.node_type,
						};
					}
				});
				setSwitchesDetails_Temp(list);
				console.warn("list panel info", list);
				dispatch(setPanelInfo(list));
			}

			dispatch(setAssociativeDevice(updatedDevices));
		} catch (err) {
			console.error("Error fetching leaf nodes:", err);
		} finally {
			setLoading(false);
		}
	};

	const updateAssociativeDevices = (reduxDevices, serverDevices) => {
		if (!serverDevices) return [];

		const reduxDeviceMap = {};
		reduxDevices?.forEach((device) => {
			reduxDeviceMap[device.serial_no] = device;
		});
		const updatedDevices = serverDevices.map((serverDevice) => {
			const reduxDevice = reduxDeviceMap[serverDevice.serial_no];
			if (reduxDevice) {
				return {
					...serverDevice,
					device_details: {
						...serverDevice.device_details,
					},
					current: reduxDevice?.current,
					power: reduxDevice?.power,
					voltage: reduxDevice?.voltage,
					temp: reduxDevice?.temp,
					temp_connect_status: reduxDevice?.temp_connect_status,
					eleTempQueryStatus: reduxDevice?.eleTempQueryStatus,
					temperQueryStatus: reduxDevice?.temperQueryStatus,
					connection: reduxDevice?.connection,
					onOffStatus: reduxDevice?.onOffStatus,
					energy_config_mode: reduxDevice?.energy_config_mode,
					high_temp_thrs: reduxDevice?.high_temp_thrs,
					low_temp_thrs: reduxDevice?.low_temp_thrs,
					auto_onoff_enable: reduxDevice?.auto_onoff_enable,
					enable_high_volt: reduxDevice?.enable_high_volt,
					enable_low_volt: reduxDevice?.enable_low_volt,
					low_volt_thrs: reduxDevice?.low_volt_thrs,
					high_volt_thrsh: reduxDevice?.high_volt_thrsh,
				};
			}
			return serverDevice;
		});
		console.warn("updatedDevices", updatedDevices);

		return updatedDevices;
	};

	const filteredDevicesList = associativeDevice?.filter((device) => {
		if (view === "multi") {
			const isDropdownMatch =
				(selectedDevice === "all" || productMap[device.product_Id] === selectedDevice) &&
				device.product_Id !== 5;
			return isDropdownMatch;
		} else {
			return device.product_Id === 5;
		}
	});

	const periodicHandler = (data) => {
		const view = localStorage.getItem("View")?.toLowerCase().trim() || "multi";

		if (view === "multi") {
			periodicDataUpdate(data);
		} else {
			periodic_data_update_ProuctType_five(data);
		}
	};

	useEffect(() => {
		eventEmitter.on("setConnection", setConnectionFunc);
		eventEmitter.on("instantonoffstatus", instantOnOffstatusFunc);
		eventEmitter.on("user_control_params_update", user_control_params_update);
		eventEmitter.on("periodic_data_update", periodicHandler);

		eventEmitter.on("currentDeviceStatus", createNotify);
		eventEmitter.on("DevicePowerOn", Device_power_on);
		eventEmitter.on("alldeviceUpdate", allDevicesFunc);
		eventEmitter.on("loaderCallFunc", loaderFunc);
		eventEmitter.on("energy_drive_config", energy_drive_config_update);
		eventEmitter.on("energy_saving_update", Energy_Saving_Update_Func);
		return () => {
			eventEmitter.off("setConnection", setConnectionFunc);
			eventEmitter.off("instantonoffstatus", instantOnOffstatusFunc);
			eventEmitter.off("user_control_params_update", user_control_params_update);
			eventEmitter.off("periodic_data_update", periodicHandler);

			eventEmitter.off("currentDeviceStatus", createNotify);
			eventEmitter.off("DevicePowerOn", Device_power_on);
			eventEmitter.off("alldeviceUpdate", allDevicesFunc);
			eventEmitter.off("loaderCallFunc", loaderFunc);
			eventEmitter.off("energy_drive_config", energy_drive_config_update);
			eventEmitter.off("energy_saving_update", Energy_Saving_Update_Func);
		};
	}, []);

	const fetchSearchFieldResults = async (query) => {
		try {
			console.log("Query:", query);
			const searchQuery = query.trim();
			console.log(searchQuery, "searchQuery", fields);

			const response = await getApiCall(
				{},
				`/web/users/getSearchFieldData?userId=${user_id}&search=${encodeURIComponent(searchQuery)}&parentId=${
					breadCrumbField.length ? breadCrumbField[breadCrumbField?.length - 1]?._id : fields[0]._id
				}`,
			);

			console.log(response, "response==============>");

			const data = response.body.results;
			console.log("Searched data:", data);

			setFieldValues(
				data?.map((item) => ({
					_id: item._id,
					value: item.value,
				})),
			);
		} catch (error) {
			console.error("Error fetching search results:", error);
		}
	};

	const searchFunc = (value) => {
		fetchDevices(selectedId, value);
	};

	const searchField = (value) => {
		fetchSearchFieldResults(value);
	};

	return (
		<>
			{showOptions && (
				<OptionCard
					searchField={searchField}
					setShowOptions={setShowOptions}
					fields={fields}
					option={fieldValues}
					breadCrumbField={breadCrumbField}
					setBreadCrumbField={setBreadCrumbField}
				/>
			)}
			<div className={styles.searchBarContainer}>
				<BreadCrumbsName
					fields={fields}
					searchField={searchFunc}
					setShowOptions={setShowOptions}
					showOptions={showOptions}
					breadCrumbField={breadCrumbField}
					setBreadCrumbField={setBreadCrumbField}
					multiUnlinked={multiUnlinked}
					panelUnlinked={panelUnlinked}
				/>
			</div>

			<div className="deviceList">
				{loading ? (
					Array(10)
						.fill()
						.map((_, i) => <Card_Skeleton key={i} />)
				) : filteredDevicesList?.length !== 0 ? (
					filteredDevicesList?.map((ele, ind) =>
						view === "multi" ? (
							<MultiProduct_DeviceCard
								key={ele.serial_no}
								index={ind}
								data={ele}
								serial_no={ele.serial_no}
								deviceName={ele.name}
								associativeDevice={associativeDevice}
								onOffFunc={() => handleOnOff(ele.serial_no, ele)}
								loader={loaderIndex}
							/>
						) : (
							<DeviceList key={ind} serial_no={ele.serial_no} />
						),
					)
				) : (
					<div className={styles.noDeviceContainer}>
						<p className={styles.noDeviceText}>No device found</p>
					</div>
				)}
			</div>
			<div
				style={{
					width: "100%",
					height: "8vh",
					display: "flex",
					justifyContent: "center",
					alignItems: "center",
					position: "relative",
				}}
			>
				<Pagination
					currentPage={devicePage}
					totalPages={totalDevicePages}
					onPageChange={setDevicePage}
				/>
			</div>
		</>
	);
};

export default MultiProduct;
