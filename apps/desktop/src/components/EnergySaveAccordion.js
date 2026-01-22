import React, { useEffect, useState } from "react";
import "../styles/EnergySaveAccordion.css";
import UpArrowSvg from "../svgComponents/UpArrow.js";
import DownArrowSvg from "../svgComponents/DownArrowSvg.js";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import Switch from "react-switch";
import EnergySaveMode1 from "../svgComponents/EnergySaveMode1.js";
import CheckBox from "../svgComponents/CheckBox.js";
import EnergySaveMode2 from "../svgComponents/EnergySaveMode2.js";
import EnergySaveMode3 from "../svgComponents/EnergySaveMode3.js";
import { saveConsoles } from "../core/logManager.js";
import { GENERAL, INFO } from "../core/Constant.js";

const EnergySaveAccordion = ({
	title,
	content,
	toggleName,
	submit,
	id,
	value,
	toggleValue,
	maxValue,
	minValue,
	isOpen,
}) => {
	const [isActive, setIsActive] = useState(false);
	const [toggle, setToggle] = useState(value);
	const [savingMode, setSavingMode] = useState(toggleValue);

	useEffect(() => {
		if (!isOpen) {
			setIsActive(false);
		}
	}, [isOpen]);

	const validationSchema = Yup.object({
		inputValue: Yup.number()
			.typeError("Value must be a number")
			.moreThan(minValue, `Input must be greater than ${minValue}`) // Greater than condition
			.lessThan(maxValue, `Input must be less than ${maxValue}`) // Less than condition
			.required("Please enter a value"),
	});

	// Form submission handler
	const handleSubmit = (values) => {
		submit({ savingMode: savingMode, toggle: toggle, id: id });
		setIsActive(false);
	};
	return (
		<div className="esa-accordion-item">
			<div className="esa-main-container">
				<div className="esa-accordion-container" onClick={() => setIsActive(!isActive)}>
					<div className="esa-accordion-title" style={{ width: "65%" }}>
						{title}
					</div>
					<div className="esa-accordion-title" style={{ width: "6%" }}>
						{isActive ? <UpArrowSvg /> : <DownArrowSvg />}
					</div>
				</div>

				<div
					className={
						isActive
							? "esa-accordion-content esa-accordion-content-open"
							: "esa-accordion-content esa-accordion-content-close"
					}
				>
					<div>
						<label className="esa-toggle-container">
							<span className="esa-toggle-title">{toggleName}</span>
							<Switch
								onChange={() => {
									setToggle(!toggle);
								}}
								checked={toggle}
								checkedIcon={false}
								uncheckedIcon={false}
							/>
						</label>
					</div>
					{toggle ? (
						<div>
							<div className="esa-content">{content}</div>
							<div className="esa-mode-selection">MODE SELECTION</div>
							<div className="esa-svg-container">
								<div className="esa-svg-style">
									<div className="esa-svg-text-style">Upto 60%</div>
									<div className="esa-svg-text-style"> Saving</div>
									<div
										className="esa-button-click"
										onClick={() => {
											setSavingMode(1);
										}}
									>
										<div>
											<EnergySaveMode1 color={savingMode == 1 ? "#00D8FF" : "#6A6A6A"} />
										</div>
										<div className="esa-svg-text-style">Less</div>
										<div className="esa-svg-text-style">Cooling</div>
										<div>
											<CheckBox color={savingMode == 1 ? "#00D8FF" : "#A5A5A5"} />
										</div>
									</div>
								</div>
								<div className="esa-svg-style">
									<div className="esa-svg-text-style">Upto 40%</div>
									<div className="esa-svg-text-style"> Saving</div>
									<div
										className="esa-button-click"
										onClick={() => {
											setSavingMode(2);
										}}
									>
										<div>
											<EnergySaveMode2 color={savingMode == 2 ? "#00D8FF" : "#6A6A6A"} />
										</div>
										<div className="esa-svg-text-style">Moderate</div>
										<div className="esa-svg-text-style">Cooling</div>
										<div>
											<CheckBox color={savingMode == 2 ? "#00D8FF" : "#A5A5A5"} />
										</div>
									</div>
								</div>
								<div className="esa-svg-style">
									<div className="esa-svg-text-style">Upto 20%</div>
									<div className="esa-svg-text-style"> Saving</div>
									<div
										className="esa-button-click"
										onClick={() => {
											setSavingMode(3);
										}}
									>
										<div>
											<EnergySaveMode3 color={savingMode == 3 ? "#00D8FF" : "#6A6A6A"} />
										</div>
										<div className="esa-svg-text-style">Proper</div>
										<div className="esa-svg-text-style">Cooling</div>
										<div>
											<CheckBox color={savingMode == 3 ? "#00D8FF" : "#A5A5A5"} />
										</div>
									</div>
								</div>
							</div>

							<div className="esa-node-style">
								{savingMode == 1
									? "Device will be kept turn ON for first 30 mins followed by alternate OFF and ON for 30 mins and 15 mins respectively"
									: savingMode == 2
										? "Device will be kept turned ON for first 40 mins followed by alternative OFF and ON for every 15 mins"
										: "Device will be kept turned ON for first 50 mins followed by alternate OFF and ON for 7 mins and 15 mins respectively"}
							</div>
						</div>
					) : (
						<></>
					)}

					<div className="button-contianer">
						<button style={{}} className="esa-buttonStyle" onClick={handleSubmit}>
							Submit
						</button>
					</div>
					{/* <div className="dya-content">{note}</div> */}

					{/* <div>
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
             onChange={() => {
              setToggle(!toggle);
             }}
             checked={toggle}
            />
           </label>
          </div>
          {toggle ? (
           <>
            {" "}
            <div className="text-contanier">
             <Field
              type="text"
              name="inputValue"
              id="inputValue"
              placeholder="Enter your value"
              className="input-field"
             />
            </div>
            <div>
             <ErrorMessage name="inputValue" component="div" className="dya-error-container" />
            </div>
           </>
          ) : (
           <></>
          )}

          <div className="button-contianer">
           <button type="submit" disabled={isSubmitting} style={{}} className="buttonStyle">
            Submit
           </button>
          </div>
         </Form>
        )}
       </Formik>
      </div> */}
				</div>
				{/* )} */}
			</div>
		</div>
	);
};

export default EnergySaveAccordion;
