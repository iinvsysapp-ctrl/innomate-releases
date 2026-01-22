import styles from "../styles/SwitchComponent.module.css";
import { FaPowerOff } from "react-icons/fa/index.js";
import InverterIcon from "../assets/svg/inverter.svg";

const InverterSwitchComponent = ({ item, index, state, isActive, onClick, loader }) => {
	return (
		<div
			className={styles.wrapper}
			style={{ position: "relative", pointerEvents: isActive ? "auto" : "none" }}
		>
			{loader ? (
				<div
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						right: 0,
						bottom: 0,
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						zIndex: 10,
					}}
				>
					<span className="Loader"></span>
				</div>
			) : (
				<></>
			)}
			<p style={{ width: "100%", textAlign: "center", position: "absolute", top: "8px" }}>
				{item.name}
			</p>

			<div
				className={styles.outerContainer}
				style={{ position: "relative", opacity: !isActive ? "0.3" : "1" }}
			>
				<div className={styles.title} style={{ position: "relative" }}>
					<p
						style={{
							marginTop: "5px",
							fontSize: "12px",
							fontWeight: "800",
							fontFamily: "Orbitron, sans-serif",
							color: "rgba(255, 255, 255, 0.3)",
							left: "10px",
							position: "absolute",
						}}
					>
						{item?.support || "5A"}
					</p>
				</div>

				<div
					className={styles.button}
					style={{
						border: state ? "solid 2px green" : "solid 2px red",
						cursor: "pointer",
					}}
					onClick={() => onClick(index + 1)}
				>
					<FaPowerOff style={{ marginTop: "10px", color: state ? "green" : "red" }} />
					<p style={{ marginTop: "5px" }}>{state ? "Active" : "Inactivate"}</p>
				</div>
			</div>
			<div
				className={styles.circle}
				style={{ right: "0px", filter: !isActive ? "blur(2px)" : "none" }}
			>
				<img src={InverterIcon} alt="Inverter Icon" />
			</div>
		</div>
	);
};

export default InverterSwitchComponent;
