import React from "react";
import styles from "../styles/smartPanelCard.module.css";
import VoltageIcon from "../assets/svg/voltage.svg";
import CurrentIcon from "../assets/svg/current.svg";
import PowerIcon from "../assets/svg/power.svg";
import VoltageAlert from "../assets/svg/voltageAlert.svg";
import { useNavigate } from "react-router-dom";

const SmartComponentCard = () => {
	const navigate = useNavigate();
	const periodicComponent = () => {
		return [
			{
				image: VoltageIcon,
				name: "VOLTAGE",
				value: "224V",
			},
			{
				image: CurrentIcon,
				name: "CURRENT",
				value: "4.75A",
			},
			{
				image: PowerIcon,
				name: "POWER",
				value: "105.8W",
			},
		];
	};

	const data = periodicComponent();
	return (
		<div
			className={styles.outerContainer}
			style={{ cursor: "pointer" }}
			onClick={() =>
				navigate("/smartPanelDevice", {
					state: { device_info: "", index: "", serialNumber: "" },
				})
			}
		>
			<div className={styles.title}>
				<div className={styles.voltageAlertOuter}>
					<div className={styles.voltageAlert}>
						<img src={VoltageAlert} alt="Voltage" color="green" />
						<p style={{ fontSize: "10px", fontWeight: "400", padding: "0px", margin: "0px" }}>
							High Voltage
						</p>
					</div>
				</div>
				<h3 style={{ fontSize: "20px", fontWeight: "600" }}>Smart Panel</h3>
			</div>
			<div className={styles.body}>
				<div className={styles.buttons}>
					<div className={styles.Active}>
						<h3 className={styles.but}>Active</h3>
						<h3 className={styles.but}>03</h3>
					</div>
					<div className={styles.InActive}>
						<h3 className={styles.but}>Inactive</h3>
						<h3 className={styles.but}>02</h3>
					</div>
				</div>
				<div className={styles.periodic}>
					{data.map((data) => (
						<div className={styles.periodicCont}>
							<img src={data.image} alt={data.name} />
							<h3 style={{ fontSize: "10px", fontFamily: "Roboto, sans-serif" }}>{data.name}</h3>
							<p style={{ fontSize: "12px", fontWeight: "700", fontFamily: "Roboto, sans-serif" }}>
								{data.value}
							</p>
						</div>
					))}
				</div>
			</div>

			{/* <div className={styles.voltagesOuter}>
				<div className={styles.HighVolt} style={{ opacity: "1" }}>
					<img src={HighVolt} alt="High Voltage" />
					<p style={{ fontSize: "12px", fontFamily: "Inter, sans-serif" }}>High Voltage</p>
				</div>
				<div className={styles.LowVolt} style={{ opacity: "1" }}>
					<img src={LowVolt} alt="Low Voltage" />
					<p style={{ fontSize: "12px", fontFamily: "Inter, sans-serif" }}>Low Voltage</p>
				</div>
			</div> */}
		</div>
	);
};

export default SmartComponentCard;
