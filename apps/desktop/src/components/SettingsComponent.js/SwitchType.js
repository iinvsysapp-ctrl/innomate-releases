import { useState, useEffect } from "react";
import styles from "../../styles/Settings.module.css";
import NameRadio from "../NameWithRadioBut.js";
import toast from "react-hot-toast";
import { postApiCall } from "../../auth/Api.js";
import { associateDeviceUpdate } from "../../core/homeFunctionality.js";

const SwitchType = ({
	relay_id,
	associativeDevice,
	options,
	value,
	setValue,
	closeAccordion,
}) => {
	const [selected, setSelected] = useState(value);

	useEffect(() => {
		setValue(value);
	}, [value]);

	const onSubmit = async (data) => {
		toast.dismiss();
		let payload;
		let updatedSwitches = [];

		updatedSwitches = associativeDevice?.device_details?.switches_details?.map((sw) =>
			sw.switch_id === relay_id
				? { ...sw, switch_type: data.switch_type, switch_image: data.switch_image }
				: sw
		);

		payload = {
			serial_no: associativeDevice?.serial_no,
			name: associativeDevice?.name,
			device_details: {
				...associativeDevice?.device_details,
				switches_details: updatedSwitches,
			},
		};

		const response = await postApiCall(payload, "web/devices/deviceDetials");

		const temp = response.body;
		if (temp.status == "success") {
			const updatedDevice = {
				...associativeDevice,
				device_details: {
					...associativeDevice.device_details,
					switches_details: updatedSwitches,
				},
			};
			associateDeviceUpdate(updatedDevice);

			toast.success("Switch Type updated successfully");

			if (closeAccordion) closeAccordion();
		} else {
			if (temp?.message) {
				toast.error(temp?.message);
			}
		}
	};

	return (
		<div className={styles.outer_cont}>
			<div className={styles.container}>
				<div className={styles.scroll}>
					{options.length > 0 ? (
						options.map((item, index) => (
							<NameRadio
								key={index}
								name="switchType"
								value={item.switch_type}
								checked={selected.switch_type == item.switch_type}
								onChange={() => {
									setSelected(item);
									console.warn("item data", item);
								}}
							/>
						))
					) : (
						<div className={styles.centerBox}>
							<p style={{ margin: "0px" }}>No Type Exists</p>
						</div>
					)}
				</div>
				<div className={styles.buttongroup} onClick={() => onSubmit(selected)}>
					<button className={styles.button}>Submit</button>
				</div>
			</div>
		</div>
	);
};

export default SwitchType;
