import { useState } from "react";
import styles from "../../styles/Settings.module.css";
import Switch from "react-switch";
import Enable from "../../assets/svg/enable.svg";
import Disable from "../../assets/svg/disable.svg";
import { useDispatch, useSelector } from "react-redux";
import { lock_mode } from "../../helper/commonfunction/functionjson.js";
import { sendMessage } from "../../helper/messageSender/messageSender.js";
import toast from "react-hot-toast";
import { settingInfoUpdate } from "../../store/action.js";

const LockSwitch = ({ relay_id, serial_no, energy_id, closeAccordion }) => {
	const settings_details = useSelector((state) => state.settingsDetails);
	const dispatch = useDispatch();

	const [lockSwitch, setLockSwitch] = useState(
		settings_details?.settings_Switches?.[serial_no]?.[energy_id]?.lock_on || false
	);
	const device_detailsUpdate = async () => {
		let deviceDetails_editedData = {
			lock_on: lockSwitch,
		};
		const updateData = {
			...settings_details,
			settings_Switches: {
				...settings_details.settings_Switches,
				[serial_no]: {
					...settings_details.settings_Switches?.[serial_no],
					[relay_id]: {
						...settings_details.settings_Switches?.[serial_no]?.[relay_id],
						...deviceDetails_editedData,
					},
				},
			},
		};
		const switchLock_relayIds = Object.entries(updateData.settings_Switches?.[serial_no] || {})
			.filter(([key]) => !isNaN(key))
			.map(([_, item]) => (item?.lock_on ? 1 : 0))
			.reverse();

		let id_array = [...switchLock_relayIds];

		var { frame, trancact, data } = await lock_mode({ manual_lock: id_array });
		sendMessage(frame, serial_no, undefined, "", "", 22, trancact, data)
			.then(async (res) => {
				if (lockSwitch) {
					toast.success("Switch Lock has been enabled successfully!");
				} else {
					toast.success("Switch Lock has been disabled successfully!");
				}

				dispatch(settingInfoUpdate(updateData));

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
