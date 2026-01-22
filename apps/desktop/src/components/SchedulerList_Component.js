import React, { useState } from "react";
import styles from "../styles/SchedulerComponent.module.css";
import Switch from "react-switch";
import WeekComponent from "./WeekComponent";

const SchedulerComponent = () => {
	const [toggle, setToggle] = useState(false);
	return (
		<div className={styles.schedulerOuterCont} style={{ opacity: toggle ? 1 : 0.5 }}>
			<div className={styles.header}>
				<p style={{ margin: "0px", fontSize: "16px", fontWeight: "600" }}>Switch - 1</p>
				<p style={{ margin: "0px", fontSize: "10px", fontWeight: "400" }}>
					Duration:<span> 2hrs 5min</span>
				</p>
			</div>
			<div className={styles.time}>
				<p style={{ fontWeight: "700", fontSize: "19px", margin: "0px" }}>
					5:45<span style={{ fontWeight: "600", fontSize: "16px" }}>AM</span>
				</p>
				<Switch
					checked={toggle}
					onChange={(checked, event) => {
						setToggle(!toggle);
						// if (event?.stopPropagation) {
						// 	event.stopPropagation();
						// }
						// toggleSwitch(ele.hh, ele.mm, ind, ele.toggle);
					}}
					onColor={"#58D501"}
					uncheckedIcon={false}
					checkedIcon={false}
					activeBoxShadow="0px 0px 1px 0px rgba(0, 0, 0, 0.2)"
				/>
			</div>
			<WeekComponent />
		</div>
	);
};

export default SchedulerComponent;
