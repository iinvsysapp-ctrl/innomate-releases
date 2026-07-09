import React, { useState, useEffect, useRef } from "react";
import { SafeAreaView, View, Platform, Text } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import LinearGradient from "react-native-linear-gradient";
import Globalstrings from "../Localisation/Localisation";
import { height, PRIMARY_COLOR } from "../../config/theme";
import BackIcon from "../screenComponents/BackIcon";
import { AuthContext } from "../../Store/context";
// import EventEmitter from "react-native-eventemitter";
import {
	appEventEmitter,
	auto_OnOff_Temperature,
	calculateEndTimeFromDuration,
	convertToTimezone,
	get_existing_all_index,
	get_new_index,
	getAllDeviceList,
	getDateInTimezone,
	queryAlaram,
	setAlram,
	log,
	elementProps,
	getDeviceTimeZone,
	getlastSchedule_Synced,
	setlastSchedule_Synced,
	DialogService,
} from "@packages/shared";
import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import { toastShow } from "../screenComponents/All_toast";
import ScheduleSelector from "../../components/scheduleSelector";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import Edit from "./SchedulerEdit_Module/Scheduler_edit";

import ScheduleList from "./Schedule_list";
import ScheduleNav from "./Schedule_Navbar";
import YourSchedules from "./YourSchedules";
import SyncDevice from "./SyncDevice";
import { useSelector } from "react-redux";
import { PRODUCT_TYPE } from "../../constants";
import SwitchScheduleComponent from "./scheduler_component/switch_schedule_component";
// var infoLog = "[info] ";
var Js = "Scheduler.js";

