import React, { useState } from "react";
import styles from "../styles/DeviceComponent.module.css";

const days = ["S", "M", "T", "W", "T", "F", "S"];
const WeekComponent = ({ weekdays }) => {
	return (
		<div className={styles.week_container} >
			{days?.map((day, index) => {
				const isSelected = weekdays?.includes(index);
				return (
					<div key={index} className={`${styles.day_box} ${isSelected ? styles.selected : ""}`}>
						{isSelected && <div className={styles.dot} />}
						{day}
					</div>
				);
			})}
		</div>
	);
};

export default WeekComponent;
