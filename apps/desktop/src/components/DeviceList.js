import { useNavigate } from "react-router-dom";
import BatterySVG from "../assets/svg/BatterySVG.js";
import CausionSVG from "../assets/svg/CausionSVG.js";
import DisconnectSVG from "../assets/svg/DisconnectSVG.js";
import PowerSVG from "../assets/svg/PowerSVG.js";
import PowerSwitchSVG from "../assets/svg/PowerSwitchSVG.js";
import styles from "../styles/DeviceList.module.css";
import { useSelector } from "react-redux";

const DeviceList = ({ serial_no }) => {
	const allDevices = useSelector((state) => state.associativeDevice);
	const data = allDevices.find((item) => item.serial_no == serial_no);

	const navigate = useNavigate();
	const device_details = data?.device_details;
	const deviceState = useSelector((state) => state.deviceState || {});

	const handleCardClick = () => {
		navigate("/Switches", { state: { associateDevice: data } });
	};

	const directCount = device_details?.switches_details?.filter((sw) => sw.isRaw).length;
	const inverterCount = device_details?.switches_details?.filter((sw) => !sw.isRaw).length;

	return (
		<div onClick={() => handleCardClick()} className={styles.card_view}>
			<div style={{ display: "flex", alignItems: "center", flexDirection: "column", gap: "5px" }}>
				<div className={styles.DeviceName}>{data?.name}</div>
				<div style={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "13px" }}>
					{data?.device_details?.locationPath?.join(" - ")}
				</div>
			</div>
			<div style={{ display: "flex", alignItems: "center", flexDirection: "row", gap: "10px" }}>
				{!data?.connection ? (
					<DisconnectSVG style={{ width: "20px", height: "20px" }} />
				) : deviceState[data?.serial_no]?.deviceStateType === 5 ? (
					<CausionSVG style={{ width: "25px", height: "25px" }} color={"#DC3545"} />
				) : deviceState[data?.serial_no]?.deviceStateType === 8 ? (
					<CausionSVG style={{ width: "25px", height: "25px" }} color={"#DC3545"} />
				) : deviceState[data?.serial_no]?.deviceStateType === 9 ? (
					<CausionSVG style={{ width: "25px", height: "25px" }} color={"rgba(255, 193, 7, 1)"} />
				) : (
					<CausionSVG style={{ width: "25px", height: "25px" }} color={"rgba(74, 222, 128, 1)"} />
				)}
				<div style={{ color: "#fff", fontSize: "16px" }}>
					{!data?.connection ? (
						"Disconnected"
					) : deviceState[data?.serial_no]?.deviceStateType === 5 ? (
						<div style={{ color: "#DC3545", fontSize: "16px" }}>High current</div>
					) : deviceState[data?.serial_no]?.deviceStateType === 8 ? (
						<div style={{ color: "#DC3545", fontSize: "16px" }}>High voltage</div>
					) : deviceState[data?.serial_no]?.deviceStateType === 9 ? (
						<div style={{ color: "rgba(255, 193, 7, 1)", fontSize: "16px" }}>Low voltage</div>
					) : (
						<div style={{ color: "rgba(74, 222, 128, 1)", fontSize: "16px" }}>Stable</div>
					)}
				</div>
			</div>
			<div className={styles.dataOverallView} style={{ opacity: !data?.connection ? 0.5 : 1 }}>
				<div className={styles.DataView}>
					<PowerSVG style={{ width: "35px", height: "35px" }} />
					<div>{directCount} - Direct Power</div>
				</div>
				<div className={styles.DataView}>
					<BatterySVG style={{ width: "35px", height: "35px" }} />
					<div> {inverterCount} - Inverter Power</div>
				</div>
				<div className={styles.DataView}>
					<PowerSwitchSVG style={{ width: "35px", height: "35px" }} />
					<div>{device_details?.switches} - Total Switches</div>
				</div>
			</div>
		</div>
	);
};

export default DeviceList;