const Scheduler = ({ route, navigation }) => {
	const [ScrollAutoHours, setScrollAutoHours] = useState();
	const [ScrollAutoMinutes, setScrollAutoMinutes] = useState();
	const [ScrollAutoAMPM, setScrollAutoAMPM] = useState();
	const [endHours, setEndhours] = useState("");
	const [endMinutes, setEndMinutes] = useState("");
	const [endAMPM, setEndAMPM] = useState("");
	const [view, setView] = useState(false);
	const [show_edit, setShow_edit] = useState(false);
	const [edit_index, setEdit_index] = useState(null);
	const [edit_data, setEdit_data] = useState({});
	const [scheduledata, setScheduledata] = useState([]);
	const [indexselected, setSelectedindex] = useState(0);
	const [syncdevice, setSyncdevice] = useState(false);
	const [onCreate, setOnCreate] = useState(false);
	const [scheduleType, setScheduleType] = useState("");
	const { loginState } = React.useContext(AuthContext);

	const { selectedDevice, app_id } = route.params;
	const switchData = route?.params?.switchData || null;
	const associative_devices = route?.params?.deviceData || null;
	const [allDevices] = useState(associative_devices);
	const isFirstMount = useRef(true);

	const deviceName = route?.params?.deviceName || "Device Name";
	const deviceInstallation = route?.params?.deviceInstallation || {};
	const devRole = route?.params?.dev_role || null;
	const max_alaram =
		allDevices.max_alaram_supported > 0 ? allDevices?.max_alaram_supported : 16;
	const InitialDuration = 0;

	const connectivity = useSelector(
		(state) => state.deviceStatus_state.connection[allDevices?.serial_no]?.connection || false,
	);

	const settingsDetails = useSelector(
		(state) => state.settings_state?.settings_data?.[allDevices?.serial_no],
	);
	const autoOnoffEnableLive = settingsDetails?.auto_onoff_enable;

	const goBackFromEdit = () => {
		navigation.addListener("beforeRemove", (e) => {
			let firstback;
			let secondback;
			setView((latest) => {
				firstback = latest;
				return latest;
			});
			setShow_edit((latest) => {
				secondback = latest;
				return latest;
			});
			if (firstback) {
				setView(false);
				e.preventDefault();
			} else if (secondback) {
				setShow_edit(false);
				e.preventDefault();
			}
		});
	};

	useEffect(() => {
		goBackFromEdit();
		log.sys("ENTERING SCHEDULER SCREEN...");
		fetchData();
		appEventEmitter.on("Schedule_data_setup", acksetup);
		appEventEmitter.on("device_schedule_updated", fetch_schedule);
		return () => {
			appEventEmitter.off("Schedule_data_setup", acksetup);
			appEventEmitter.off("device_schedule_updated", fetch_schedule);
		};
	}, []);

	useEffect(() => {
		if (isFirstMount.current) {
			isFirstMount.current = false;
			return;
		}
		Storetime();
		onDataChange();
	}, [scheduledata]);

	useEffect(() => {
		var is_mount = true;
		var timeout = 0;
		if (syncdevice) {
			timeout = 5000;
			setTimeout(() => {
				is_mount ? setSyncdevice(false) : null;
			}, timeout);
		}
		return () => {
			is_mount = false;
		};
	}, [syncdevice]);

	// const checkAuto_tempONOFF = (onDisableAutoMode) => {
	// 	if (
	// 		associative_devices[selectedDevice]?.auto_onoff_enable &&
	// 		(PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)
	// 	) {
	// 		DialogService.show({
	// 			model: 3,
	// 			title: Globalstrings.scheduler,
	// 			desc: Globalstrings.schedule_desc_to_Temp,
	// 			but1Text: Globalstrings.no,
	// 			but2Text: Globalstrings.yes,
	// 			but1Func: () => {},
	// 			but2Func: async () => {
	// 				if (connectivity) {
	// 					var data = {
	// 						high_temp_thrs: Number(allDevices[selectedDevice]?.high_temp_thrs),
	// 						auto_onoff_enable: !allDevices[selectedDevice]?.auto_onoff_enable,
	// 						sch_ovr_auto_onoff: allDevices[selectedDevice]?.sch_ovr_auto_onoff,
	// 						low_temp_thrs: Number(allDevices[selectedDevice]?.low_temp_thrs),
	// 					};
	// 					data.setorquery = 1;
	// 					var { frame, trancact } = await auto_OnOff_Temperature(data);

	// 					sendMessage(frame, allDevices[selectedDevice].serial_no);

	// 					onDisableAutoMode?.();
	// 				}
	// 			},
	// 		});

	// 		return false;
	// 	}
	// 	return true;
	// };

	const checkAuto_tempONOFF = () => {
		return new Promise((resolve) => {
			// if (associative_devices?.auto_onoff_enable && (PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)) {
			if (autoOnoffEnableLive) {
				DialogService.show({
					model: 3,
					title: Globalstrings.scheduler,
					desc: Globalstrings.schedule_desc_to_Temp,
					but1Text: Globalstrings.no,
					but2Text: Globalstrings.yes,
					but1Func: () => resolve(false),
					but2Func: async () => {
						if (connectivity) {
							const data = {
								high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
								// auto_onoff_enable: !allDevices?.auto_onoff_enable,
								auto_onoff_enable: !autoOnoffEnableLive,
								sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff || 0,
								low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
								setorquery: 1,
							};

							const { frame } = await auto_OnOff_Temperature(data);
							sendMessage(frame, allDevices.serial_no, undefined, undefined, undefined, 48);

							resolve(true);
						} else {
							resolve(false);
						}
					},
				});
			} else {
				resolve(true);
			}
		});
	};

	const onDataChange = async () => {
		var scheduleTemp = scheduledata ? [...scheduledata] : [];
		log.sys("SCHEDULE", scheduleTemp);
		var synced = scheduleTemp.filter(function (el) {
			return el.synced == false;
		});
		log.sys("UN_SYNCED LENGTH", synced.length);
		if (synced.length > 0 && connectivity) {
			setSchedule_device();
		} else {
			log.sys("CONNECTIVITY", connectivity);
		}
	};

	const fetch_schedule = () => {
		fetchData();
	};

	const setSchedule_device = async () => {
		setSyncdevice(true);
		var scheduleTemp = scheduledata ? [...scheduledata] : [];
		var schedules = scheduleTemp.filter(function (element) {
			return element.synced == false;
		});
		log.sys("SCHEDULES TO SEND TO DEVICE", schedules);
		var { frame, data, trancact } = await setAlram(schedules);
		log.sys("MSG_ID 19 SET_MSG FRAME DATA: TRANCACT", { frame: JSON.stringify(frame), data2: JSON.stringify(
			data,
		), trancact: JSON.stringify(trancact) });

		sendMessage(
			frame,
			allDevices?.serial_no,
			undefined,
			undefined,
			undefined,
			"19",
			trancact,
			data,
		);
	};

	const acksetup = async (data) => {
		log.sys("SCHEDULE DEVICE RESPONSE", { data: JSON.stringify(data), set_response: data?.schedule[0]?.set_response });

		if (data.setorquery === 1) {
			if (data?.schedule[0]?.set_response == 1) {
				var scheduleTemp = await getAsyncStorage("ScheduleConfig");
				scheduleTemp = scheduleTemp[allDevices?.serial_no];
				if (scheduleTemp) {
					scheduleTemp.map(function (element) {
						element.synced = true;
					});
					scheduleTemp.forEach((element, index) => {
						if (element.enable_disable == 0 && element.toggle == true) {
							scheduleTemp.splice(index, 1);
						}
					});
					setScheduledata(scheduleTemp);
				}
				setSyncdevice(false);
			} else if (data?.schedule[0]?.set_response == 2) {
				setSyncdevice(false);
				log.sys("ACKNOWLEDGEMENT FOR SCHEDULE SET RESPONSE DUE TO POWER FAILURE");
			} else {
				setSyncdevice(false);
				log.sys("MAXIMUM SCHEDULE EXISTS");
				toastShow(Globalstrings.maximumScheduleExistsForYourDeviceIfNeedsModifyExistingSchedule);
			}
		} else if (data.setorquery === 0) {
			let lastSynced = getlastSchedule_Synced();

			lastSynced
				? (await setAsyncStorage(
						["Scheduler_last_synced"],
						[lastSynced],
						"Schedule_update_from_device " + Js,
				  ),
				  setlastSchedule_Synced({}))
				: null;
			data.schedule = data.schedule.filter(function (element) {
				return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
			});
			let scheduleTemps = await getAsyncStorage("ScheduleConfig");
			log.sys("RETRIEVING SCHEDULE DATA FROM THE APPLiCATION LOCAL STORAGE", scheduleTemps);
			scheduleTemps = scheduleTemps ? scheduleTemps : {};
			let scheduledata =
				scheduleTemps[data.serial_no]?.length > 0 ? scheduleTemps[data.serial_no] : data.schedule;

			scheduledata = scheduledata.filter(function (element) {
				return element.appid == app_id;
			});

			data.schedule.forEach(function (element) {
				if (element?.appid != app_id) {
					scheduledata.push(element);
				}
			});

			scheduleTemps[data.serial_no] = scheduledata;

			log.sys("BEFORE SAVING THE SCHEDULE DATA TO LOCAL STORAGE", scheduleTemps);
			await setAsyncStorage(
				["ScheduleConfig"],
				[scheduleTemps],
				"Schedule_update_from_device " + Js,
			);
			await fetchData();
		}
	};

	const Storetime = async () => {
		if (scheduledata != null) {
			try {
				var scheduleconfig = await getAsyncStorage("ScheduleConfig");
				scheduleconfig = scheduleconfig ? scheduleconfig : {};
				scheduleconfig[allDevices?.serial_no] = scheduledata;

				await setAsyncStorage(
					["ScheduleConfig"],
					[scheduleconfig],
					"Storetime Scheduler.android.js",
				);
			} catch (e) {
				log.err("IN SETTING SCHEDULE IN LOCAL STORAGE", e);
			}
		}
	};

	//set = 1, query = 0

	//gets the data from local storage
	async function fetchData() {
		var scheduleconfig = await getAsyncStorage("ScheduleConfig");
		scheduleconfig = scheduleconfig;
		log.sys("LOCAL STORAGE SCHEDULE", scheduleconfig);
		if (scheduleconfig && scheduleconfig[allDevices?.serial_no]) {
			let scheduleTemp = scheduleconfig[allDevices?.serial_no];
			let date = new Date();
			if (PRODUCT_TYPE == "5") {
				const timeZone = getDeviceTimeZone();
				const ZoneDate = getDateInTimezone(date, timeZone?.timezone);
				date = ZoneDate.originalDate;
			}
			scheduleTemp.forEach(function (element, index) {
				var time = element.selectedtime;
				let t1 = new Date(time);
				// t1.setSeconds(10);
				t1 = Math.floor(t1.getTime() / 1000 + element.heatingduration * 60);

				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid == app_id
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
					scheduleTemp[index].synced = true;
				}
				//for other schedules disable implementation.
				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid != app_id
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
				}
			});
			setScheduledata(scheduleTemp);
		}
	}

	const getHourMinute = (selectedtime, useTimezone) => {
		if (useTimezone) {
			// Change timezone here if needed
			// const date = getDateInTimezone(selectedtime.getTime(), "Asia/Dubai");
			const timeZone = getDeviceTimeZone();
			const date = convertToTimezone(selectedtime, timeZone.timezone);
			return { hour: date.hour, minute: date.minute };
		}

		const date = new Date(selectedtime);
		return { hour: date.getHours(), minute: date.getMinutes() };
	};

	const applyTimeToUI = (hour24, minute, duration) => {
		let hour12;
		let meridiem;

		if (hour24 === 0) {
			hour12 = 12;
			meridiem = "AM";
		} else if (hour24 === 12) {
			hour12 = 12;
			meridiem = "PM";
		} else if (hour24 > 12) {
			hour12 = hour24 - 12;
			meridiem = "PM";
		} else {
			hour12 = hour24;
			meridiem = "AM";
		}

		setScrollAutoHours(hour12);
		setScrollAutoMinutes(minute);
		setScrollAutoAMPM(meridiem);

		const endtime = calculateEndTimeFromDuration(
			hour12,
			minute,
			meridiem,
			Math.floor(duration / 60),
			duration % 60,
		);

		setEndhours(endtime.endHour);
		setEndMinutes(endtime.endMinute);
		setEndAMPM(endtime.endMeridiem);
	};

	const scheduleEdit = (scheduleTemp, useTimezone = false) => {
		log.sys("SCHEDULE DATA IN scheduleEdit", scheduleTemp);

		const { hour, minute } = getHourMinute(scheduleTemp.selectedtime, useTimezone);

		applyTimeToUI(hour, minute, scheduleTemp.heatingduration);

		if (scheduleTemp.appid == app_id) {
			setEdit_data(scheduleTemp);
			setEdit_index(scheduleTemp.index);
			setShow_edit(true);
		}

		return scheduleTemp;
	};

	const handledelete = async (ind, id) => {
		setShow_edit(false);
		log.sys("Data", ind);
		let scheduleTemp = scheduledata ? [...scheduledata] : [];
		var position = scheduleTemp?.findIndex(function (ele) {
			return ele.index == ind;
		});
		log.sys("SCHEDULE INDEX: SCHEDULE POSITION INDEX", { ind, position, data3: JSON.stringify(
			scheduleTemp[position],
		) });

		if (scheduleTemp[position].enable_disable == 0 && scheduleTemp[position].synced == true) {
			scheduleTemp.splice(position, 1);
			toastShow(Globalstrings.thisScheduleHasBeenDeleted);
			setScheduledata(scheduleTemp);
		} else {
			scheduleTemp[position].enable_disable = 0;
			scheduleTemp[position].synced = false;
			toastShow(Globalstrings.thisScheduleHasBeenDeleted);
			setScheduledata(scheduleTemp);
		}
	};

	const onsaving = (data, index, id) => {
		setShow_edit(false);
		log.sys("SCHEDULE TO BE SAVED: INDEX: ONCREATE", { data: JSON.stringify(data), index, data3: id + " " + onCreate });
		var scheduleTemp = scheduledata ? [...scheduledata] : [];
		if (onCreate) {
			scheduleTemp.push(data);
		} else {
			scheduleTemp.find((ele, indexx) => {
				if (ele.appid == app_id && index == ele.index) {
					scheduleTemp[indexx] = data;
				}
			});
		}
		log.sys("SCHEDULES AFTER SAVED", scheduleTemp);

		setScheduledata(scheduleTemp);
		onCreate
			? toastShow("schedule Added successfully")
			: toastShow("schedule saved successfully");
	};

	const Oncanceling = (data) => {
		setShow_edit(false);
	};

	const toggleSwitch = async (hh, mm, index, toggle, item) => {
		log.sys("TOGGLE SWITCH SCHEDULE", { time: hh + "" + mm, toggleInfo: index + "" + toggle });
		let scheduleTemp = scheduledata ? [...scheduledata] : [];
		let i = index;
		if (PRODUCT_TYPE == "5") {
			i = scheduleTemp.findIndex((s) => s.relay_id === item.relay_id && s.index === item.index);
		}
		if (scheduleTemp[i].toggle == true) {
			scheduleTemp[i].toggle = false;
			scheduleTemp[i].enable_disable = 0;
			scheduleTemp[i].synced = false;
			setScheduledata(scheduleTemp);
			toastShow(Globalstrings.SwitchDisabled);
		} else if (scheduleTemp[i].toggle == false) {
			setOnCreate(false);
			scheduleEdit(scheduleTemp[i]);
		}
	};

	const SchedulerCreation = async (typeofSchedule) => {
		const currentDate = new Date();
		const hour = currentDate.getUTCHours();
		const minutes = currentDate.getUTCMinutes();
		const currentday = currentDate.getDay();
		let scheduleTemp = scheduledata ? [...scheduledata] : [];
		var max = scheduleTemp.filter(function (element) {
			return element.enable_disable == 1;
		});

		let allInd = await get_existing_all_index(scheduleTemp);
		log.sys("APP_ID: MAX_ALARM: ENABLED SCHEDULES LENGTH: ALL_INDEX: SCHEDULES: ONCREATE", { app_id, max_alaram, length: max.length, allInd, scheduleTemp: JSON.stringify(scheduleTemp), onCreate });

		if (max.length < max_alaram && app_id > 0) {
			var new_index = get_new_index(allInd, max_alaram);

			log.sys("NEW INDEX", new_index);
			let createdSchedule = {
				id: max.length,
				hh: hour,
				mm: minutes,
				index: new_index,
				enable_disable: 1,
				selectedtime: currentDate,
				heatingduration: InitialDuration,
				repeat: false,
				weekdays: [currentday],
				appid: app_id,
				toggle: true,
				synced: false,
				scheduleType: typeofSchedule,
				endAction: typeofSchedule,
				...(PRODUCT_TYPE == "5" && { relay_id: switchData?.switch_id }),
			};
			PRODUCT_TYPE == "5" ? scheduleEdit(createdSchedule, true) : scheduleEdit(createdSchedule);
		} else {
			!app_id > 0 &&
				toastShow(Globalstrings.AppIdIsNotFoundPleaseDisconnectAndConnectToYourDeviceAgain);
			max.length >= max_alaram &&
				DialogService.show({
					model: 3,
					title: Globalstrings.maximumscheduleexceeds,
					desc: Globalstrings.maximumexceedsdeleteexistingschedule,
					but2Text: "OK",
				});
		}
	};

	const Inverse_Schedule = () => {
		setScheduleType("OFF");
		setOnCreate(true);
		setView(false);
		SchedulerCreation(1);
	};

	// const normal_Schedule = async () => {
	// 	let isProceed = checkAuto_tempONOFF(async () => {
	// 		await SchedulerCreation(0);
	// 	});

	// 	if (!isProceed) return;
	// 	if (scheduledata.length >= max_alaram) {
	// 		DialogService.show({
	// 			model: 3,
	// 			title: Globalstrings.maximumscheduleexceeds,
	// 			desc: Globalstrings.maximumexceedsdeleteexistingschedule,
	// 			but2Text: "OK",
	// 		});
	// 		return true;
	// 	} else {
	// 		setScheduleType("ON");
	// 		setOnCreate(true);
	// 		setView(false);
	// 		await SchedulerCreation(0);
	// 	}
	// };

	const normal_Schedule = async () => {
		let isProceed = await checkAuto_tempONOFF();
		if (!isProceed) return true; // user declined — block the create-schedule popup too

		if (scheduledata.length >= max_alaram) {
			DialogService.show({
				model: 3,
				title: Globalstrings.maximumscheduleexceeds,
				desc: Globalstrings.maximumexceedsdeleteexistingschedule,
				but2Text: "OK",
			});
			return true; // block popup — max reached
		}

		setScheduleType("ON");
		setOnCreate(true);
		setView(false);
		await SchedulerCreation(0);
		return false; // proceed — let handleNewSChedule open the popup
	};

	const hideComponent = () => {
		if (view) {
			setView(false);
		} else if (show_edit) {
			setShow_edit(false);
		} else {
			navigation.navigate("Home");
		}
	};

	const hideView = () => {
		setShow_edit(false);
	};

	const closeView = () => {
		setOnCreate(true);
		setView(false);
	};

	const Otherschedulesclick = async () => {
		setSelectedindex(1);
		// var { frame, data, trancact } = await queryAlaram();
		// sendMessage(
		// 	frame,
		// 	allDevices?.serial_no,
		// 	undefined,
		// 	undefined,
		// 	undefined,
		// 	"19",
		// 	trancact,
		// 	data,
		// );
	};

	return (
		<>
			{PRODUCT_TYPE == 5 ? (
				<SwitchScheduleComponent
					deviceName={deviceName}
					data={edit_data}
					scheduledata={scheduledata ? [...scheduledata] : []}
					index={edit_index}
					appid={app_id}
					save={onsaving}
					cancel={Oncanceling}
					todelete={handledelete}
					max_alaram={max_alaram}
					hideView={hideView}
					CurrentHours={ScrollAutoHours}
					currentMinutes={ScrollAutoMinutes}
					currentAMPM={ScrollAutoAMPM}
					endHours={endHours}
					endMinutes={endMinutes}
					endAMPM={endAMPM}
					createSchedule={onCreate}
					ScheduleTypeStatus={scheduleType}
					checkAuto_tempONOFF={checkAuto_tempONOFF}
					buttonClick={normal_Schedule}
					SchedulerData={scheduledata}
					indexselected={indexselected}
					userid={app_id}
					setOnCreate={setOnCreate}
					schedule_edit={scheduleEdit}
					setScheduleType={setScheduleType}
					toggleSwitch={toggleSwitch}
					setON={route.params?.setON}
					serial_no={associative_devices.serial_no}
					switchData={switchData}
					associativeDevice={associative_devices}
					selectedDevice={selectedDevice}
					room_id={route.params?.room_id}
					devRole={devRole}
					Otherschedulesclick={Otherschedulesclick}
					deviceInstallation={deviceInstallation}
				/>
			) : (
				<SafeAreaView style={{ flex: 1 }}>
					<LinearGradient
						start={{ x: 1, y: 1 }}
						end={{ x: 0, y: 0 }}
						colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
					>
						<View
							style={{
								height: height - 20,
							}}
						>
							{!view && !show_edit && (
								<BackIcon
									title={Globalstrings.scheduler}
									subTitle={allDevices?.name}
									onPress={hideComponent}
									Otherschedulesclick={Otherschedulesclick}
								/>
							)}

							{view && (
								<View
									style={{
										display: "flex",
										flex: 1,
									}}
								>
									<View>
										<BackIcon title={Globalstrings.selectScheduleType} onPress={hideComponent} />
									</View>
									<View
										style={{
											flex: 1,
											alignItems: "center",
											justifyContent: "center",
										}}
									>
										<ScheduleSelector
											normal_Schedule={normal_Schedule}
											Inverse_Schedule={Inverse_Schedule}
											closeView={closeView}
										/>
									</View>
								</View>
							)}

							{show_edit && (
								<View
									style={{
										flex: 1,
									}}
								>
									{scheduleType == "ON" ? (
										<BackIcon
											title={onCreate ? Globalstrings.CreateScheduleTime : Globalstrings.editScheduleTime}
											onPress={hideComponent}
										/>
									) : (
										<BackIcon title={Globalstrings.editoffscheduletime} onPress={hideComponent} />
									)}
									<View
										style={{
											flex: 1,
											alignItems: "center",
											justifyContent: "center",
										}}
									>
										<Edit
											data={edit_data}
											scheduledata={scheduledata ? [...scheduledata] : []}
											index={edit_index}
											appid={app_id}
											save={onsaving}
											cancel={Oncanceling}
											todelete={handledelete}
											max_alaram={max_alaram}
											hideView={hideView}
											CurrentHours={ScrollAutoHours}
											currentMinutes={ScrollAutoMinutes}
											currentAMPM={ScrollAutoAMPM}
											endHours={endHours}
											endMinutes={endMinutes}
											endAMPM={endAMPM}
											createSchedule={onCreate}
											ScheduleTypeStatus={scheduleType}
											checkAuto_tempONOFF={checkAuto_tempONOFF}
										/>
									</View>
								</View>
							)}
							{!view && !show_edit && (
								<View
									style={{
										height: height - 45,
									}}
								>
									<ScheduleNav
										indexselected={indexselected}
										setSelectedindex={setSelectedindex}
										Otherschedulesclick={Otherschedulesclick}
									/>

									<View
										style={{
											flexDirection: "column",
											height: height - 220,
										}}
									>
										<YourSchedules
											scheduledata={scheduledata}
											userid={app_id}
											indexselected={indexselected}
										/>

										{syncdevice && <SyncDevice />}

										<ScheduleList
											scheduledata={scheduledata}
											indexselected={indexselected}
											userid={app_id}
											setOnCreate={setOnCreate}
											schedule_edit={scheduleEdit}
											setScheduleType={setScheduleType}
											toggleSwitch={toggleSwitch}
											setON={route.params?.setON}
											serial_no={associative_devices?.serial_no}
										/>
									</View>
									{indexselected == 0 && !view && !show_edit && (
										<View
											style={{
												alignSelf: "center",
												bottom: "8%",
												backgroundColor: "rgba(49, 49, 49, 1)",
												borderRadius: 50,
												width: 50,
												height: 50,
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<Icon
												{...elementProps("SCH_ADD_PLUS_ICON")}
												name="plus"
												size={40}
												style={{ width: 38.2 }}
												color="#fff"
												onPress={() => {
													normal_Schedule();
												}}
											/>
										</View>
									)}
								</View>
							)}
						</View>
					</LinearGradient>
				</SafeAreaView>
			)}
		</>
	);
};
export default Scheduler;
