import React, { useEffect } from "react";
import styles from "../../styles/PeriodicComponent.module.css";
import Periodic_Value_Component from "./Periodic_Value_Component.js";
import { periodic_data_update_ProuctType_five } from "../../core/homeFunctionality.js";
import { useSelector } from "react-redux";
import eventEmitter from "../../store/eventemitter.js";

const Periodic_Component = ({ serial_no, energyId }) => {
	useEffect(() => {
		eventEmitter.on("periodic_data_update", periodic_data_update_ProuctType_five);

		return () => {
			eventEmitter.off("periodic_data_update", periodic_data_update_ProuctType_five);
		};
	}, []);

	const periodic_data = useSelector((state) => state?.periodic_data?.[serial_no]);

	const peri_data = {
		Current: periodic_data?.[energyId]?.current,
		Power: periodic_data?.[energyId]?.power,
		Voltage: periodic_data?.[energyId]?.voltage,
	};

	return (
		<div className={styles.peri_comp}>
			{Object.entries(peri_data).map(([key, value], index, arr) => (
				<React.Fragment key={key}>
					<Periodic_Value_Component name={key} value={value ?? "-"} />
					{index !== arr.length - 1 && <div className={styles.vertical_line} />}
				</React.Fragment>
			))}
		</div>
	);
};

export default Periodic_Component;
