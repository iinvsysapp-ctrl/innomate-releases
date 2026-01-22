import React, { useEffect, useState } from "react";
import "../styles/DynamicAccordion.css";
import UpArrowSvg from "../svgComponents/UpArrow.js";
import DownArrowSvg from "../svgComponents/DownArrowSvg.js";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Switch from "react-switch";
import { saveConsoles } from "../core/logManager.js";
import { GENERAL, INFO } from "../core/Constant.js";
import LowHighVoltComponent from "./LowHighVoltComponent.js";

const Accordion = ({
	title,
	content,
	note,
	toggleName,
	submit,
	id,
	value,
	toggleValue,
	maxValue,
	minValue,
	inputValidationNote,
	isOpen,
	isPanel,
	isLowVolt,
}) => {
	const [isActive, setIsActive] = useState(false);
	const [toggle, setToggle] = useState(toggleValue);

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

	useEffect(() => {
		if (!isOpen) {
			// setToggle(false);
			setIsActive(false);
		}
	}, [isOpen]);

	const validationSchema = Yup.object({
		inputValue: Yup.number()
			.typeError("Value must be a number")
			.integer("Value must be an integer")
			//  .moreThan(minValue, `Input must be greater than ${minValue}`) // Greater than condition
			//  .lessThan(maxValue, `Input must be less than ${maxValue}`) // Less than condition
			.min(minValue, `Input must be greater than or equal to ${minValue}`) // Greater than or equal to
			.max(maxValue, `Input must be less than or equal to ${maxValue}`)
			.required("Please enter a value"),
	});

	// Form submission handler
	const handleSubmit = (values, { resetForm }) => {
		// resetForm(); // Reset the form after submission
		saveConsoles(
			`${INFO} ${GENERAL} Device settings Accordion handleSubmit", ${JSON.stringify({
				inputValue: values?.inputValue,
				toggle: toggle,
				id: id,
			})} ${JSON.stringify(values)}`
		);
		submit({ inputValue: values?.inputValue, toggle: toggle, id: id });
		setIsActive(false);
	};
	return (
		<div className="accordion-item">
			<div className="dya-main-container">
				<div className="accordion-container" onClick={() => setIsActive(!isActive)}>
					<div className="accordion-title" style={{ width: "65%" }}>
						{title}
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
					{isPanel ? (
						<LowHighVoltComponent
							VoltValue={value}
							isLowVolt={isLowVolt}
							submit={submit}
							id={id}
							setIsActive={setIsActive}
							value={value}
						/>
					) : (
						<>
							<div className="dya-content">{content}</div>
							<div className="dya-content">{note}</div>
							<div>
								<Formik
									initialValues={{ inputValue: value }}
									validationSchema={validationSchema}
									onSubmit={handleSubmit}
								>
									{({ isSubmitting }) => (
										<Form>
											<div>
												<label className="dya-toggle-container">
													<span className="dya-toggle-title">{toggleName}</span>
													<Switch
														uncheckedIcon={false}
														checkedIcon={false}
														onChange={() => {
															setToggle(!toggle);
														}}
														checked={toggle}
													/>
												</label>
											</div>
											{toggle ? (
												<>
													<div className="text-contanier">
														<Field
															type="text"
															name="inputValue"
															id="inputValue"
															placeholder="Enter your value"
															className="input-field-acc"
														/>
													</div>
													<div>
														<ErrorMessage
															name="inputValue"
															component="div"
															className="dya-error-container"
														/>
													</div>
													<div className="dya-content">{inputValidationNote}</div>
												</>
											) : (
												<></>
											)}

											<div className="button-contianer">
												<button type="submit" style={{}} className="buttonStyle">
													Submit
												</button>
											</div>
										</Form>
									)}
								</Formik>
							</div>{" "}
						</>
					)}
				</div>
			</div>
		</div>
	);
};

export default Accordion;
