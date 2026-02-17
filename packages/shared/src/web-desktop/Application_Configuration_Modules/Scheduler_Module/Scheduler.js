import React, { useState, useEffect, useRef } from "react";
import { SafeAreaView, View, Platform, Text } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import LinearGradient from "react-native-linear-gradient";
import Globalstrings from "../Localisation/Localisation";
import { height, PRIMARY_COLOR } from "../../config/theme";
import BackIcon from "../screenComponents/BackIcon";
import { AuthContext } from "../../Store/context";
import EventEmitter from "react-native-eventemitter";
import {
	auto_OnOff_Temperature,
	queryAlaram,
	setAlram,
} from "../commonFunctions/functionJson";
import { saveConsole } from "../applicationLog/console";
import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import { toastShow } from "../screenComponents/All_toast";
import ScheduleSelector from "../../components/scheduleSelector";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import {
	calculateEndTimeFromDuration,
	get_existing_all_index,
	get_new_index,
} from "./Schedule_Operation";
import Edit from "./SchedulerEdit_Module/Scheduler_edit";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { elementProps } from "../../helper/elementid";
import ScheduleList from "./Schedule_list";
import ScheduleNav from "./Schedule_Navbar";
import YourSchedules from "./YourSchedules";
import SyncDevice from "./SyncDevice";
import DialogService from "../Component_Layer/DialogBox/popUpClass";
import { useSelector } from "react-redux";
import { PRODUCT_TYPE } from "../../constants";
import SwitchScheduleComponent from "./scheduler_component/switch_schedule_component";
import {
	getDeviceTimeZone,
	getlastSchedule_Synced,
	setlastSchedule_Synced,
} from "../pojoFile/common_pojo";
import { convertToTimezone, getDateInTimezone } from "../../Analytics/Utils";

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
	const { _id } =
		loginState.userToken == ""
			? loginState.guestDetails
				? loginState.guestDetails
				: {}
			: loginState.userDetails
			? loginState.userDetails
			: {};
	const { associative_devices } = loginState;
	const [allDevices] = useState(associative_devices);
	const { selectedDevice } = route.params;
	const switchData = route?.params?.switchData || null;
	const deviceInstallation = route?.params?.deviceInstallation || {};
	const devRole = route?.params?.dev_role || null;
	const userid = allDevices[selectedDevice]?.app_id ? allDevices[selectedDevice].app_id : 0;
	const max_alaram =
		allDevices[selectedDevice]?.max_alaram_supported > 0
			? allDevices[selectedDevice]?.max_alaram_supported
			: 16;
	const InitialDuration = 0;

	const connectivity = useSelector(
		(state) =>
			state.Connection_type_status.connection_type[allDevices[selectedDevice]?.serial_no]
				?.connection || false
	);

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
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "1",
			"ENTERING SCHEDULER SCREEN..."
		);
		fetchData();
		EventEmitter.on("Schedule_data_setup", acksetup);
		EventEmitter.on("device_schedule_updated", fetch_schedule);
		return () => {
			EventEmitter.off("Schedule_data_setup", acksetup);
			EventEmitter.off("device_schedule_updated", fetch_schedule);
		};
	}, []);

	useEffect(() => {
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
			if (
				associative_devices[selectedDevice]?.auto_onoff_enable &&
				(PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)
			) {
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
								high_temp_thrs: Number(allDevices[selectedDevice]?.high_temp_thrs),
								auto_onoff_enable: !allDevices[selectedDevice]?.auto_onoff_enable,
								sch_ovr_auto_onoff: allDevices[selectedDevice]?.sch_ovr_auto_onoff,
								low_temp_thrs: Number(allDevices[selectedDevice]?.low_temp_thrs),
								setorquery: 1,
							};

							const { frame } = await auto_OnOff_Temperature(data);
							sendMessage(frame, allDevices[selectedDevice].serial_no);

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
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "6",
			`SCHEDULE DATA: ${JSON.stringify(scheduleTemp)}`
		);
		var synced = scheduleTemp.filter(function (el) {
			return el.synced == false;
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "7",
			`UN_SYNCED LENGTH: ${synced.length}`
		);
		if (synced.length > 0 && connectivity) {
			setSchedule_device();
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "10",
				`CONNECTIVITY ${connectivity}`
			);
		}
	};

	const fetch_schedule = () => {
		fetchData();
	};

	const setSchedule_device = async () => {
		setSyncdevice(true);
		var scheduleTemp = scheduledata ? [...scheduledata] : [];
		var schedules = scheduleTemp.filter(function (element) {
			return element.appid == userid && element.synced == false;
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "8",
			`SCHEDULES TO SEND TO DEVICE ${JSON.stringify(schedules)}`
		);
		var { frame, data, trancact } = await setAlram(schedules);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "9",
			`MSG_ID 19 SET_MSG FRAME ${JSON.stringify(frame)} DATA: ${JSON.stringify(
				data
			)} TRANCACT: ${JSON.stringify(trancact)}`
		);

		sendMessage(
			frame,
			allDevices[selectedDevice].serial_no,
			undefined,
			undefined,
			undefined,
			"19",
			trancact,
			data
		);
	};

	const acksetup = async (data) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "2",
			`SCHEDULE DEVICE RESPONSE: ${JSON.stringify(data)} ${data?.schedule[0]?.set_response}`
		);

		if (data.setorquery === 1) {
			if (data?.schedule[0]?.set_response == 1) {
				var scheduleTemp =
					loginState.userToken == ""
						? await getAsyncStorage("guestScheduleConfig")
						: await getAsyncStorage("ScheduleConfig");
				scheduleTemp = scheduleTemp[allDevices[selectedDevice].serial_no];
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
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "3",
					`ACKNOWLEDGEMENT FOR SCHEDULE SET RESPONSE DUE TO POWER FAILURE`
				);
			} else {
				setSyncdevice(false);
				saveConsole(LOG_TYPE[1], CONSOLE_MODE[6], "MAXIMUM SCHEDULE EXISTS", "");
				toastShow(Globalstrings.maximumScheduleExistsForYourDeviceIfNeedsModifyExistingSchedule);
			}
		} else if (data.setorquery === 0) {
			let lastSynced = getlastSchedule_Synced();

			lastSynced
				? (await setAsyncStorage(
						["Scheduler_last_synced"],
						[lastSynced],
						"Schedule_update_from_device " + Js
				  ),
				  setlastSchedule_Synced({}))
				: null;
			data.schedule = data.schedule.filter(function (element) {
				return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
			});
			let scheduleTemps = await getAsyncStorage("ScheduleConfig");
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "91",
				`RETRIEVING SCHEDULE DATA FROM THE APPLiCATION LOCAL STORAGE ${JSON.stringify(
					scheduleTemps
				)}`
			);
			scheduleTemps = scheduleTemps ? scheduleTemps : {};
			let scheduledata =
				scheduleTemps[data.serial_no]?.length > 0 ? scheduleTemps[data.serial_no] : data.schedule;

			scheduledata = scheduledata.filter(function (element) {
				return element.appid === allDevices[selectedDevice].app_id;
			});

			data.schedule.forEach(function (element) {
				if (element?.appid !== allDevices[selectedDevice]?.app_id) {
					scheduledata.push(element);
				}
			});

			scheduleTemps[data.serial_no] = scheduledata;

			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "92",
				`BEFORE SAVING THE SCHEDULE DATA TO LOCAL STORAGE ${JSON.stringify(scheduleTemps)} `
			);
			await setAsyncStorage(
				["ScheduleConfig"],
				[scheduleTemps],
				"Schedule_update_from_device " + Js
			);
			await fetchData();
		}
	};

	const Storetime = async () => {
		if (scheduledata != null) {
			try {
				var scheduleconfig =
					loginState.userToken == ""
						? await getAsyncStorage("guestScheduleConfig")
						: await getAsyncStorage("ScheduleConfig");
				scheduleconfig = scheduleconfig ? scheduleconfig : {};
				scheduleconfig[allDevices[selectedDevice].serial_no] = scheduledata;
				loginState.userToken == ""
					? await setAsyncStorage(
							["guestScheduleConfig"],
							[scheduleconfig],
							"Storetime Scheduler.android.js"
					  )
					: await setAsyncStorage(
							["ScheduleConfig"],
							[scheduleconfig],
							"Storetime Scheduler.android.js"
					  );
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "5",
					`ERROR IN SETTING SCHEDULE IN LOCAL STORAGE: ${JSON.stringify(e)}`
				);
			}
		}
	};

	//set = 1, query = 0

	//gets the data from local storage
	async function fetchData() {
		var scheduleconfig =
			loginState.userToken == ""
				? await getAsyncStorage("guestScheduleConfig")
				: await getAsyncStorage("ScheduleConfig");
		scheduleconfig = scheduleconfig;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "4",
			`LOCAL STORAGE SCHEDULE DATA ${JSON.stringify(scheduleconfig)}`
		);
		if (scheduleconfig && scheduleconfig[allDevices[selectedDevice].serial_no]) {
			let scheduleTemp = scheduleconfig[allDevices[selectedDevice].serial_no];
			let date = new Date();
			if (PRODUCT_TYPE == "5") {
				const timeZone = getDeviceTimeZone();
				const ZoneDate = getDateInTimezone(date, timeZone?.timezone);
				date = ZoneDate.originalDate;
			}
			scheduleTemp.forEach(function (element, index) {
				var time = element.selectedtime;
				let t1 = new Date(time);
				t1.setSeconds(10);
				t1 = Math.floor(t1.getTime() / 1000 + element.heatingduration * 60);

				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid === userid
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
					scheduleTemp[index].synced = true;
				}
				//for other schedules disable implementation.
				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid != userid
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
				}
			});
			setScheduledata(scheduleTemp);
		}
	}

	// const schedule_edit1 = (scheduleTemp, newSchedule = false) => {
	// 	saveConsole(
	// 		LOG_TYPE[0],
	// 		CONSOLE_MODE[6],
	// 		MODULE_NUMBER[12] + "13",
	// 		`SCHEDULE DATA IN schedule_edit ${JSON.stringify(scheduleTemp)} ${JSON.stringify(
	// 			scheduleTemp.selectedtime
	// 		)}`
	// 	);
	// 	let hour;
	// 	let minute;
	// 	const timeZone = getDeviceTimeZone();
	// 	console.error(timeZone, "timeZone", newSchedule);
	// 	if (newSchedule) {
	// 		// const date = convertToTimezone(scheduleTemp.selectedtime, timeZone.timezone);
	// 		const date = convertToTimezone(scheduleTemp.selectedtime, "Asia/Dubai");
	// 		console.error(date, "date");

	// 		hour = date.hour;
	// 		minute = date.minute;
	// 	} else {
	// 		const date = new Date(scheduleTemp.selectedtime);
	// 		hour = date.getHours();
	// 		minute = date.getMinutes();
	// 	}
	// 	// const currentTimeScroll = new Date(scheduleTemp.selectedtime);
	// 	console.error(hour, "currentTimeScroll.getHours()", minute);
	// 	setScrollAutoMinutes(minute);

	// 	if (hour > 12) {
	// 		setScrollAutoAMPM("PM");
	// 		setScrollAutoHours(hour - 12);
	// 		let endtime = calculateEndTimeFromDuration(
	// 			hour - 12,
	// 			minute,
	// 			"PM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else if (hour == 0) {
	// 		setScrollAutoAMPM("AM");
	// 		setScrollAutoHours(12);
	// 		let endtime = calculateEndTimeFromDuration(
	// 			12,
	// 			minute,
	// 			"AM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else if (hour == 12) {
	// 		setScrollAutoAMPM("PM");
	// 		setScrollAutoHours(12);

	// 		let endtime = calculateEndTimeFromDuration(
	// 			12,
	// 			minute,
	// 			"PM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else {
	// 		setScrollAutoAMPM("AM");
	// 		setScrollAutoHours(hour);

	// 		let endtime = calculateEndTimeFromDuration(
	// 			hour,
	// 			minute,
	// 			"AM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	}

	// 	if (scheduleTemp.appid == userid) {
	// 		setEdit_data(scheduleTemp);
	// 		setEdit_index(scheduleTemp.index);
	// 		setShow_edit(true);
	// 	}
	// 	return scheduleTemp;
	// };

	// const schedule_edit = (scheduleTemp) => {
	// 	saveConsole(
	// 		LOG_TYPE[0],
	// 		CONSOLE_MODE[6],
	// 		MODULE_NUMBER[12] + "13",
	// 		`SCHEDULE DATA IN schedule_edit ${JSON.stringify(scheduleTemp)}`
	// 	);
	// 	const currentTimeScroll = new Date(scheduleTemp.selectedtime);
	// 	setScrollAutoMinutes(currentTimeScroll.getMinutes());

	// 	if (currentTimeScroll.getHours() > 12) {
	// 		setScrollAutoAMPM("PM");
	// 		setScrollAutoHours(currentTimeScroll.getHours() - 12);
	// 		let endtime = calculateEndTimeFromDuration(
	// 			currentTimeScroll.getHours() - 12,
	// 			currentTimeScroll.getMinutes(),
	// 			"PM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else if (currentTimeScroll.getHours() == 0) {
	// 		setScrollAutoAMPM("AM");
	// 		setScrollAutoHours(12);
	// 		let endtime = calculateEndTimeFromDuration(
	// 			12,
	// 			currentTimeScroll.getMinutes(),
	// 			"AM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else if (currentTimeScroll.getHours() == 12) {
	// 		setScrollAutoAMPM("PM");
	// 		setScrollAutoHours(12);

	// 		let endtime = calculateEndTimeFromDuration(
	// 			12,
	// 			currentTimeScroll.getMinutes(),
	// 			"PM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	} else {
	// 		setScrollAutoAMPM("AM");
	// 		setScrollAutoHours(currentTimeScroll.getHours());

	// 		let endtime = calculateEndTimeFromDuration(
	// 			currentTimeScroll.getHours(),
	// 			currentTimeScroll.getMinutes(),
	// 			"AM",
	// 			Math.floor(scheduleTemp.heatingduration / 60),
	// 			scheduleTemp.heatingduration % 60
	// 		);
	// 		setEndhours(endtime.endHour);
	// 		setEndMinutes(endtime.endMinute);
	// 		setEndAMPM(endtime.endMeridiem);
	// 	}

	// 	if (scheduleTemp.appid == userid) {
	// 		setEdit_data(scheduleTemp);
	// 		setEdit_index(scheduleTemp.index);
	// 		setShow_edit(true);
	// 	}
	// 	return scheduleTemp;
	// };

	const getHourMinute = (selectedtime, useTimezone) => {
		if (useTimezone) {
			// Change timezone here if needed
			// const date = getDateInTimezone(selectedtime.getTime(), "Asia/Dubai");
			const timeZone = getDeviceTimeZone();
			console.error(selectedtime, "selectedtime");
			const date = convertToTimezone(selectedtime, timeZone.timezone);
			console.log(timeZone, "timeZone", date);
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
			duration % 60
		);

		setEndhours(endtime.endHour);
		setEndMinutes(endtime.endMinute);
		setEndAMPM(endtime.endMeridiem);
	};

	const scheduleEdit = (scheduleTemp, useTimezone = false) => {
		console.error(scheduleTemp, useTimezone, "scheduleEdit===========>");
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "13",
			`SCHEDULE DATA IN scheduleEdit ${JSON.stringify(scheduleTemp)}`
		);

		const { hour, minute } = getHourMinute(scheduleTemp.selectedtime, useTimezone);

		applyTimeToUI(hour, minute, scheduleTemp.heatingduration);

		if (scheduleTemp.appid === userid) {
			setEdit_data(scheduleTemp);
			setEdit_index(scheduleTemp.index);
			setShow_edit(true);
		}

		return scheduleTemp;
	};

	const handledelete = async (ind, id) => {
		setShow_edit(false);
		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[12] + "41", `Data: ${ind}`);
		let scheduleTemp = scheduledata ? [...scheduledata] : [];
		var position = scheduleTemp?.findIndex(function (ele) {
			return ele.appid == userid && ele.index == ind && ele.id == id;
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "42",
			`SCHEDULE INDEX: ${ind} SCHEDULE POSITION INDEX: ${position} DATA: ${JSON.stringify(
				scheduleTemp[position]
			)}`
		);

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
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "43",
			`SCHEDULE TO BE SAVED: ${JSON.stringify(data)} INDEX: ${index} ONCREATE: ${
				id + " " + onCreate
			}`
		);
		var scheduleTemp = scheduledata ? [...scheduledata] : [];
		if (onCreate) {
			scheduleTemp.push(data);
		} else {
			scheduleTemp.find((ele, indexx) => {
				if (ele.appid == userid && index == ele.index) {
					scheduleTemp[indexx] = data;
				}
			});
		}
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "44",
			`SCHEDULES AFTER SAVED: ${JSON.stringify(scheduleTemp)}`
		);

		setScheduledata(scheduleTemp);
		onCreate
			? toastShow("schedule Added successfully")
			: toastShow("schedule saved successfully");
	};

	const Oncanceling = (data) => {
		setShow_edit(false);
	};

	const toggleSwitch = async (hh, mm, index, toggle, item) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "45",
			`TOGGLE SWITCH SCHEDULE ${(hh + "" + mm, index + "" + toggle)}`
		);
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
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "11",
			`APP_ID: ${userid} 
    MAX_ALARM: ${max_alaram} ENABLED SCHEDULES LENGTH: ${max.length} ALL_INDEX: ${allInd} 
    SCHEDULES: ${JSON.stringify(scheduleTemp)} ONCREATE: ${onCreate}`
		);

		if (max.length < max_alaram && userid > 0) {
			var new_index = get_new_index(allInd, max_alaram);

			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "12",
				`NEW INDEX: ${new_index}`
			);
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
				appid: userid,
				toggle: true,
				synced: false,
				scheduleType: typeofSchedule,
				endAction: typeofSchedule,
				...(PRODUCT_TYPE == "5" && { relay_id: switchData?.switch_id }),
			};
			PRODUCT_TYPE == "5" ? scheduleEdit(createdSchedule, true) : scheduleEdit(createdSchedule);
		} else {
			!userid > 0 &&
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

	const normal_Schedule = async () => {
		let isProceed = checkAuto_tempONOFF(async () => {
			await SchedulerCreation(0);
		});

		if (!isProceed) return;
		if (scheduledata.length >= max_alaram) {
			DialogService.show({
				model: 3,
				title: Globalstrings.maximumscheduleexceeds,
				desc: Globalstrings.maximumexceedsdeleteexistingschedule,
				but2Text: "OK",
			});
			return true;
		} else {
			setScheduleType("ON");
			setOnCreate(true);
			setView(false);
			await SchedulerCreation(0);
		}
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
		var { frame, data, trancact } = await queryAlaram();
		sendMessage(
			frame,
			allDevices[selectedDevice].serial_no,
			undefined,
			undefined,
			undefined,
			"19",
			trancact,
			data
		);
	};

	return (
		<>
			{PRODUCT_TYPE == 5 ? (
				<SwitchScheduleComponent
					data={edit_data}
					scheduledata={scheduledata ? [...scheduledata] : []}
					index={edit_index}
					appid={userid}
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
					userid={userid}
					setOnCreate={setOnCreate}
					schedule_edit={scheduleEdit}
					setScheduleType={setScheduleType}
					toggleSwitch={toggleSwitch}
					setON={route.params?.setON}
					serial_no={associative_devices[selectedDevice]?.serial_no}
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
									subTitle={allDevices[selectedDevice].name}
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
											appid={userid}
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
											userid={userid}
											indexselected={indexselected}
										/>

										{syncdevice && <SyncDevice />}

										<ScheduleList
											scheduledata={scheduledata}
											indexselected={indexselected}
											userid={userid}
											setOnCreate={setOnCreate}
											schedule_edit={scheduleEdit}
											setScheduleType={setScheduleType}
											toggleSwitch={toggleSwitch}
											setON={route.params?.setON}
											serial_no={associative_devices[selectedDevice]?.serial_no}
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
