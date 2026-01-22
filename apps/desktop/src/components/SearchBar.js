import React, { useState } from "react";
import styles from "../styles/SearchBar.module.css";
import Switch from "react-switch";
import { useDispatch, useSelector } from "react-redux";
import eventEmitter from "../store/eventemitter.js";
import toast from "react-hot-toast";
import { postApiCall } from "../auth/Api.js";
import { saveConsoles } from "../core/logManager.js";
import { GENERAL, INFO } from "../core/Constant.js";
import { FaSearch } from "react-icons/fa/index.js";

const SearchBar = ({ searchFunc }) => {
	const toggleStatus = useSelector((state) => state.smokeDectorAlaramSound);
	const associativeDevice = useSelector((state) => state.associativeDevice);
	const userID = useSelector((state) => state.user_token);
	const dispatch = useDispatch();

	const shouldShowLabel = associativeDevice.some((device) => device.product_Id === 7);

	const buzzerSoundEnable = async (data) => {
		toast.dismiss();
		let payload1 = {
			//    serial_no: associativeDevice[index]?.serial_no,
			_id: userID,
			master_params: {
				userSmokeAlarm: data,
			},
		};
		await postApiCall(payload1, `web/users/updateAllFields`)
			.then(async (response) => {
				var temp = response ? JSON.parse(response) : response;
				saveConsoles(
					`${INFO} ${GENERAL} buzzerSoundEnable update Api response : ${JSON.stringify(temp)}`
				);
				// toast.dismiss();
				if (temp.status === "success") {
					if (!data) {
						eventEmitter.emit("alarmSound", {
							soundValue: true,
							serial_no: "Clear",
						});
					}
					dispatch({
						type: "SMOKE_SOUND",
						payload: data,
					});
					await localStorage.setItem("buzzer_sound", data);
					toast.success("Data updated successfully");
				} else {
					if (temp?.message) {
						toast.success(temp?.message);
					}
				}
			})
			.catch((error) => {
				saveConsoles(
					`${INFO} ${GENERAL} buzzerSoundEnable update Api response ERROR : ${JSON.stringify(
						error
					)}`
				);
			});
	};
	return (
		<div className={styles.searchContainer}>
			<div className={styles.searchContainerBox}>
				{shouldShowLabel && (
					<label className={styles.sbrToggleContainer}>
						<span className={styles.sbrToggleTitle}>{"Smoke Alarm"}</span>
						<Switch
							uncheckedIcon={false}
							checkedIcon={false}
							handleDiameter={20}
							height={30}
							width={60}
							onChange={(e) => buzzerSoundEnable(e)}
							checked={toggleStatus}
						/>
					</label>
				)}
			</div>

			<div className={styles.innerContainer}>
				<FaSearch className={styles.searchIcon} />
				<input
					type="text"
					placeholder="Search"
					className={styles.searchInput}
					onChange={(e) => {
						searchFunc(e.target.value);
					}}
				/>
			</div>
		</div>
	);
};

export default SearchBar;
