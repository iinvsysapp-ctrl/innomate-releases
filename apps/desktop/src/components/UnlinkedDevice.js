import { useState } from "react";
import background from "../assets/svg/background.svg";
import styles from "../styles/UnlinkedDevice.module.css";
import popupBackground from "../assets/svg/popupBackground.svg";
import ListContent from "./ListContent.js";
import { useLocation, useNavigate } from "react-router-dom";
import add from "../assets/svg/add.svg";
import { IoChevronBack } from "react-icons/io5/index.js";

const UnlinkedDevice = () => {
	const navigate = useNavigate();
	const { state } = useLocation();
	const [unlinked] = useState(state?.devices || []);
	const [selectedDevicesId, setSelectedDevicesId] = useState([]);

	const go_To_AddFieldScreen = () => {
		let selectedDevice = [];

		for (let i = 0; i < selectedDevicesId.length; i++) {
			const device = unlinked.find((device) => device._id === selectedDevicesId[i]);
			if (device) {
				selectedDevice.push(device);
			}
		}
		console.log("selected devices", selectedDevice);
		navigate("/addData", {
			state: {
				screen: "unlinked",
				selectedDevice: selectedDevice,
			},
		});
	};

	return (
		<div className={styles.full} style={{ backgroundImage: `url(${background})` }}>
			<div className={styles.popup} style={{ backgroundImage: `url(${popupBackground})` }}>
				<div className={styles.header}>
					<div
						style={{
							width: "5%",
							height: "100%",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<IoChevronBack color="white" size={25} cursor={"pointer"} onClick={() => navigate(-1)} />
					</div>
					<div className={styles.titleCont}>
						<div className={styles.title}>ADD FIELD'S DATA</div>
					</div>
				</div>
				<div
					style={{
						width: "80%",
						height: "80%",
						display: "flex",
						// backgroundColor: "yellow",
						justifyContent: "space-around",
						alignItems: "center",
					}}
				>
					<div style={{ height: "80%", width: "30%" }}>
						<ListContent
							data={{
								selected: null,
								value: unlinked,
								loading: false,
								search: "",
								selectedId: "",
								isEdit: false,
								isAdd: false,
							}}
							isAddField={false}
							isEdit={false}
							isDelete={false}
							multiselect={true}
							setSelectedDevices={setSelectedDevicesId}
						/>
					</div>

					<div className={styles.buttonGroup}>
						{selectedDevicesId.length > 0 ? (
							<button
								style={{
									border: "none",
									borderRadius: "5px",
									backgroundColor: "rgba(7, 67, 230, 1)",
									color: "white",
									height: "90%",
									display: "flex",
									flexDirection: "row",
									justifyContent: "space-around",
									width: "65%",
									display: "flex",
									alignItems: "center",
								}}
								onClick={() => go_To_AddFieldScreen()}
							>
								<p style={{ margin: "0px" }}>ADD LOCATION</p>
								<img src={add} style={{ color: "red", margin: "0px" }} height={13} fill="red" />
							</button>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
};

export default UnlinkedDevice;
