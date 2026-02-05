import { useEffect, useRef, useState } from "react";
import "../styles/Scheduler_Component.css";
import Switch from "react-switch";
import AddEdit_Schedule from "./AddEdit_Schedule.js";
import scheduler_bg from "../assets/svg/schedule_bg.svg";
import add_sch from "../assets/svg/add_sch.svg";

import { get_existing_all_index, get_new_index } from "../core/scheduleOperation.js";
import { MAX_ALARM } from "../constants.js";
import toast from "react-hot-toast";
import eventEmitter from "../store/eventemitter.js";
import { useSelector } from "react-redux";
import { queryAlaram, setAlram } from "../helper/commonfunction/functionjson.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import { saveConsoles } from "../core/logManager.js";
import { ERROR, FAILED, INFO, SCHEDULER, SUCCESS } from "../core/Constant.js";

import WeekComponent from "./WeekComponent.js";
import Schedule_Component from "./Schedule/Schedule_Component.js";
import FilterGroup from "./Schedule/FilterGroup.js";
import DialogService from "./PopUpComponent/popUpClass.js";

const Scheduler_Component = (props) => {
	const view = localStorage.getItem("View");
	const isInitialMount = useRef(true);
	const [sch_filters, setSch_filters] = useState([
		{ name: "All", isSelected: true },
		{ name: "Active", isSelected: false },
		{ name: "Completed", isSelected: false },
		{ name: "Disabled", isSelected: false },
		{ name: "Unsynced", isSelected: false },
	]);

	const handleSetAllSchedules = props.handleScheduleUpdate;

	const [allSchedule, setAllSchedule] = useState(() => {
		return Array.isArray(props.scheduledata) ? props.scheduledata : [];
	});

	const [displayClock, setDisplayClock] = useState(false);
	const [scheduleAction, setScheduleAction] = useState("");
	const [edit_Index, setEdit_Index] = useState(null);
	const [edit_Data, setEdit_Data] = useState({});
	const allDevices = useSelector((state) => state.deviceDetails_state.associativeDevice);
	const serial_no = allDevices[props?.selectedIndex]?.serial_no;
	const [loading, setLoading] = useState(false);
	const [isEdit, setIsEdit] = useState(false);
	const connection = useSelector(
		(state) => state.deviceStatus_state.connection[serial_no]?.connection,
	);
	// const [filteredSchedules, setFilteredSchedules] = useState(
	// 	allSchedule.filter((ele) => ele.relay_id == props.relay_id)
	// );

	console.error("allSchedule............", allSchedule);

	useEffect(() => {
		if (props.scheduledata !== undefined && Array.isArray(props.scheduledata)) {
			console.log("✅ Syncing schedules from props");
			setAllSchedule(props.scheduledata);
		}
	}, [props.scheduledata]);

	const fetchData = async (scheduledata) => {
		if (!scheduledata) return;

		console.warn("schedukedd", scheduledata);

		if (scheduledata.serial_no == allDevices[props?.selectedIndex]?.serial_no) {
			saveConsoles(
				`${INFO} ${SCHEDULER} ${JSON.stringify(
					allDevices[props?.selectedIndex]?.serial_no,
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
						element.appid === allDevices[props.selectedIndex]?.app_id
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
					allDevices[props?.selectedIndex]?.serial_no,
				)} scheduleData  received for different device", ${JSON.stringify(scheduledata)}`,
			);
		}
	};
	// const fetchData = async () => {
	// 	var scheduleconfig = localStorage.getItem("ScheduleConfig");
	// 	scheduleconfig = scheduleconfig ? JSON.parse(scheduleconfig) : {};
	// 	saveConsoles(
	// 		`${INFO} ${SCHEDULER} ${JSON.stringify(
	// 			allDevices[props?.selectedIndex]?.serial_no
	// 		)} fetchData function called data, scheduleconfig", ${JSON.stringify(scheduleconfig)}`
	// 	);
	// 	if (scheduleconfig && scheduleconfig[allDevices[props?.selectedIndex]?.serial_no]) {
	// 		let scheduleTemp = scheduleconfig[allDevices[props?.selectedIndex].serial_no];
	// 		console.warn("before setting the toggles", scheduleTemp);

	// 		scheduleTemp.forEach(function (element, index) {
	// 			var time = element.selectedtime;

	// 			var t1 = new Date(time).getTime() / 1000;
	// 			t1 = Math.round(t1);
	// 			if (
	// 				element.repeat === false &&
	// 				t1 < Math.round(new Date().getTime() / 1000) &&
	// 				element.appid === allDevices[props.selectedIndex]?.app_id
	// 			) {
	// 				scheduleTemp[index].toggle = false;
	// 				scheduleTemp[index].enable_disable = 0;
	// 				scheduleTemp[index].synced = true;
	// 			}
	// 			if (element.enable_disable == 0) {
	// 				scheduleTemp[index].toggle = false;
	// 			}
	// 		});

	// 		console.warn("after setting the toggles", scheduleTemp);

	// 		setAllSchedule(scheduleTemp);
	// 	}
	// };

	const formatDuration = (minutes) => {
		if (!minutes || minutes < 0) return "0 min";

		const hrs = Math.floor(minutes / 60);
		const mins = minutes % 60;

		if (hrs > 0) {
			return mins > 0
				? `${hrs} ${hrs > 1 ? "Hrs" : "Hr"} ${mins} ${mins > 1 ? "Mins" : "Min"}`
				: `${hrs} ${hrs > 1 ? "Hrs" : "Hr"}`;
		}

		return `${mins} ${mins > 1 ? "Mins" : "Min"}`;
	};

	const acksetup = async (data) => {
		toast.dismiss();
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} acksetup function called data, ${JSON.stringify(data)}`,
		);
		setLoading(false);

		if (data.setorquery === 1) {
			if (data?.schedule[0]?.set_response == 1) {
				// var scheduleTemp = localStorage.getItem("ScheduleConfig");
				let allSchedules = allSchedule;
				saveConsoles(
					`${INFO} ${SCHEDULER} ${SUCCESS} ${JSON.stringify(
						allDevices[props?.selectedIndex].serial_no,
					)} acksetup function called scheduleTemp, ${JSON.stringify(allSchedules)}`,
				);

				// scheduleTemp = scheduleTemp[allDevices[props?.selectedIndex].serial_no];
				if (allSchedules.length) {
					allSchedules.map(function (element) {
						element.synced = true;
					});
					saveConsoles(
						`${INFO} ${SCHEDULER} ${SUCCESS} ${JSON.stringify(
							allDevices[props?.selectedIndex].serial_no,
						)} acksetup function called not schedule synced data, allSchedules, ${JSON.stringify(
							allSchedules,
						)}`,
					);
					allSchedules.forEach((element, index) => {
						if (element.enable_disable == 0 && element.toggle == true) {
							allSchedules.splice(index, 1);
						}
					});
					saveConsoles(
						`${INFO} ${SCHEDULER} ${SUCCESS} ${JSON.stringify(
							allDevices[props?.selectedIndex].serial_no,
						)} acksetup function called Disabled schedule filter function, allSchedules, ${JSON.stringify(
							allSchedules,
						)}`,
					);
					handleSetAllSchedules(allSchedules);

					// setAllSchedule(allSchedules);
				}
			} else if (data?.schedule[0]?.set_response == 2) {
				saveConsoles(
					`${INFO} ${SCHEDULER} ${FAILED} ${JSON.stringify(
						allDevices[props?.selectedIndex].serial_no,
					)} acksetup function called acknowledgement for schedule set reponse due to power failure set_response 2 ${JSON.stringify(
						data,
					)}`,
				);
			} else {
				toast.dismiss();
				DialogService.show({
					model: 3,
					title: "Maximum Schedules Reached",
					desc:
						"You’ve reached the maximum number of allowed schedules. Please delete an existing schedule or edit one to proceed.",
					but2Text: "Ok",
					icon: "ALERT",
					but2Func: async () => {},
				});
				saveConsoles(
					`${INFO} ${SCHEDULER} ${FAILED} ${JSON.stringify(
						allDevices[props?.selectedIndex].serial_no,
					)} acksetup function called Maximum schedule Exists for your Device set_response  ${JSON.stringify(
						data,
					)}`,
				);
			}
		}
	};

	useEffect(() => {
		// fetchData();

		eventEmitter.on("Schedule_data_setup", acksetup);

		return () => {
			eventEmitter.off("Schedule_data_setup", acksetup);
		};
	}, []);

	// const Storetime = async () => {
	// 	try {
	// 		let scheduleconfig = localStorage.getItem("ScheduleConfig");
	// 		scheduleconfig = scheduleconfig ? JSON.parse(scheduleconfig) : {};

	// 		saveConsoles(
	// 			`${INFO} ${SCHEDULER} ${JSON.stringify(
	// 				allDevices[props?.selectedIndex].serial_no,
	// 			)} Storetime function called retreived locally stored data, scheduleconfig, ${JSON.stringify(
	// 				scheduleconfig,
	// 			)} ${JSON.stringify(allSchedule)}`,
	// 		);

	// 		console.error("all schedulessss", allSchedule);

	// 		scheduleconfig[allDevices[props?.selectedIndex].serial_no] = allSchedule;

	// 		saveConsoles(
	// 			`${INFO} ${SCHEDULER} ${JSON.stringify(
	// 				allDevices[props?.selectedIndex].serial_no,
	// 			)} Storetime function called Schedule Config SetItem, scheduleconfig, ${JSON.stringify(
	// 				scheduleconfig,
	// 			)}`,
	// 		);
	// 		await localStorage.setItem("ScheduleConfig", JSON.stringify(scheduleconfig));
	// 	} catch (e) {
	// 		saveConsoles(
	// 			`${ERROR} ${SCHEDULER} ${JSON.stringify(
	// 				allDevices[props?.selectedIndex].serial_no,
	// 			)} Storetime function called error occurred, ERROR, ${JSON.stringify(e)}`,
	// 		);
	// 	}
	// };

	const setSchedule_device = async () => {
		let scheduleTemp = allSchedule ? [...allSchedule] : [];
		let schedules = scheduleTemp.filter(function (element) {
			return element.appid == allDevices[props?.selectedIndex].app_id && element.synced == false;
		});
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} setSchedule_device function called send schedules, schedules, ${JSON.stringify(
				schedules,
			)}`,
		);

		let { frame, data, trancact } = await setAlram(schedules);

		sendMessage(
			frame,
			allDevices[props?.selectedIndex].serial_no,
			undefined,
			undefined,
			undefined,
			"19",
			trancact,
			data,
		);
	};

	const onDataChange = async () => {
		var scheduleTemp = allSchedule ? [...allSchedule] : [];

		var synced = scheduleTemp.filter(function (el) {
			return el.synced == false;
		});
		if (connection) {
			if (synced.length > 0) {
				setSchedule_device();
			}
		} else {
			toast.dismiss();

			toast.error("Unable to Connect With Device");
			saveConsoles(
				`${INFO} ${SCHEDULER} ${FAILED} ${JSON.stringify(
					allDevices[props?.selectedIndex].serial_no,
					synced,
					scheduleTemp,
					allSchedule,
				)} onDataChange function called device connection check failed, ${JSON.stringify(
					connection,
				)}`,
			);
		}
	};

	useEffect(() => {
		if (isInitialMount.current) {
			isInitialMount.current = false;
			onDataChange();
			return;
		}
		// Storetime();
		onDataChange();
	}, [allSchedule]);

	const schedule_Edit = (scheduleTemp, isToggleClicked) => {
		//   if (scheduleTemp.appid == userid) {
		setEdit_Data(scheduleTemp);
		setEdit_Index(scheduleTemp.index);

		if (!isToggleClicked) {
			setDisplayClock(true);
		}

		//   }
		return scheduleTemp;
	};

	const schedulerCreation = async () => {
		const currentDate = new Date();
		const hour = currentDate.getUTCHours();
		const minutes = currentDate.getUTCMinutes();
		const currentday = currentDate.getDay();
		let scheduleTemp = allSchedule ? [...allSchedule] : [];
		var max = scheduleTemp.filter(function (element) {
			return element.enable_disable == 1;
		});
		let allInd = await get_existing_all_index(scheduleTemp);
		toast.dismiss();
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} schedulerCreation function called get_existing_all_index ${JSON.stringify(allInd)}`,
		);
		const parsedDate = new Date(currentDate);

		console.log("allDevices[props?.selectedIndex].app_id", allDevices);
		const isoString = parsedDate.toISOString(); // Converts to ISO format in UTC
		if (max.length < MAX_ALARM && allDevices[props?.selectedIndex].app_id > 0) {
			var new_index = get_new_index(allInd, MAX_ALARM);
			let createdSchedule = {
				id: max.length,
				hh: hour,
				mm: minutes,
				index: new_index,
				enable_disable: 1,
				selectedtime: isoString,
				heatingduration: 5,
				repeat: false,
				weekdays: [currentday],
				appid: allDevices[props?.selectedIndex].app_id,
				toggle: true,
				synced: false,
				scheduleType: 0,
				endAction: 0,
			};

			schedule_Edit(createdSchedule);
		} else {
			!allDevices[props?.selectedIndex].app_id > 0 &&
				toast.error("App ID is not found please disconnect and connect to your device again");
			max.length >= MAX_ALARM &&
				DialogService.show({
					model: 3,
					title: "Maximum Schedules Reached",
					desc:
						"You’ve reached the maximum number of allowed schedules. Please delete an existing schedule or edit one to proceed.",
					but2Text: "Ok",
					icon: "ALERT",
					but2Func: async () => {},
				});

			saveConsoles(
				`${INFO} ${SCHEDULER} ${FAILED} ${JSON.stringify(
					allDevices[props?.selectedIndex].serial_no,
				)} schedulerCreation function called App ID is not found please disconnect and connect to your device again`,
			);
		}
	};

	const onClose = () => {
		setDisplayClock(false);
	};

	const onsaving = (data, index) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} onsaving function called data, index, connection ${JSON.stringify(
				data,
			)} ${JSON.stringify(index)} ${JSON.stringify(connection)}`,
		);
		setLoading(true);
		if (connection) {
			setDisplayClock(false);
			let scheduleTemp = allSchedule ? [...allSchedule] : [];
			if (scheduleAction === "ADD") {
				scheduleTemp.push(data);
			} else {
				scheduleTemp.find((ele, indexx) => {
					if (ele.appid == allDevices[props?.selectedIndex].app_id && index == ele.index) {
						scheduleTemp[indexx] = data;
					}
				});
			}
			handleSetAllSchedules(scheduleTemp);
			// setAllSchedule(scheduleTemp);
		} else {
			toast.dismiss();
			toast.error("Unable to Connect With Device");
		}
	};

	const onDelete = async (ind, id) => {
		setDisplayClock(false);
		let scheduleTemp = allSchedule ? [...allSchedule] : [];
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} onDelete function called, scheduleTemp, ind, id ${JSON.stringify(
				scheduleTemp,
			)} ${JSON.stringify(ind)} ${JSON.stringify(id)}`,
		);

		let position = scheduleTemp.findIndex(function (ele) {
			return (
				ele.appid == allDevices[props?.selectedIndex].app_id && ele.index == ind && ele.id == id
			);
		});
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				allDevices[props?.selectedIndex].serial_no,
			)} onDelete function called, position, scheduleTemp[position]?.enable_disable ${JSON.stringify(
				position,
			)} ${JSON.stringify(scheduleTemp[position]?.enable_disable)}`,
		);
		if (scheduleTemp[position]?.enable_disable == 0 && scheduleTemp[position]?.synced == true) {
			scheduleTemp.splice(position, 1);
			// setAllSchedule(scheduleTemp);
			handleSetAllSchedules(scheduleTemp);

			toast.dismiss();
			toast.success("Schedule has been deleted");
		} else {
			console.error("scheduleTemp[position]", scheduleTemp[position]);
			setLoading(true);
			scheduleTemp[position].enable_disable = 0;
			scheduleTemp[position].synced = false;
			// setAllSchedule(scheduleTemp);
			handleSetAllSchedules(scheduleTemp);

			toast.dismiss();
			toast.success("Schedule has been deleted");
		}
	};

	const toggleSwitch = async (i) => {
		let scheduleTemp = allSchedule ? [...allSchedule] : [];
		if (scheduleTemp[i].toggle == true) {
			scheduleTemp[i].toggle = false;
			scheduleTemp[i].enable_disable = 0;
			scheduleTemp[i].synced = false;
			// setAllSchedule(scheduleTemp);
			handleSetAllSchedules(scheduleTemp);
		} else if (scheduleTemp[i].toggle == false) {
			scheduleTemp[i].toggle = true;
			scheduleTemp[i].enable_disable = 1;
			scheduleTemp[i].synced = false;
			// setAllSchedule(scheduleTemp);
			handleSetAllSchedules(scheduleTemp);
		}
	};

	function getScheduleStatus(schedule) {
		const now = new Date();
		const scheduleDate = new Date(schedule.selectedtime);
		if (schedule.synced == false) {
			return "Unsynced";
		}
		if (scheduleDate.getTime() > now.getTime()) {
			if (schedule.enable_disable == 0) {
				return "disabled";
			} else {
				return "active";
			}
		} else if (scheduleDate.getTime() < now.getTime() && schedule.repeat) {
			return "active";
		} else if (scheduleDate.getTime() < now.getTime() && !schedule.repeat) {
			return "finished";
		}
	}
	// useEffect(() => {
	// 	const activeFilterObj = sch_filters.find((item) => item.isSelected);
	// 	const activeFilter = activeFilterObj?.name || "All";

	// 	let filtered = allSchedule.filter((ele) => ele.relay_id == props.relay_id);

	// 	if (activeFilter === "All") {
	// 		filtered = filtered;
	// 	} else if (activeFilter === "Active") {
	// 		filtered = filtered.filter(
	// 			(item) => getScheduleStatus(item) === "active" && item.toggle === true
	// 		);
	// 	} else if (activeFilter === "Completed") {
	// 		filtered = filtered.filter((item) => getScheduleStatus(item) === "finished");
	// 	} else if (activeFilter === "Disabled") {
	// 		filtered = filtered.filter((item) => getScheduleStatus(item) === "disabled");
	// 	} else if (activeFilter === "Unsynced") {
	// 		filtered = filtered.filter((item) => getScheduleStatus(item) === "Unsynced");
	// 	}

	// 	setFilteredSchedules(filtered);
	// }, [sch_filters, allSchedule]);
	return (
		<div className="spl_sch_outer">
			{/* <div className="sch_filter_cont">
				{allSchedule.length > 0 ? (
					sch_filters.map((item, i) => {
						return (
							<FilterGroup
								key={i}
								name={item.name}
								isSelected={item.isSelected}
								index={i}
								setSelected={setSch_filters}
							/>
						);
					})
				) : (
					<></>
				)}
			</div> */}
			{displayClock && (
				<AddEdit_Schedule
					data={edit_Data}
					index={edit_Index}
					allData={allSchedule}
					scheduleAction={scheduleAction}
					onClose={onClose}
					onSave={onsaving}
					onDelete={onDelete}
					relay_id={props.relay_id}
					switches={
						allDevices[props?.selectedIndex].product_Id == 5
							? allDevices[props?.selectedIndex].device_details.switches_details
							: []
					}
					isEdit={isEdit}
				/>
			)}

			{allSchedule.length > 0 ? (
				<div className="spl-sch-list">
					{allSchedule.map((ele, ind) => {
						const item = { ...ele, id: ind };

						const handleClick = () => {
							if (connection === true) {
								setIsEdit(true);
								schedule_Edit(item);
								setScheduleAction("EDIT");
							} else {
								toast.dismiss();
								toast.error("Unable to Connect With Device");
							}
						};

						if (view === "smart" && String(item.relay_id) !== String(props.relay_id)) {
							return null;
						}

						return (
							<div key={ind} style={{ width: "100%" }} onClick={handleClick}>
								<Schedule_Component index={ind} data={item} toggleSwitch={toggleSwitch} />
							</div>
						);
					})}
				</div>
			) : (
				<div className="sch-no-list-container">No Schedule Exists</div>
			)}

			<div className="add_sch_but_outer">
				<div
					className="add_but"
					onClick={() => {
						if (connection == true) {
							setIsEdit(false);
							schedulerCreation();
							setScheduleAction("ADD");
						} else {
							toast.dismiss();
							toast.error("Unable to Connect With Device");
						}
					}}
				>
					<img style={{ marginRight: "10px" }} src={add_sch} />
					Add Schedules
				</div>
			</div>
		</div>
	);
};

export default Scheduler_Component;
