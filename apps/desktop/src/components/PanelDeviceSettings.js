import React, { useState } from "react";
import { MdEdit } from "react-icons/md/index.js";
import styles from "../styles/PanelDeviceSetiings.module.css";
import { FaArrowRight, FaChevronDown } from "react-icons/fa/index.js";
import { Switch } from "@mui/material";
import { useFormik } from "formik";
import LowHighVoltComponent from "./LowHighVoltComponent.js";
const PanelDeviceSettings = ({ openRenamePopup, setIsOpen }) => {
	const [value, setValue] = useState("Smart Panel"); // final value
	const [isEditing, setIsEditing] = useState(false); // toggle edit mode
	const [islowVolt, setIsLowVolt] = useState(false); // toggle edit mode
	const [ishighVolt, setIsHighVolt] = useState(false); // toggle edit mode

	const placeholder = "Smart Panel";
	const [lowVolt, setLowVolt] = useState({
		inverter: 160,
		non_inverter: 160,
		inverter_toggle: false,
		non_inverter_toggle: false,
	});
	const [highVolt, setHighVolt] = useState({
		inverter: 240,
		non_inverter: 240,
		inverter_toggle: false,
		non_inverter_toggle: false,
	});

	const handleChangeLowVolt = (e) => {
		setLowVolt(e.target.value);
	};

	const handleChangeHighVolt = (e) => {
		setHighVolt(e.target.value);
	};

	const handleEditClick = () => {
		setIsEditing(true);
	};

	const handleChange = (e) => {
		setValue(e.target.value);
	};

	return (
		<div className={styles.settingsContainer}>
			<p style={{ fontSize: "18px", fontWeight: "700", color: "white", marginTop: "10%" }}>
				Device Settings
			</p>
			<div className={styles.switchContainerCont}>
				<div className={styles.inputContainer}>
					<div className={styles.container}>
						<input
							type="text"
							value={value}
							onChange={handleChange}
							placeholder={placeholder}
							readOnly={!isEditing}
							className={styles.input}
							autoFocus={!isEditing}
							style={{
								backgroundColor: isEditing ? "#fff" : "#6d6d6d",
								cursor: isEditing ? "text" : "default",
								color: isEditing ? "black" : " rgba(171, 171, 171, 1)",
							}}
						/>
						<MdEdit onClick={handleEditClick} className={styles.icon} />
					</div>
					<div className={styles.contStyle}>
						<p style={{ margin: "0px" }}>Switch Name</p>
						<FaArrowRight onClick={() => openRenamePopup()} style={{ cursor: "pointer" }} />
					</div>

					<div className={styles.contStyle}>
						<p style={{ margin: "0px" }}>Low Voltage Configuration</p>
						<FaChevronDown
							style={{ fontSize: "17px", cursor: "pointer", transition: "transform 0.3s" }}
							className={islowVolt ? styles.rotate : ""}
							onClick={() => setIsLowVolt(!islowVolt)}
						/>
					</div>

					<div className={`${styles.voltCont} ${islowVolt ? styles.show : styles.hide}`}>
						<LowHighVoltComponent VoltValue={lowVolt} setVoltValue={setLowVolt} isLowVolt={true} />
					</div>

					<div className={styles.contStyle}>
						<p style={{ margin: "0px" }}>High Voltage Configuration</p>
						<FaChevronDown
							style={{ fontSize: "17px", cursor: "pointer", transition: "transform 0.3s" }}
							className={ishighVolt ? styles.rotate : ""}
							onClick={() => setIsHighVolt(!ishighVolt)}
						/>
					</div>
					<div className={`${styles.voltCont} ${ishighVolt ? styles.show : styles.hide}`}>
						<LowHighVoltComponent
							VoltValue={highVolt}
							setVoltValue={setHighVolt}
							isLowVolt={false}
						/>
					</div>
					{isEditing && (
						<div style={{ display: "flex", justifyContent: "space-between", width: "40%" }}>
							<button
								className={styles.saveButton}
								onClick={() => {
									setIsOpen(false);
									setIsEditing(false);
								}}
							>
								Cancel
							</button>
							<button
								className={styles.saveButton}
								onClick={() => {
									setIsOpen(false);
									setIsEditing(false);
								}}
							>
								Submit
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default PanelDeviceSettings;
