// import { store } from "@packages/shared";

// const DeviceMonitoringLogic = () => {
// 	const MaxUsersCheck = async () => {
// 		let All_Devices = associative_devices;

// 		setAllDevices((nextState) => {
// 			All_Devices = [...nextState];
// 			return nextState;
// 		});
// 		let Selected_device;
// 		setSelectedDevice((nextState) => {
// 			Selected_device = nextState;
// 			return nextState;
// 		});

// 		const connectivity =
// 			store.getState().deviceStatus_state.connection[All_Devices[Selected_device].serial_no]
// 				?.connection;
// 		if (connectivity) {
// 			var { frame } = await appid_status_query(All_Devices[Selected_device].app_id);
// 			sendMessage(frame, All_Devices[Selected_device].serial_no)
// 				.then(() => {})
// 				.catch(() => {
// 					toastShow(Globalstrings.MakesureDevice);
// 				});
// 		} else {
// 			navigation.navigate("ShareDevice", All_Devices[Selected_device]);
// 		}
// 	};

// 	const navigateTo = async (value) => {
// 		if (value == "ShareDevice") {
// 			MaxUsersCheck();
// 		} else {
// 			let statevalue = true;
// 			navigation.navigate(value, { selectedDevice, statevalue });
// 		}
// 	};

// 	const AnalyticsRedirect = () => {
// 		setPressed(true);
// 		setTimeout(() => {
// 			setPressed(false);
// 		}, 1000);
// 		navigateTo("Analytics");
// 	};

// 	const schedulerRedirect = () => {
// 		setPressed(true);
// 		setTimeout(() => {
// 			setPressed(false);
// 		}, 1000);
// 		navigateTo("Scheduler");
// 	};

// 	const maintenanceRedirect = () => {
// 		setPressed(true);
// 		navigateTo("Maintenance");
// 		setTimeout(() => {
// 			setPressed(false);
// 		}, 1000);
// 	};

// 	const notificationRedirect = async () => {
// 		setPressed(true);
// 		navigateTo("Notification");
// 		setTimeout(() => {
// 			setPressed(false);
// 		}, 1000);
// 	};

// 	return {
// 		AnalyticsRedirect,
// 		schedulerRedirect,
// 		maintenanceRedirect,
// 		notificationRedirect,
// 	};
// };

// export default DeviceMonitoringLogic;
