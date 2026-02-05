import { useState } from "react";
import styles from "../../styles/Settings.module.css";
import Switch from "react-switch";
import Enable from "../../assets/svg/enable.svg";
import Disable from "../../assets/svg/disable.svg";
import { useDispatch, useSelector } from "react-redux";
import { lock_mode } from "../../helper/commonfunction/functionjson.js";
import { sendMessage } from "../../helper/messageSender/messageSender.js";
import toast from "react-hot-toast";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";
import { store } from "@packages/shared";

const LockSwitch = ({ relay_id, serial_no, closeAccordion }) => {
	const lock_redux = useSelector(
		(state) => state.settings_state.settings_data[serial_no][relay_id]?.lock_on,
	);
	const dispatch = useDispatch();

	const [lockSwitch, setLockSwitch] = useState(lock_redux || false);
	const device_detailsUpdate = async () => {
		let settingsDetails = store.getState().settings_state.settings_data[serial_no];
		console.warn("settings detailssss", settingsDetails);
		let deviceDetails_editedData = {
			serial_no: serial_no,
			relayId: relay_id,
			settings: {
				lock_on: lockSwitch,
			},
		};
		const updateData = {
			[serial_no]: {
				...settingsDetails,
				[relay_id]: {
					...settingsDetails?.[relay_id],
					lock_on: lockSwitch,
				},
			},
		};
		console.warn("updateData", updateData, relay_id);
		const lockedRelayIds = Object.entries(updateData?.[serial_no] || {}).reduce(
			(acc, [key, item]) => {
				if (!isNaN(key) && item?.lock_on) acc.push(Number(key));
				return acc;
			},
			[],
		);

		let id_array = [...lockedRelayIds];
		console.warn("relaaaaaaaaaa", id_array);

		var { frame, trancact, data } = await lock_mode({ manual_lock: id_array });
		sendMessage(frame, serial_no, undefined, "", "", 22, trancact, data)
			.then(async (res) => {
				if (lockSwitch) {
					toast.success("Switch Lock has been enabled successfully!");
				} else {
					toast.success("Switch Lock has been disabled successfully!");
				}

				dispatch(updateDeviceSettings(deviceDetails_editedData));

				if (closeAccordion) closeAccordion();
			})
			.catch((err) => {});
	};

	return (
		<div className={styles.outer_cont}>
			<p className={styles.desc}>
				The Physical Switch Lock Mode allows users to disable a smart panel’s physical switches,
				ensuring the device can only be controlled via the mobile app. This prevents accidental
				toggles and enhances security, while still offering an emergency override option.
			</p>

			<div className={styles.toggleCont}>
				<h1 className={styles.header1}>Switch Lock ON</h1>
				<Switch
					checked={lockSwitch}
					onChange={(e) => setLockSwitch(e)}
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
				/>
			</div>

			<p className={styles.note}>
				Note: In emergencies, users can override the lock by tapping the physical switch 5 times
				consecutively within 10 seconds, which disables lock mode for that specific switch. The
				change will sync to all users once the device reconnects.
			</p>
			<div className={styles.buttongroup}>
				<button className={styles.button} onClick={() => device_detailsUpdate()}>
					Submit
				</button>
			</div>
		</div>
	);
};

export default LockSwitch;
