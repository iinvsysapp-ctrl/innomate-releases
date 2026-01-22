import React from "react";
import styles from "../styles/DropdownDevices.module.css";

function DropdownDevices({ selectedDevice, handleChange }) {
	return (
		<React.Fragment>
			<div className={styles.productsDropdown}>
				<select className={styles.deviceDropdown} value={selectedDevice} onChange={handleChange}>
					<option value="all" className={styles.dropdownValue}>
						ALL
					</option>
					<option value="smaZer" className={styles.dropdownValue}>
						Smazer
					</option>
					<option value="sZephyr" className={styles.dropdownValue}>
						Szephyr
					</option>
					<option value="smAmpMax" className={styles.dropdownValue}>
						SmAmp Max
					</option>
					{/* <option value="vidhyuraksha" className={styles.dropdownValue}>
            Vidyuraksha
          </option> */}
				</select>
			</div>
		</React.Fragment>
	);
}

export default DropdownDevices;
