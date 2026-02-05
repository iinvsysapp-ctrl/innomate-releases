import { useState } from "react";
import style from "../styles/SideBar.module.css";
import { useNavigate } from "react-router-dom";
import { menuItems } from "../core/menuDecider.js";
import { MENUSELETECTCOLOR, MENUUNSELECTEDCOLOR } from "../config/theme.js";
import { useDispatch, useSelector } from "react-redux";
import CustomAlert from "./CustomAlert.js";
import toast from "react-hot-toast";
import { postApiCall } from "../auth/Api.js";
import Logout from "../svgComponents/Logout.js";
import { clearLogs, downloadLogs, saveConsoles } from "../core/logManager.js";
import { ERROR, LOGIN } from "../core/Constant.js";
import { socketDisconnectFunc } from "../Socket/socketio.js";

function SideBar() {
	const navigate = useNavigate();
	const [showMenu, setShowMenu] = useState(menuItems(1, "#000000", true));
	const [logoutAlert, setLogoutAlert] = useState(false);
	const dispatch = useDispatch();
	const userToken = useSelector((state) => state.user_state.user_id);

	const menuClick = (ele) => {
		let data = menuItems(ele?.id, "#000000", true);
		setShowMenu(data);

		if (ele.id == 5) {
			window.electron.openApp(
				"C:\\Program Files (x86)\\Matrix\\Device Client\\SATATYAWebClient.exe",
			);
		} else if (ele.id == 6) {
			window.electron.openApp("C:\\eSSL\\Access3.5\\Access.exe");
		} else if (ele.id == 7) {
			downloadLogs();
		} else if (ele.id == 8) {
			clearLogs();
		} else if (ele.id == 9) {
		} else {
			navigate(ele?.route);
		}
	};

	const logoutAPI = async () => {
		var payload = {
			user_id: userToken,
		};
		postApiCall(payload, "web/users/logout")
			.then(async (response) => {
				toast.dismiss();
				var temp = response ? JSON.parse(response) : response;
				if (temp.status === "success") {
					socketDisconnectFunc();
					dispatch({
						type: "ALL_STATE_UPDATE",
						authToken: null,
						user_token: null,
						associativeDevice: [],
						userDetails: null,
						smokeDectorAlaramSound: null,
						loader: false,
					});
					await localStorage.removeItem("user_id");
					await localStorage.removeItem("userDetials");
					await localStorage.removeItem("associative_devices");
					await localStorage.removeItem("ScheduleConfig");
					await localStorage.removeItem("Scheduler_last_synced");
					await localStorage.removeItem("auth_token");
					await localStorage.removeItem("buzzer_sound");
					navigate("/");
					toast.success(temp.message);
				} else {
					toast.error(temp.message);
					//  setLoader(false);
					//  setIsLoading(false);
					//  setIsError(temp.message);
					// toast.error(response.message);
				}
			})
			.catch((err) => {
				saveConsoles(`${ERROR} ${LOGIN} Logout API response ERROR ${err}`);
				// setIsLoading(false);
				// Check if err is an object and handle accordingly
				const errorMessage =
					err.response?.data?.message || err.message || "An unexpected error occurred";
				// console.log("sdfdasf", err);

				// toast.error("The IP address appears to be invalid. Please verify it"); // Use the error message string
				toast.error(" Server Unreachable");
				if (errorMessage === "Network Error") {
					// navigate("/ip-config");
					return;
				}
				// console.log(err);
			});
	};

	if (logoutAlert == true) {
		return (
			<div>
				<CustomAlert
					title={"Logout"}
					message={"Are you sure, do you want to logout ?"}
					onClose={() => {
						setLogoutAlert(false);
					}}
					onConfirm={async () => {
						logoutAPI();
					}}
					twoButton={true}
				/>
			</div>
		);
	}
	return (
		<div className={style.pageContainer}>
			<div className={style.container}>
				{/* <div className={style.logo}>
     <LogoSvg width={0.025} />
    </div> */}
				<div className={style.gradientText}>MULTI PRODUCT WEB APPLICATION</div>
			</div>
			<div className={style.menuItemsContainer}>
				{showMenu.map((element, index) => {
					return (
						<div key={index} className={style.sideMenuContainer}>
							<div
								// className={element.state ? style.sideMenuClicked : style.sideMenuBody}
								className={style.sideMenuClicked}
								onClick={() => menuClick(element)}
								tabIndex={0} // Allows focus via Tab key
								onKeyDown={(event) => {
									if (event.key === "Enter" || event.key === " ") {
										menuClick(element);
									}
								}}
							>
								<div className={style.iconWidth}>{element.icon}</div>
								<div
									className={style.menuText}
									style={{
										color: element.state ? MENUSELETECTCOLOR : MENUUNSELECTEDCOLOR,
									}}
								>
									{element.name}
								</div>
							</div>
						</div>
					);
				})}
			</div>
			<div className={style.logoutMainContainer}>
				<div
					tabIndex={0}
					onClick={async () => {
						setLogoutAlert(true);
					}}
					onKeyDown={(event) => {
						if (event.key === "Enter" || event.key === " ") {
							setLogoutAlert(true);
						}
					}}
					className={style.logoutContainer}
				>
					<div className={style.iconWidth}>
						<Logout color={MENUSELETECTCOLOR} />
					</div>
					<div className={style.menuText} style={{ paddingLeft: "10%" }}>
						Logout
					</div>
				</div>
			</div>
		</div>
	);
}

export default SideBar;
