import { FaShareFromSquare } from "react-icons/fa6/index.js";
import styles from "../styles/BreadCrumbsName.module.css";
import { MdDeleteForever } from "react-icons/md/index.js";
import { clearLogs, downloadLogs, saveConsoles } from "../core/logManager.js";
import SearchBar from "./SearchBar.js";
import ArrowBendSVG from "../assets/svg/ArrowBendSVG.js";
import PlusIconSVG from "../assets/svg/PlusIconSVG.js";
import { useNavigate, useSearchParams } from "react-router-dom";
import AnalyticsSVG from "../assets/svg/AnalyticsSVG.js";
import LinkedDeviceSVG from "../assets/svg/linkedDeviceSVG.js";
import { TbSettings } from "react-icons/tb/index.js";
import LogoutSVG from "../assets/svg/LogoutSVG.js";
import { socketDisconnectFunc } from "../Socket/socketio.js";
import { postApiCall } from "../auth/Api.js";
import toast from "react-hot-toast";
import { ERROR, LOGIN } from "../core/Constant.js";
import { useDispatch, useSelector } from "react-redux";
import DialogService from "./PopUpComponent/popUpClass.js";

const BreadCrumbsName = ({
	fields,
	searchField,
	setShowOptions,
	showOptions,
	breadCrumbField,
	setBreadCrumbField,
	multiUnlinked,
	panelUnlinked,
}) => {
	const navigate = useNavigate();
	const [pageView] = useSearchParams();
	const view = pageView.get("view") || "multi";
	const dispatch = useDispatch();
	const userToken = useSelector((state) => state.user_state.user_id);

	const handleOptions = () => {
		setShowOptions(!showOptions);
	};

	const handleHierarchyOptionClick = (index) => {
		let updatedBreadcrumbs = breadCrumbField.slice(0, index);
		setBreadCrumbField(updatedBreadcrumbs);
		localStorage.setItem("fields", JSON.stringify(fields));
		localStorage.setItem("BreadCrumbs", JSON.stringify(updatedBreadcrumbs));
	};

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
					await localStorage.removeItem("fields");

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

	return (
		<div className={styles.main_view}>
			<div className={styles.DeviceListView}>Device List</div>
			<div className={styles.hierarchyView}>
				{breadCrumbField?.map((item, index) => {
					return (
						<div
							onClick={() => handleHierarchyOptionClick(index)}
							key={index}
							className={styles.boxView}
						>
							<div style={{ color: "white" }}>{item.value}</div>
							<ArrowBendSVG />
						</div>
					);
				})}
				{breadCrumbField?.length < 4 && (
					<div onClick={handleOptions} className={styles.boxView}>
						<div style={{ color: "white" }}>
							{fields?.[breadCrumbField?.length]?.value
								? `Choose the ${fields[breadCrumbField.length].value}`
								: "Loading options..."}
						</div>
						<PlusIconSVG />
					</div>
				)}
			</div>
			<div className={styles.searchView}>
				<div
					style={{
						width: "15%",
						gap: "10px",
						display: "flex",
						justifyContent: "end",
						alignItems: "center",
						// backgroundColor: "red",
					}}
				>
					<FaShareFromSquare
						title="Share log"
						color="white"
						style={{ fontSize: "1.5vw", cursor: "pointer", marginInline: "2%" }}
						onClick={() => downloadLogs()}
					/>
					<MdDeleteForever
						title="Clear logs"
						color="white"
						style={{ fontSize: "1.5vw", cursor: "pointer", marginInline: "2%" }}
						onClick={() => clearLogs()}
					/>
				</div>
				<TbSettings
					color="white"
					size={25}
					style={{ cursor: "pointer", color: "white" }}
					onClick={() => {
						navigate("/addData", {
							state: {
								screen: "settings",
							},
						});
					}}
				/>
				<div
					onClick={() => {
						DialogService.show({
							model: 3,
							title: "Logout Confirmation!",
							desc: "Are you sure you want to log out from this account?",
							but1Text: "Cancel",
							but1Func: async () => {},
							but2Text: "Logout",
							but2Func: logoutAPI,
						});
					}}
				>
					<LogoutSVG style={{ height: "55px", width: "55px", cursor: "pointer" }} />
				</div>
				<div
					onClick={() =>
						navigate("/statistics", {
							state: {
								screen: view,
							},
						})
					}
					style={{ cursor: "pointer" }}
				>
					<AnalyticsSVG style={{ width: "45px", height: "45px" }} />
				</div>
				<div
					style={{
						cursor:
							view === "multi"
								? multiUnlinked?.devices?.length
								: panelUnlinked?.devices?.length
									? "pointer"
									: "default",
					}}
					onClick={() => {
						if (view === "multi" ? multiUnlinked?.count : panelUnlinked?.count) {
							navigate("/unlinked", {
								state: {
									screen: view,
									devices: view === "multi" ? multiUnlinked?.devices : panelUnlinked?.devices,
								},
							});
						}
					}}
				>
					<LinkedDeviceSVG
						style={{ width: "50px", height: "50px", marginLeft: "10px" }}
						count={view === "multi" ? multiUnlinked?.count : panelUnlinked?.count}
					/>
				</div>
				<div style={{ width: "60%", marginLeft: "10px" }}>
					<SearchBar searchFunc={searchField} />
				</div>
			</div>
		</div>
	);
};

export default BreadCrumbsName;
