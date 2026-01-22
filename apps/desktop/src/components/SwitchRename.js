import React, { useEffect, useState } from "react";
import "../styles/DynamicAccordion.css";
import UpArrowSvg from "../svgComponents/UpArrow.js";
import DownArrowSvg from "../svgComponents/DownArrowSvg.js";
import { FaEdit } from "react-icons/fa/index.js";
import * as Yup from "yup";
import { saveConsoles } from "../core/logManager.js";
import { GENERAL, INFO } from "../core/Constant.js";
import { MdCancel } from "react-icons/md/index.js";

const SwithRename = ({ submit, id, value, isOpen }) => {
	const [isActive, setIsActive] = useState(false);
	const [editedValues, setEditedValues] = useState([]);
	const [editIndex, setEditIndex] = useState(null);

	useEffect(() => {
		if (!isOpen) {
			setIsActive(false);
			setEditIndex(null);
		}
		setEditedValues(value.map((sw) => sw.name));
	}, [isOpen, value]);

	const validationSchema = Yup.string()
		.required("Switch name is required")
		.max(15, "Name must be at most 15 characters");

	const handleSave = () => {
		const hasErrors = editedValues.some((name) => validationSchema.isValidSync(name) === false);
		if (hasErrors) {
			alert("One or more names are invalid (empty or too long). Please fix them before saving.");
			return;
		}

		console.error("editedValues....", editedValues);
		const trimmedValues = editedValues.slice(0, value.length);

		const updatedSwitches = value.map((sw, index) => ({
			...sw,
			name: trimmedValues[index],
		}));

		saveConsoles(
			`${INFO} ${GENERAL} Saving updated switch names: ${JSON.stringify({
				id,
				switches_details: updatedSwitches,
			})}`
		);
		submit({ switches_details: updatedSwitches, id });

		setEditedValues([]);
		setIsActive(false);
		setEditIndex(null);
	};
	const toggleEdit = (index) => {
		console.error("Clicked .....", index);
		setEditIndex(index);
	};

	const handleChange = (index, newName) => {
		const updatedNames = [...editedValues];
		if (index < updatedNames.length) {
			updatedNames[index] = newName;
			setEditedValues(updatedNames);
		}
	};

	return (
		<div className="accordion-item" style={{ width: "100%" }}>
			<div className="dya-main-container">
				<div className="accordion-container" onClick={() => setIsActive(!isActive)}>
					<div className="accordion-title" style={{ width: "65%" }}>
						Switch Rename
					</div>
					<div className="accordion-title" style={{ width: "6%" }}>
						{isActive ? <UpArrowSvg /> : <DownArrowSvg />}
					</div>
				</div>

				<div
					className={
						isActive
							? "dya-accordion-content dya-accordion-content-open"
							: "dya-accordion-content dya-accordion-content-close"
					}
				>
					<div className="switch-group">
						{value?.map((sw, index) => (
							<div key={index} className="switch-item">
								<div className="switch-input-container">
									<input
										type="text"
										value={editedValues[index]}
										onChange={(e) => handleChange(index, e.target.value)}
										placeholder="Enter switch name"
										className={`input-field ${editIndex === index ? "editable" : ""}`}
									/>
									{editIndex === index ? (
										<MdCancel
											size={25}
											style={{ cursor: "pointer", color: "rgba(180, 180, 180, 1)" }}
											onClick={() => toggleEdit(null)}
										/>
									) : (
										<FaEdit className="name-edit-icon" onClick={() => toggleEdit(index)} />
									)}
								</div>
								<p
									style={{
										width: "90%",
										height: "30%",
										display: "flex",
										alignItems: "center",
										justifyContent: "end",
										margin: "0px",
									}}
								>
									Switch {index + 1}
								</p>
							</div>
						))}
					</div>

					<div className="button-contianer">
						<button type="button" className="buttonStyle" onClick={handleSave}>
							Save
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SwithRename;
