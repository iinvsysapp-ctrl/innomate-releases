import { useState } from "react";
import styles from "../../styles/Settings.module.css";
import Switch from "react-switch";
import Enable from "../../assets/svg/enable.svg";
import Disable from "../../assets/svg/disable.svg";
import { postApiCall } from "../../auth/Api.js";
import toast from "react-hot-toast";
import { associateDeviceUpdate } from "../../core/homeFunctionality.js";
import { useSelector } from "react-redux";
import { store } from "@packages/shared";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";

const TimerComponent = ({ relay_id, serial_no, closeAccordion }) => {
	const switch_Detail = useSelector(
		(state) => state.settings_state.settings_data[serial_no][relay_id],
	);
	console.error("switch settings details itmer", switch_Detail);

	const hrs = Math.floor((switch_Detail?.timer_dur ?? 0) / 60).toString();
	const mins = ((switch_Detail?.timer_dur ?? 0) % 60).toString();
	const [isOn, setIsON] = useState(switch_Detail?.isTimerON ?? false);
	const [hours, setHours] = useState(hrs);
	const [minutes, setMinutes] = useState(mins);
	const [errors, setErrors] = useState({ hours: "", minutes: "", total: "" });

	const validateTotal = (hrs, mins) => {
		if (hrs === 24 && mins > 0) {
			setErrors((prev) => ({
				...prev,
				total: "Maximum duration allowed is 24 hours only",
			}));
		} else if (hrs === 0 && mins === 0) {
			setErrors((prev) => ({
				...prev,
				total: "Minimum duration must be at least 1 minute",
			}));
		} else {
			setErrors((prev) => ({ ...prev, total: "" }));
		}
	};

	const handleHoursChange = (e) => {
		let val = e.target.value.replace(/\D/g, "");
		if (val.length > 2) return;
		setHours(val);

		const num = parseInt(val || "0", 10);

		if (val !== "" && (num < 0 || num > 24)) {
			setErrors((prev) => ({
				...prev,
				hours: "Hours must be between 0 and 24",
			}));
		} else {
			setErrors((prev) => ({ ...prev, hours: "" }));
		}

		validateTotal(num, parseInt(minutes || "0", 10));
	};

	const handleMinutesChange = (e) => {
		let val = e.target.value.replace(/\D/g, "");
		if (val.length > 2) return;
		setMinutes(val);

		const num = parseInt(val || "0", 10);

		if (val !== "" && (num < 0 || num > 59)) {
			setErrors((prev) => ({
				...prev,
				minutes: "Minutes must be between 0 and 59",
			}));
		} else {
			setErrors((prev) => ({ ...prev, minutes: "" }));
		}

		validateTotal(parseInt(hours || "0", 10), num);
	};

	const submit = async () => {
		let totalduration = Number(hrs) * 60 + Number(minutes);
		console.error("total duration", totalduration);
		let payload = {
			serial_no: serial_no,
			relay_id: relay_id,
			isTimerON: isOn,
			timer_dur: totalduration,
		};
		const response = await postApiCall(payload, "web/devices/set-timer");
		if (response.statusCode == 200) {
			toast.success(response.body.message);

			let updateData = {
				serial_no: serial_no,
				relayId: relay_id,
				settings: {
					timer_dur: totalduration,
					isTimerON: isOn,
				},
			};

			store.dispatch(updateDeviceSettings(updateData));
			if (closeAccordion) closeAccordion();
		} else {
			toast.error("Something went wrong!");
		}
		console.log("temp..............", response);
	};

	return (
		<div className={styles.outer_cont}>
			<p className={styles.desc}>
				Configuring the Device ON duration will update the device with the entered value as default
				duration for the AC to be ON.
			</p>

			{/* Toggle */}
			<div className={styles.toggleCont}>
				<h1 className={styles.header1}>Infinite power ON</h1>
				<Switch
					checked={isOn}
					onChange={(e) => setIsON(e)}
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

			{isOn && (
				<>
					<div className={styles.timerCont}>
						<div className={styles.inputcont}>
							<input
								className={styles.timerInput}
								inputMode="numeric"
								autoFocus={true}
								type="text"
								maxLength={2}
								value={hours}
								onChange={handleHoursChange}
							/>
							<h1 className={styles.inputName}>Hours</h1>
						</div>

						<div className={styles.inputcont}>
							<input
								className={styles.timerInput}
								inputMode="numeric"
								type="text"
								maxLength={2}
								disabled={parseInt(hours || "0", 10) > 24}
								value={minutes}
								onChange={handleMinutesChange}
							/>
							<h1 className={styles.inputName}>Minutes</h1>
						</div>
					</div>

					<div className={styles.errorCont}>
						{errors.hours && <span className={styles.errorText}>{errors.hours}</span>}
						{errors.minutes && <span className={styles.errorText}>{errors.minutes}</span>}
						{errors.total && <span className={styles.errorText}>{errors.total}</span>}
					</div>

					<p className={styles.note}>
						Note: The minimum duration is 1 minute, and the maximum duration is 23 hours and 59
						minutes.
					</p>
				</>
			)}

			<div className={styles.errorCont}>
				{errors.hours && <span className={styles.errorText}>{errors.hours}</span>}
				{errors.minutes && <span className={styles.errorText}>{errors.minutes}</span>}
				{errors.total && <span className={styles.errorText}>{errors.total}</span>}
			</div>

			<p className={styles.note}>
				Note: The minimum duration is 1 minute, and the maximum duration is 23 hours and 59
				minutes.
			</p>
			<div className={styles.buttongroup}>
				<button className={styles.button} onClick={() => submit()}>
					Submit
				</button>
			</div>
		</div>
	);
};

export default TimerComponent;
