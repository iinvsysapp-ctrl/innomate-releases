import React, { useEffect, useState } from "react";
import styles from "../styles/LowHighVolt.module.css";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Switch } from "@mui/material";
import { GENERAL, INFO } from "../core/Constant.js";
import { saveConsoles } from "../core/logManager.js";

const LowHighVoltComponent = ({ VoltValue, isLowVolt, submit, id, setIsActive, value }) => {
	const [isSrc1, setIsSrc1] = useState(true);
	const [toggle, setToggle] = useState(() => {
		if (!VoltValue) return false;
		const initialDetails = VoltValue?.src1_details;
		if (!initialDetails) return false;
		return isLowVolt
			? (initialDetails?.enable_low_volt ?? false)
			: (initialDetails?.enable_high_volt ?? false);
	});

	useEffect(() => {
		const voltObj = VoltValue[isSrc1 ? "src1_details" : "src2_details"];
		setToggle(isLowVolt ? voltObj?.enable_low_volt : voltObj?.enable_high_volt);

		formik.setFieldValue(
			"lowVolt",
			isLowVolt ? voltObj?.low_volt_thrs : voltObj?.high_volt_thrsh
		);
	}, [isSrc1, VoltValue]);

	const formik = useFormik({
		enableReinitialize: true,
		initialValues: {
			lowVolt: isLowVolt
				? (VoltValue?.src1_details?.low_volt_thrs ?? 160)
				: (VoltValue?.src1_details?.high_volt_thrsh ?? 231),
		},
		validationSchema: Yup.object({
			lowVolt: Yup.number().when([], {
				is: () => toggle === true,
				then: (schema) =>
					schema
						.required("Required")
						.min(isLowVolt ? 100 : 230, `Must be at least ${isLowVolt ? 100 : 230}`)
						.max(isLowVolt ? 200 : 300, `Must be ${isLowVolt ? 200 : 300} or less`),
				otherwise: (schema) => schema.notRequired(),
			}),
		}),
		onSubmit: (values) => {
			saveConsoles(
				`${INFO} ${GENERAL} Device settings Accordion handleSubmit", ${JSON.stringify({
					inputValue: values?.lowVolt,
					toggle: toggle,
					id: id,
					src1: isSrc1,
				})} ${JSON.stringify(values)}`
			);
			submit({ inputValue: values?.lowVolt, toggle: toggle, id: id, src1: isSrc1 });
			setIsActive(false);
		},
	});

	return (
		<div className={styles.innerContent}>
			<div className={styles.toggleNav}>
				<div className={`${styles.toggleIndicator} ${!isSrc1 ? styles.active : ""}`}></div>
				<div
					className={`${styles.but1} ${isSrc1 ? styles.activeText : ""}`}
					onClick={() => setIsSrc1(true)}
				>
					{value?.src1_name}
				</div>
				<div
					className={`${styles.but2} ${!isSrc1 ? styles.activeText : ""}`}
					onClick={() => setIsSrc1(false)}
				>
					{value?.src2_name}
				</div>
			</div>

			<p style={{ color: "white", fontSize: "12px", marginTop: "10px" }}>
				When the voltage {isLowVolt ? "decreases" : "increases"} below the chosen threshold, the
				device will automatically cut off the supply and turn it back ON when the voltage{" "}
				{isLowVolt
					? "rises above 20 volts from the chosen threshold"
					: "is within the desired operation range"}
				.
			</p>
			<p style={{ color: "white", fontSize: "12px", margin: "0px" }}>
				Note: Please consult an appropriate technician before modifying this value
			</p>

			<div className={styles.toggle}>
				<p style={{ color: "white", fontSize: "12px", margin: "0px" }}>
					Enable Auto cut off during {isLowVolt ? "Low" : "High"} voltage
				</p>
				<Switch
					checked={toggle}
					onChange={() => setToggle((prev) => !prev)}
					sx={{
						"& .MuiSwitch-switchBase.Mui-checked": {
							color: "#fff",
							transform: "translateX(16px)",
						},
						"& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
							backgroundColor: "#58D501",
							opacity: 1,
						},
						"& .MuiSwitch-thumb": {
							backgroundColor: "#fff",
						},
						"& .MuiSwitch-track": {
							backgroundColor: "#ccc",
							borderRadius: "20px",
						},
					}}
				/>
			</div>

			<form
				onSubmit={formik.handleSubmit}
				style={{
					width: "100%",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{toggle ? (
					<>
						<input
							type="number"
							name="lowVolt"
							value={formik.values.lowVolt}
							onChange={formik.handleChange}
							onBlur={formik.handleBlur}
							placeholder="Enter voltage"
							style={{
								padding: "8px 12px",
								outline: "none",
								fontSize: "16px",
								border: "1px solid #bebebe",
								backgroundColor: "white",
								color: "black",
								borderRadius: "6px",
								width: "100%",
							}}
						/>
						{formik.touched.lowVolt && formik.errors.lowVolt && (
							<div style={{ color: "red", fontSize: "12px" }}>{formik.errors.lowVolt}</div>
						)}

						<p style={{ color: "white", fontSize: "12px" }}>
							Note: Input value must be between {isLowVolt ? "100 to 200" : "230 to 300"}
						</p>
					</>
				) : (
					<></>
				)}

				<button
					type="submit"
					style={{
						marginTop: "10px",
						borderRadius: "20px",
						boxShadow: "none",
						outline: "none",
						border: "1px solid #ccc",
						color: "black",
						padding: "8px 16px",
						cursor: "pointer",
					}}
				>
					Submit
				</button>
			</form>
		</div>
	);
};

export default LowHighVoltComponent;
