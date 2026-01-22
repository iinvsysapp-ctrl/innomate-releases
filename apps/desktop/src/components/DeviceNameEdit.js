import React, { useEffect, useState } from "react";
import "../styles/DeviceNameEdit.css";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import editIcon from "../assets/svg/edit_icon.svg";
import cancelIcon from "../assets/svg/clear.svg";
import saveIcon from "../assets/svg/tick.svg";

const DeviceNameEdit = ({
	title,
	submit,
	id,
	value,
	toggleValue,
	maxValue,
	minValue,
	inputValidationNote,
	isOpen,
	compareValue,
}) => {
	const [isEditable, setIsEditable] = useState(false);
	const [initialValue, setInitialValue] = useState(value || "");
	const formRef = React.useRef();

	const NameRexExp = /^[a-zA-Z0-9]([._-](?![._-])|[a-zA-Z0-9]){0,19}$/;
	const fieldName = `inputValue_${id}`;
	useEffect(() => {
		setIsEditable(false);
		formRef.current?.resetForm({ values: { [fieldName]: value || "" } });
		setInitialValue(value || "");
	}, [isOpen, value]);

	const validationSchema = Yup.object({
		[fieldName]: Yup.string()
			.required("Please enter the value")
			.min(minValue, `Input must be at least ${minValue} characters`)
			.max(maxValue, `Input cannot exceed ${maxValue} characters`)
			.matches(NameRexExp, "Device name can only contain letters, numbers, or both."),
	});

	const validationSchemaSrcName = Yup.object({
		[fieldName]: Yup.string()
			.required("Please enter the value")
			.min(minValue, `Input must be at least ${minValue} characters`)
			.max(maxValue, `Input cannot exceed ${maxValue} characters`)
			.matches(NameRexExp, "Device name can only contain letters, numbers, or both.")
			.test("not-duplicate", "Name must be different from the other source", function (value) {
				return value !== compareValue;
			}),
	});

	const handleSubmit = (values, { resetForm }) => {
		submit({ inputValue: values?.inputValue });
		setIsEditable(false);
		setInitialValue(values?.inputValue);
	};

const handleCancel = (resetForm) => {
  resetForm({ values: { [fieldName]: initialValue || "" } });
  setIsEditable(false);
};

	return (
		<div className="dvc-name-outer">
			{title ? (
				<p
					style={{
						margin: "0px 0px 5px",
						width: "80%",
						color: "white",
						fontWeight: "700",

						fontSize: "16px",
					}}
				>
					Device Name
				</p>
			) : (
				<></>
			)}

			<Formik
				enableReinitialize
				initialValues={{ [fieldName]: initialValue }}
				validateOnChange={isEditable}
				validateOnBlur={isEditable}
				validationSchema={id === 5 || id === 6 ? validationSchemaSrcName : validationSchema}
				innerRef={formRef}
				onSubmit={(values) => {
					submit({ inputValue: values[fieldName], id });
					setIsEditable(false);
					setInitialValue(values[fieldName]);
				}}
			>
				{({ resetForm }) => (
					<Form style={{ width: "100%", height: "100%" }}>
						<div className="input-wrapper">
							<Field
								type="text"
								name={fieldName}
								id={`field-${id}`}
								readOnly={!isEditable}
								placeholder="Enter your name"
								className={`dve-input-field ${isEditable ? "editable" : "readonly"}`}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										document.getElementById(`formik-submit-btn-${id}`)?.click();
									}
								}}
							/>

							{isEditable ? (
								<div
									style={{
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										height: "40px",
										gap: "10px",
										width: "20%",
										padding: "0 10px",
										borderRadius: "5px",
										flexDirection: "row",
									}}
								>
									<img
										src={saveIcon}
										alt="Save"
										className="icon-group"
										onClick={(e) => {
											e.preventDefault();
											document.getElementById(`formik-submit-btn-${id}`)?.click();
										}}
										title="Save"
									/>
									<img
										src={cancelIcon}
										alt="Cancel"
										className="icon-group"
										onClick={() => handleCancel(resetForm)}
										title="Cancel"
									/>
								</div>
							) : (
								<img
									src={editIcon}
									alt="Edit"
									className="edit-icon"
									onClick={() => setIsEditable(true)}
									style={{ cursor: "pointer", width: "12px", marginRight: "5px" }}
								/>
							)}
						</div>
						<ErrorMessage name={fieldName} component="div" className="dve-error-container" />
						<button type="submit" id={`formik-submit-btn-${id}`} style={{ display: "none" }} />
					</Form>
				)}
			</Formik>
		</div>
	);
};

export default DeviceNameEdit;
