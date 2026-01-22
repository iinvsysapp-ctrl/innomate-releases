import React from "react";
import styles from "../styles/VoltageAlert.module.css";
import VoltageAlertSvg from "../assets/svg/voltageAlert.svg";
import StableSvg from "../assets/svg/stable.svg";
const VoltageAlert = ({ voltageType, state }) => {
	let voltageCont;

	switch (voltageType) {
		case "high":
			voltageCont = {
				name: "High Voltage",
				image: VoltageAlertSvg,
				imageColor: "rgba(238, 62, 62, 0.7)",
				backgroundColor: state ? "rgba(238, 62, 62, 0.7)" : "rgba(70, 64, 64, 0.4)",
				border: state ? "1px solid rgba(238, 62, 62, 0.7)" : "none",
			};
			break;
		case "low":
			voltageCont = {
				name: "Low Voltage",
				image: VoltageAlertSvg,
				imageColor: "rgba(255, 178, 0, 0.8)",
				backgroundColor: state ? "rgba(255, 178, 0, 0.8)" : "rgba(70, 64, 64, 0.4)",
				border: state ? "1px solid rgba(255, 178, 0, 0.8)" : "none",
			};
			break;
		case "normal":
			voltageCont = {
				name: "Stable",
				image: StableSvg,
				imageColor: "transparent",
				backgroundColor: "rgba(70, 64, 64, 0.4)",
				border: state ? "1px solid rgba(55, 247, 120, 0.7)" : "none",
			};
			break;
		default:
			voltageCont = {
				name: "Unknown",
				image: null,
				imageColor: "gray",
				backgroundColor: "rgba(70, 64, 64, 0.4)",
			};
	}

	return (
		<div
			className={`${styles.outer} ${
				state && voltageType === "high"
					? styles.blinkHigh
					: state && voltageType === "low"
					? styles.blinkLow
					: ""
			}`}
			style={{ backgroundColor: voltageCont.backgroundColor, border: voltageCont.border }}
		>
			{state === false && <div className={styles.overlay}></div>}
			<div className={styles.image} style={{ backgroundColor: voltageCont.imageColor }}>
				{voltageCont.image && (
					<img
						src={voltageCont.image}
						style={{ width: "100%", height: "100%", objectFit: "cover" }}
					/>
				)}
			</div>
			<p className={styles.text}>{voltageCont.name}</p>
		</div>
	);
};

export default VoltageAlert;
