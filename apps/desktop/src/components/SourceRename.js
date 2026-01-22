import React, { useEffect, useState } from "react";
import "../styles/DynamicAccordion.css";
import UpArrowSvg from "../svgComponents/UpArrow.js";
import DownArrowSvg from "../svgComponents/DownArrowSvg.js";
import DeviceNameEdit from "./DeviceNameEdit.js";

const SourceRename = ({ submit, id, value, isOpen }) => {
	const [isActive, setIsActive] = useState(false);

	useEffect(() => {
		if (!isOpen) {
			setIsActive(false);
		}
	}, [isOpen, value]);

	return (
		<div className="accordion-item" style={{ width: "100%" }}>
			<div className="dya-main-container">
				<div className="accordion-container" onClick={() => setIsActive(!isActive)}>
					<div className="accordion-title" style={{ width: "65%" }}>
						Power Source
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
					<div className="src_group">
						<div className="centered-device-wrapper">
							<DeviceNameEdit
								title={false}
								submit={submit}
								value={value.src1_name}
								id={5}
								maxValue={20}
								minValue={1}
								inputValidationNote=""
								isOpen={isOpen}
								compareValue={value.src2_name}
							/>
						</div>
						<div className="centered-device-wrapper">
							<DeviceNameEdit
								title={false}
								submit={submit}
								value={value.src2_name}
								id={6}
								maxValue={20}
								minValue={1}
								inputValidationNote=""
								isOpen={isOpen}
								compareValue={value.src1_name}
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default SourceRename;
