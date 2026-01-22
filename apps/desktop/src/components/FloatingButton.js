// FloatingButton.jsx
import { useState } from "react";
import styles from "../styles/HomeScreen.module.css";
import { useNavigate } from "react-router-dom";

const FloatingButton = ({ view }) => {
	// ... (Your existing state and functions remain the same)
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
		<div className={styles.floatingPanel}>
			<div className={styles.fabIcon}>{view === "multi" ? "MP" : "SP"}</div>

			<div className={styles.buttonContainer}>
				<button
					className={`${styles.panelButton} ${view === "multi" ? styles.active : ""}`}
					onClick={view !== "multi" ? toggle : null}
				>
					Multi Product
				</button>
				<button
					className={`${styles.panelButton} ${view === "smart" ? styles.active : ""}`}
					onClick={view !== "smart" ? toggle : null}
				>
					Smart Panel
				</button>
			</div>
		</div>
	);
};

export default FloatingButton;
