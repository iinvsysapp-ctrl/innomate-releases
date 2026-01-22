import { useEffect, useState } from "react";
import styles from "../styles/HomeScreen.module.css";
import { getApiCall, postApiCall } from "../auth/Api.js";
import { useDispatch, useSelector } from "react-redux";
import { TbSettings } from "react-icons/tb/index.js";
import background from "../assets/svg/background.svg";
import { ERROR, LOGIN } from "../core/Constant.js";
import { useNavigate } from "react-router-dom";
import { socketDisconnectFunc } from "../Socket/socketio.js";
import toast from "react-hot-toast";
import { saveConsoles } from "../core/logManager.js";
import CustomAlert from "../components/CustomAlert.js";
import ToggleSwitch from "../components/ToggleNav.js";
import MultiProduct from "../components/MultiProduct.js";
import { APP_CONFIG } from "../constants.js";
import LogoutSVG from "../assets/svg/LogoutSVG.js";
import FloatingButton from "../components/FloatingButton.js";

const Home = () => {
	const view = localStorage.getItem("View") || "multi";
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const user_id = useSelector((state) => state.user_token);
	const userToken = useSelector((state) => state.user_token);

	const [logoutAlert, setLogoutAlert] = useState(false);
	const [multiUnlinked, setMultiUnlinked] = useState({
		count: 0,
		devices: [],
	});
	const [panelUnlinked, setPanelUnlinked] = useState({
		count: 0,
		devices: [],
	});

	// useEffect(() => {
	// 	const fetchBuildNumber = async () => {
	// 		try {
	// 			const res = await getApiCall({}, `/status/get_build_No/${encodeURIComponent(5)}`);

	// 			console.error("response build number", res);
	// 		} catch (e) {
	// 			console.error("erorrrrr", e);
	// 		}
	// 	};
	// 	fetchBuildNumber();
	// }, []);

	useEffect(() => {
		fetchUnlinked();
		localStorage.removeItem("SELECTED_DEVICE");
	}, [view]);

	const logoutAPI = async () => {
		var payload = {
			user_id: userToken,
		};
		postApiCall(payload, "web/users/logout")
			.then(async (response) => {
				toast.dismiss();
				console.log("response........", response);
				var temp = response;

				if (temp.body.status === "success") {
					socketDisconnectFunc();
					dispatch({
						type: "ALL_STATE_UPDATE",
						authToken: null,
						user_token: null,
						associativeDevice: [],
						userDetails: null,
						smokeDectorAlaramSound: null,
						loader: {},
					});
					await localStorage.removeItem("user_id");
					await localStorage.removeItem("userDetials");
					await localStorage.removeItem("view");
					await localStorage.removeItem("associative_devices");
					await localStorage.removeItem("ScheduleConfig");
					await localStorage.removeItem("Scheduler_last_synced");
					await localStorage.removeItem("auth_token");
					await localStorage.removeItem("buzzer_sound");
					await localStorage.removeItem("BreadCrumbs");

					window.location.hash = "/";
					window.location.reload();
					toast.success(temp.body.message);
				} else {
					toast.error(temp.body.message);
				}
			})
			.catch((err) => {
				saveConsoles(`${ERROR} ${LOGIN} Logout API response ERROR ${err}`);
				const errorMessage =
					err.response?.data?.message || err.message || "An unexpected error occurred";
				toast.error(" Server Unreachable");
				if (errorMessage === "Network Error") {
					return;
				}
			});
	};

	const fetchUnlinked = async () => {
		try {
			console.log("unlinked devices1111111111", user_id);
			const res = await getApiCall({}, `/web/devices/getUnlinkedDevices?userId=${user_id}`);

			const devices = res.body.devices || [];
			console.error("unlinked devices", devices);

			const multiProductDevices = devices.filter((device) => {
				const prefix = device.serial_no;
				return !(prefix.startsWith("SPL") || prefix.startsWith("SPNL"));
			});

			// Filter SmartPanel Devices: serial_no starts with "SPL" or "SPNL"
			const smartPanelDevices = devices.filter((device) => {
				const prefix = device.serial_no;
				return prefix.startsWith("SPL") || prefix.startsWith("SPNL");
			});
			console.error("multiProductDevices", multiProductDevices);
			console.error("smartPanelDevices", smartPanelDevices);
			if (multiProductDevices.length) {
				setMultiUnlinked({
					count: multiProductDevices.length,
					devices: multiProductDevices,
				});
			}
			if (smartPanelDevices.length) {
				setPanelUnlinked({
					count: smartPanelDevices.length,
					devices: smartPanelDevices,
				});
			}

			console.log("unlinked devices", devices);
		} catch (err) {
			console.log("Error fetching locations:", err);
		}
	};

	return (
		<div className={styles.mainContainer} style={{ backgroundImage: `url(${background})` }}>
			<MultiProduct view={view} multiUnlinked={multiUnlinked} panelUnlinked={panelUnlinked} />
			{APP_CONFIG.MULTI_SMART_PANEL && <FloatingButton view={view} />}
		</div>
	);
};

export default Home;
