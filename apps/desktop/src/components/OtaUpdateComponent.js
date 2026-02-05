import { useEffect, useState } from "react";
import styles from "../styles/OtaUpdate.module.css";
import { postApiCall } from "../auth/Api.js";
import { frimware_Update_Info } from "../helper/commonfunction/functionjson.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { store } from "@packages/shared";

const OTAUpdateComponent = ({ close, associateDevice }) => {
	const associateDevices = useSelector(
		(state) =>
			state?.associativeDevice.find((item) => item.serial_no == associateDevice?.serial_no) ||
			associateDevice,
	);
	const [Loading, setLoading] = useState(false);
	const [deviceUpdate, setDeviceUpdate] = useState(null);

	useEffect(() => {
		checkFirmwareAPI();
	}, []);

	const checkFirmwareAPI = async () => {
		setLoading(true);
		const result = {
			deviceList: [
				{
					device_id: associateDevices?.serial_no,
					build_number: associateDevices?.fctoryDetailsData?.build_number,
					hardware_version: associateDevices?.fctoryDetailsData?.hw_vrs
						? associateDevices?.fctoryDetailsData?.hw_vrs
						: "0",
				},
			],
		};

		try {
			const response = await postApiCall(result, "web/devices/getUpdateAvl");
			console.log("response post api", response);
			if (response?.statusCode >= 200 && response?.statusCode <= 299) {
				console.log(response?.body?.deviceList[0], "response?.body?.deviceList[0]");
				setDeviceUpdate(response?.body?.deviceList[0]);
			}
			setLoading(false);
		} catch (e) {
			console.error(e, "e=============================>");
			setLoading(false);
		}
	};
	const sendFirmwareScheduledTimeToDevice = async (
		serial_no,
		app_id,
		LatestBuildNumber,
		updateNowFlag,
		url,
		url_length,
		bin_file_size,
	) => {
		console.error(
			serial_no,
			app_id,
			LatestBuildNumber,
			updateNowFlag,
			url,
			url_length,
			bin_file_size,
			"sendFirmwareScheduledTimeToDevice==============>",
		);
		let data = {
			setorquery: 1,
			message: "frimwareUpdateInfo",
			total_bin_size: bin_file_size, // UPDATE BIN SIZE
			url: url, // UPDATE URL
			url_length: url_length,
			updateMode: 0,
			modeOfdata: 0, // CHANGED FROM 2 TO 0
			app_id: app_id,
			build_number: LatestBuildNumber,
			updateNowFlag: updateNowFlag,
		};
		let { frame, trancact } = await frimware_Update_Info(data);

		await sendMessage(
			frame,
			serial_no,
			undefined,
			undefined,
			undefined,
			33,
			trancact,
			undefined,
		);
		close();
	};

	const handleOTAUpdate = (time) => {
		const connection =
			store.getState().deviceStatus_state.connection[associateDevices?.serial_no]?.connection;
		if (connection) {
			if (deviceUpdate) {
				const serial_no = associateDevices?.serial_no;
				const app_id = associateDevices?.app_id;
				const LatestBuildNumber = deviceUpdate?.latest_build_number;
				const url = deviceUpdate?.url;
				const url_length = deviceUpdate?.url ? String(deviceUpdate?.url).length : 0;
				const bin_file_size = deviceUpdate?.bin_file_size;
				console.error(deviceUpdate, url_length, "url_length==========>");

				sendFirmwareScheduledTimeToDevice(
					serial_no,
					app_id,
					LatestBuildNumber,
					time == "Now" ? 0 : 1,
					url,
					url_length,
					bin_file_size,
				);
			} else {
				toast.success("No update available");
			}
		} else {
			toast.error("Unable to Connect With Device");
		}
	};

	return (
		<div className={styles.mainView}>
			{Loading ? (
				<div>Loading...</div>
			) : (
				<>
					<div className={styles.upperView}>
						<div style={{ fontSize: "20px" }}>Firmware Auto Update</div>
						<div>
							A firmware update is available, but it requires active connectivity. Devices without
							connectivity will not update.
						</div>
						<div className={styles.detailsView}>
							<div>Details of Update:</div>
							<div className={styles.detailsChildView}>
								<div>Name: </div>
								<div>{associateDevices?.name}</div>
							</div>
							<div className={styles.detailsChildView}>
								<div>Firmware Version: </div>
								<div>{associateDevices?.fctoryDetailsData?.cur_firm_vrs || 0.1}</div>
							</div>
						</div>
						<div className={styles.otaInfo}>
							The firmware update is scheduled to run automatically at 2:00 AM. The user can also
							choose to start it immediately.
						</div>
					</div>
					<div className={styles.bottomView}>
						<div className={styles.buttonStyle} onClick={() => close()}>
							Cancel
						</div>
						<button
							style={{ opacity: deviceUpdate ? 1 : 0.5, border: 0, outline: 0 }}
							disabled={!deviceUpdate}
							className={styles.buttonStyle}
							onClick={() => handleOTAUpdate("Now")}
						>
							Update Now
						</button>
					</div>
				</>
			)}
		</div>
	);
};

export default OTAUpdateComponent;
