import { useState } from "react";
import styles from "../styles/ToggleSwitch.module.css";
import { useNavigate } from "react-router-dom";

const ToggleSwitch = ({ view }) => {
	const [isOn, setIsOn] = useState(view === "multi" ? true : false);

	const navigate = useNavigate();
	const toggle = () => {
		setIsOn((prev) => !prev);
		if (view === "multi") {
			navigate("/home?view=smart");
			localStorage.setItem("View", "smart");
		} else {
			navigate("/home?view=multi");
			localStorage.setItem("View", "multi");
		}
	};

	return (
		<div className={styles.wrapper}>
			<div className={styles.switch} onClick={toggle}>
				<div className={isOn ? styles.selectView : styles.disSelectView}>MULTI PRODUCT</div>
				<div className={!isOn ? styles.selectView : styles.disSelectView}>SMART PANEL</div>
				<div className={styles.borderStyle}>
					<div className={styles.borderStyleChild}>
						<div className={`${styles.borderBottom} ${isOn && styles.left}`} />
					</div>
					<div className={styles.borderStyleChild1}>
						<div className={`${styles.borderBottom} ${!isOn && styles.right}`} />
					</div>
				</div>
			</div>
		</div>
	);
};

export default ToggleSwitch;
