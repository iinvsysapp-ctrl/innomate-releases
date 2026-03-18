/**
 * Devices List Page
 */

import {
	apiService,
	ArrowIcon,
	CircleCancelIcon,
	FirmwareIcon,
	InfoRoundIcon,
	PaginationArrowIcon,
	PanelIcon,
	RelocateIcon,
	ResetIcon,
	SearchOutlineIcon,
	TextRoundIcon,
} from "@packages/shared";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Devices = () => {
	const navigate = useNavigate();
	const [devices, setDevices] = useState([]);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [hierarchyStage, setHierarchyStage] = useState(0);
	const [skeleton, setSkeleton] = useState(true);
	const [cardOpen, setCardOpen] = useState(false);
	const [cardData, setCardData] = useState([]);
	const [selectedValue, setSelectedValue] = useState("");
	const [childHierarchyList, setChildHierarchyList] = useState([]);

	const getHierarchyLevel = async () => {
		const payload = {
			method: "get",
			url: "users/get-hierarchy-level",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const hierarchyLevel = response?.data?.hierarchy_level;
			setHierarchyLevel(hierarchyLevel);
			hierarchyLevel.length > 0 ? getListOfDeviceAPI() : setSkeleton(false);
		}
		if (response?.data?.hierarchy_level?.length === 0) {
			// setNoData({ ...noData, hierarchyData: true });
			setSkeleton(false);
		}
		setSkeleton(false);
	};

	const getListOfDeviceAPI = async (location_id = null, pageNumber = 1) => {
		const payload = {
			method: "get",
			url: `v3/devices/list-of-device?location_id=${location_id}&shared_user_id=${null}&is_recursive=${true}&page=${pageNumber}&limit=10`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const deviceList = response.data.data;
			console.log(deviceList, "deviceList");
			setDevices([
				{
					hierarchyPath: ["Apartment", "Floor 1", "Home 1", "Room 1"],
					devices: [
						{
							device_Id: "69941c078061108c8053ce31",
							name: "Panel1",
							location_id: "699bf5f36c0b780612be000a",
							app_id: 5,
							_id: "69941c078061108c8053ce31",
							node_type: "2",
							entry_flg: false,
							cur_firm_vrs: "1.1",
							hw_vrs: "1.2",
							svr_ota: true,
							token: "",
							secondAdmin: "",
							device_sim_num: "",
							user_sim_num: ["0", "0", "0", "0", "0"],
							otp: "",
							BLE_mac: "4C:75:25:F2:65:EE",
							router_ssid: "Hari",
							router_mac: "fe:ad:f2:8e:4b:5e",
							brand_name: "",
							model_name: "",
							capacity: null,
							auto_onoff_enable: false,
							sch_ovr_auto_onoff: false,
							high_temp_thrs: 28,
							low_temp_thrs: 24,
							cold_power_on_cnt: 0,
							recvr_reset_cnt: 0,
							app_svr_con_cnt: 0,
							svr_con_count: 51,
							tot_svr_con_on_dur: 51272,
							tot_app_svr_device_on_dur: 0,
							tot_app_svr_con_on_dur: 0,
							dev_app_last_discon_time: null,
							dev_svr_last_discon_time: 1773648835,
							skt_session_cnt: 0,
							log_print_cnt: 0,
							tot_energy_consume: null,
							active_pwr_accum_val: null,
							idle_pwr_accum_val: null,
							build_number: 58,
							avg_rssi: null,
							dev_con_cnt: 6,
							conn_status: "2",
							region: "India",
							timezone: "Asia/Kolkata",
							periodic_on_off: false,
							serial_no: "SPL00020260217YR",
							switches: [
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "1",
									switch_name: "Switch1",
									switch_type: "dishwasher",
									switch_image: "dishwasher.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "2",
									switch_name: "Switch2",
									switch_type: "warth",
									switch_image: "war.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
							],
							createdAt: "2026-02-17T07:43:04.073Z",
							updatedAt: "2026-03-16T08:13:55.008Z",
							latitude: 11.9392308,
							longitude: 79.8083776,
							product_id: 5,
						},
					],
				},
				{
					hierarchyPath: ["Apartment", "Floor 1", "Home 1", "Room 1"],
					devices: [
						{
							device_Id: "69941c078061108c8053ce31",
							name: "Panel1",
							location_id: "699bf5f36c0b780612be000a",
							app_id: 5,
							_id: "69941c078061108c8053ce31",
							node_type: "2",
							entry_flg: false,
							cur_firm_vrs: "1.1",
							hw_vrs: "1.2",
							svr_ota: true,
							token: "",
							secondAdmin: "",
							device_sim_num: "",
							user_sim_num: ["0", "0", "0", "0", "0"],
							otp: "",
							BLE_mac: "4C:75:25:F2:65:EE",
							router_ssid: "Hari",
							router_mac: "fe:ad:f2:8e:4b:5e",
							brand_name: "",
							model_name: "",
							capacity: null,
							auto_onoff_enable: false,
							sch_ovr_auto_onoff: false,
							high_temp_thrs: 28,
							low_temp_thrs: 24,
							cold_power_on_cnt: 0,
							recvr_reset_cnt: 0,
							app_svr_con_cnt: 0,
							svr_con_count: 51,
							tot_svr_con_on_dur: 51272,
							tot_app_svr_device_on_dur: 0,
							tot_app_svr_con_on_dur: 0,
							dev_app_last_discon_time: null,
							dev_svr_last_discon_time: 1773648835,
							skt_session_cnt: 0,
							log_print_cnt: 0,
							tot_energy_consume: null,
							active_pwr_accum_val: null,
							idle_pwr_accum_val: null,
							build_number: 58,
							avg_rssi: null,
							dev_con_cnt: 6,
							conn_status: "2",
							region: "India",
							timezone: "Asia/Kolkata",
							periodic_on_off: false,
							serial_no: "SPL00020260217YR",
							switches: [
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "1",
									switch_name: "Switch1",
									switch_type: "dishwasher",
									switch_image: "dishwasher.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "2",
									switch_name: "Switch2",
									switch_type: "warth",
									switch_image: "war.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
							],
							createdAt: "2026-02-17T07:43:04.073Z",
							updatedAt: "2026-03-16T08:13:55.008Z",
							latitude: 11.9392308,
							longitude: 79.8083776,
							product_id: 5,
						},
					],
				},
				{
					hierarchyPath: ["Apartment", "Floor 1", "Home 1", "Room 1"],
					devices: [
						{
							device_Id: "69941c078061108c8053ce31",
							name: "Panel1",
							location_id: "699bf5f36c0b780612be000a",
							app_id: 5,
							_id: "69941c078061108c8053ce31",
							node_type: "2",
							entry_flg: false,
							cur_firm_vrs: "1.1",
							hw_vrs: "1.2",
							svr_ota: true,
							token: "",
							secondAdmin: "",
							device_sim_num: "",
							user_sim_num: ["0", "0", "0", "0", "0"],
							otp: "",
							BLE_mac: "4C:75:25:F2:65:EE",
							router_ssid: "Hari",
							router_mac: "fe:ad:f2:8e:4b:5e",
							brand_name: "",
							model_name: "",
							capacity: null,
							auto_onoff_enable: false,
							sch_ovr_auto_onoff: false,
							high_temp_thrs: 28,
							low_temp_thrs: 24,
							cold_power_on_cnt: 0,
							recvr_reset_cnt: 0,
							app_svr_con_cnt: 0,
							svr_con_count: 51,
							tot_svr_con_on_dur: 51272,
							tot_app_svr_device_on_dur: 0,
							tot_app_svr_con_on_dur: 0,
							dev_app_last_discon_time: null,
							dev_svr_last_discon_time: 1773648835,
							skt_session_cnt: 0,
							log_print_cnt: 0,
							tot_energy_consume: null,
							active_pwr_accum_val: null,
							idle_pwr_accum_val: null,
							build_number: 58,
							avg_rssi: null,
							dev_con_cnt: 6,
							conn_status: "2",
							region: "India",
							timezone: "Asia/Kolkata",
							periodic_on_off: false,
							serial_no: "SPL00020260217YR",
							switches: [
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "1",
									switch_name: "Switch1",
									switch_type: "dishwasher",
									switch_image: "dishwasher.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "2",
									switch_name: "Switch2",
									switch_type: "warth",
									switch_image: "war.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
							],
							createdAt: "2026-02-17T07:43:04.073Z",
							updatedAt: "2026-03-16T08:13:55.008Z",
							latitude: 11.9392308,
							longitude: 79.8083776,
							product_id: 5,
						},
					],
				},
				{
					hierarchyPath: ["Apartment", "Floor 1", "Home 1", "Room 1"],
					devices: [
						{
							device_Id: "69941c078061108c8053ce31",
							name: "Panel1",
							location_id: "699bf5f36c0b780612be000a",
							app_id: 5,
							_id: "69941c078061108c8053ce31",
							node_type: "2",
							entry_flg: false,
							cur_firm_vrs: "1.1",
							hw_vrs: "1.2",
							svr_ota: true,
							token: "",
							secondAdmin: "",
							device_sim_num: "",
							user_sim_num: ["0", "0", "0", "0", "0"],
							otp: "",
							BLE_mac: "4C:75:25:F2:65:EE",
							router_ssid: "Hari",
							router_mac: "fe:ad:f2:8e:4b:5e",
							brand_name: "",
							model_name: "",
							capacity: null,
							auto_onoff_enable: false,
							sch_ovr_auto_onoff: false,
							high_temp_thrs: 28,
							low_temp_thrs: 24,
							cold_power_on_cnt: 0,
							recvr_reset_cnt: 0,
							app_svr_con_cnt: 0,
							svr_con_count: 51,
							tot_svr_con_on_dur: 51272,
							tot_app_svr_device_on_dur: 0,
							tot_app_svr_con_on_dur: 0,
							dev_app_last_discon_time: null,
							dev_svr_last_discon_time: 1773648835,
							skt_session_cnt: 0,
							log_print_cnt: 0,
							tot_energy_consume: null,
							active_pwr_accum_val: null,
							idle_pwr_accum_val: null,
							build_number: 58,
							avg_rssi: null,
							dev_con_cnt: 6,
							conn_status: "2",
							region: "India",
							timezone: "Asia/Kolkata",
							periodic_on_off: false,
							serial_no: "SPL00020260217YR",
							switches: [
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "1",
									switch_name: "Switch1",
									switch_type: "dishwasher",
									switch_image: "dishwasher.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "2",
									switch_name: "Switch2",
									switch_type: "warth",
									switch_image: "war.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
							],
							createdAt: "2026-02-17T07:43:04.073Z",
							updatedAt: "2026-03-16T08:13:55.008Z",
							latitude: 11.9392308,
							longitude: 79.8083776,
							product_id: 5,
						},
					],
				},
				{
					hierarchyPath: ["Apartment", "Floor 1", "Home 1", "Room 1"],
					devices: [
						{
							device_Id: "69941c078061108c8053ce31",
							name: "Panel1",
							location_id: "699bf5f36c0b780612be000a",
							app_id: 5,
							_id: "69941c078061108c8053ce31",
							node_type: "2",
							entry_flg: false,
							cur_firm_vrs: "1.1",
							hw_vrs: "1.2",
							svr_ota: true,
							token: "",
							secondAdmin: "",
							device_sim_num: "",
							user_sim_num: ["0", "0", "0", "0", "0"],
							otp: "",
							BLE_mac: "4C:75:25:F2:65:EE",
							router_ssid: "Hari",
							router_mac: "fe:ad:f2:8e:4b:5e",
							brand_name: "",
							model_name: "",
							capacity: null,
							auto_onoff_enable: false,
							sch_ovr_auto_onoff: false,
							high_temp_thrs: 28,
							low_temp_thrs: 24,
							cold_power_on_cnt: 0,
							recvr_reset_cnt: 0,
							app_svr_con_cnt: 0,
							svr_con_count: 51,
							tot_svr_con_on_dur: 51272,
							tot_app_svr_device_on_dur: 0,
							tot_app_svr_con_on_dur: 0,
							dev_app_last_discon_time: null,
							dev_svr_last_discon_time: 1773648835,
							skt_session_cnt: 0,
							log_print_cnt: 0,
							tot_energy_consume: null,
							active_pwr_accum_val: null,
							idle_pwr_accum_val: null,
							build_number: 58,
							avg_rssi: null,
							dev_con_cnt: 6,
							conn_status: "2",
							region: "India",
							timezone: "Asia/Kolkata",
							periodic_on_off: false,
							serial_no: "SPL00020260217YR",
							switches: [
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "1",
									switch_name: "Switch1",
									switch_type: "dishwasher",
									switch_image: "dishwasher.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
								{
									app_switch_lock: false,
									is_dimmer_supported: false,
									switch_id: "2",
									switch_name: "Switch2",
									switch_type: "warth",
									switch_image: "war.png",
									src_name: true,
									enrg_id: "1",
									timer_dur: 0,
									set_timer: false,
								},
							],
							createdAt: "2026-02-17T07:43:04.073Z",
							updatedAt: "2026-03-16T08:13:55.008Z",
							latitude: 11.9392308,
							longitude: 79.8083776,
							product_id: 5,
						},
					],
				},
			]);
			const total = response.data?.total || 0;
			setTotalPages(Math.ceil(total / 10));
		}
	};

	useEffect(() => {
		getHierarchyLevel();
	}, []);

	useEffect(() => {
		if (hierarchyLevel?.length > 0) {
			getListOfDeviceAPI(null, page);
		}
	}, [page, hierarchyLevel]);

	const handleChildNode = () => {
		if (hierarchyLevel.length - 1 >= hierarchyStage) {
			hierarchyLevel.length - 1 > hierarchyStage && setHierarchyStage(hierarchyStage + 1);
			setChildHierarchyList((prev) => [...prev, selectedValue]);
			// setSkeleton(true);
			getListOfDeviceAPI(selectedValue?._id);
			setCardOpen(false);
			setSelectedValue("");
		}
	};

	const handleRemoveChildNode = (index) => {
		if (childHierarchyList.length > 0) {
			const spliceChildData = childHierarchyList.splice(0, index);
			const _id = spliceChildData.length
				? spliceChildData[spliceChildData?.length - 1]?._id
				: null;
			// setSkeleton(true);
			getListOfDeviceAPI(_id);
			setHierarchyStage(index);
			setChildHierarchyList(spliceChildData);
		}
	};

	const handleShowPopup = async () => {
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${
				childHierarchyList.length == 0 ? null : childHierarchyList[hierarchyStage - 1]?._id
			}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const hierarchyList = response.data.data;
			console.log(hierarchyList, "hierarchyList");
			setCardData(hierarchyList);
			hierarchyList.length > 0 ? setCardOpen(true) : toastShow("No hierarchy");
		}
	};

	const getVisiblePages = () => {
		const pages = [];
		const maxVisible = 7;

		let start = Math.max(1, page - 3);
		let end = Math.min(totalPages, start + maxVisible - 1);

		if (end - start < maxVisible - 1) {
			start = Math.max(1, end - maxVisible + 1);
		}

		for (let i = start; i <= end; i++) {
			pages.push(i);
		}

		return pages;
	};

	const searchPanel = async (e) => {
		console.log(e.target.value);
		if (e.target.value) {
			const payload = {
				method: "get",
				url: `v3/devices/devices-search?query=${e.target.value}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const deviceList = response.data.data;
				console.log(deviceList, "searchPanel");
				setDevices(deviceList);
				// const total = response.data?.total || 0;
				setTotalPages(1);
			}
		} else {
			getListOfDeviceAPI();
		}
	};

	return (
		<div className={"p-5 relative bg-red-500 h-full"}>
			{/* Header */}
			<div className="flex mb-5 justify-between h-[10%] bg-yellow-500">
				<div className="flex flex-row items-center">
					<div className="flex justify-center h-9.5 w-8 cursor-pointer">
						<ArrowIcon />
					</div>
					<div className="flex flex-col">
						<h2 className="text-2xl font-medium text-[rgba(28,28,30,0.8)]">Devices</h2>
						<div className="text-gray-500">
							Manage and control smart devices installed across your building hierarchy.
						</div>
					</div>
				</div>
				<div className="flex items-center gap-10 justify-between">
					<div className="flex px-10 py-3 rounded-full border border-[rgba(201,163,95,1)] cursor-pointer hover:opacity-50 gap-2 items-center justify-center">
						<RelocateIcon />
						<text className="text-[rgba(201,163,95,1)]">Manage Devices</text>
					</div>
					<div className="flex px-10 py-3 rounded-full hover:opacity-50 bg-[rgba(201,163,95,1)] cursor-pointer gap-2 items-center justify-center">
						<FirmwareIcon />
						<text className="text-[rgba(255,255,255,1)]">Firmware update</text>
					</div>
				</div>
			</div>
			{hierarchyLevel.length > 0 && (
				<div className="flex w-100% mb-5 items-center justify-between h-[8%] bg-yellow-500">
					<div className="flex w-[50%] gap-5">
						{childHierarchyList.length <= hierarchyStage && (
							<div
								className="flex px-5 h-10 rounded-full bg-[rgba(255,255,255,1)] cursor-pointer items-center justify-center"
								onClick={() => handleShowPopup()}
							>
								<text className="text-[rgba(201,163,95,1)]">
									Select {hierarchyLevel[hierarchyStage]} +
								</text>
							</div>
						)}
						{childHierarchyList.map((item, index) => {
							return (
								<div
									className="flex px-5 h-10 rounded-full bg-[rgba(255,255,255,1)] cursor-pointer items-center justify-center"
									onClick={() => handleRemoveChildNode(index)}
									key={index}
								>
									<text numberOfLines={1}>{item?.name}</text>
								</div>
							);
						})}
					</div>
					<div className="flex flex-row items-center gap-10">
						<div className="flex w-120 h-10 rounded-full bg-[rgba(255,255,255,1)] cursor-pointer items-center justify-start px-5 gap-2">
							<SearchOutlineIcon />
							<input
								placeholder="Search switch panel..."
								className="w-80 border-none outline-none focus:ring-0"
								onChange={searchPanel}
							/>
						</div>
						<div
							className="flex gap-1 cursor-pointer items-center justify-center"
							onClick={() => handleRemoveChildNode(0)}
						>
							<ResetIcon />
							<text>Reset</text>
						</div>
					</div>
				</div>
			)}

			{/* Empty State */}
			{devices.length > 0 && hierarchyLevel.length > 0 ? (
				<>
					<div className="h-[65%] grid gap-3 grid-cols-[repeat(auto-fill,minmax(280px,1fr))] p-10 overflow-y-auto overflow-x-hidden bg-yellow-500">
						{devices.map((item, index) => {
							return (
								<>
									{item?.devices?.map((deviceItem, deviceIndex) => (
										<div
											className="flex w-65 h-70 bg-[rgba(250,250,250,1)] justify-center rounded-[2rem] cursor-pointer shadow-[0_10px_20px_rgba(0,0,0,0.3)] hover:opacity-80"
											key={index}
										>
											<div key={deviceIndex} className="flex flex-col justify-between w-[100%]">
												<div className="flex flex-col justify-center gap-2 h-[80%]">
													<div className="flex justify-center h-[35%]">
														<div className="flex  items-center gap-2 w-[80%] border-b-1 border-gray-300">
															<div className="self-start">
																<PanelIcon />
															</div>

															<div className="flex flex-col self-start">
																<h2 className="text-[18px] text-[rgba(28,28,30,1)] font-[600]">
																	{deviceItem.name}
																</h2>
																<div>
																	<text className="block w-30 min-w-0 truncate text-[10px] text-[12px] text-[rgba(107,107,107,1)] font-[600]">
																		{item?.hierarchyPath?.join(" > ")}
																	</text>
																	<p className="text-[12px] text-[rgba(201,163,95,1)] font-[500]">
																		{deviceItem?.switches?.length}{" "}
																		{deviceItem?.switches?.length > 1 ? "switches" : "switch"}
																	</p>
																</div>
															</div>
														</div>
													</div>
													<div className="flex justify-center h-[45%]">
														<div className="flex flex-col">
															{deviceItem?.switches?.slice(0, 3).map((switchItem, switchIndex) => (
																<p key={switchIndex} className="flex text-[16px] text-[rgba(107,107,107,1)]">
																	{switchIndex + 1}. {switchItem.switch_type}
																</p>
															))}
															{deviceItem?.switches?.length > 3 && (
																<p className="text-[16px] ">+{deviceItem.switches.length - 3} switches</p>
															)}
														</div>
													</div>
												</div>
												<div className="flex justify-center items-center h-[20%] rounded-b-[2rem] bg-[rgba(209,207,207,0.08)] gap-3">
													<p className="text-[16px] text-[rgba(201,163,95,1)] font-[600]">
														{"View Switches "}
													</p>
													<ArrowIcon direction={"right"} style={{ color: "rgba(201,163,95,1)" }} />
												</div>
											</div>
										</div>
									))}
								</>
							);
						})}
					</div>
					<div className="flex border-t border-[rgba(216,210,202,0.5)] mt-2 h-[10%] bg-yellow-500">
						<div className="flex justify-center items-center gap-2 w-full">
							{/* LEFT ARROW */}
							<div
								className={`cursor-pointer ${page === 1 ? "opacity-40 pointer-events-none" : ""}`}
								onClick={() => setPage(page - 1)}
							>
								<PaginationArrowIcon direction="left" />
							</div>

							{/* PAGE NUMBERS */}
							{getVisiblePages().map((p) => (
								<div
									key={p}
									onClick={() => setPage(p)}
									className={`w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer text-sm font-semibold ${
										p === page
											? "bg-[#C9A35F] text-white"
											: "bg-gray-100 text-gray-600 hover:bg-gray-200"
									}`}
								>
									{p}
								</div>
							))}

							{/* RIGHT ARROW */}
							<div
								className={`cursor-pointer ${
									page === totalPages ? "opacity-40 pointer-events-none" : ""
								}`}
								onClick={() => setPage(page + 1)}
							>
								<PaginationArrowIcon direction="right" />
							</div>
						</div>
					</div>
				</>
			) : (
				<div className="flex flex-col gap-5 text-center items-center justify-center h-[500px]">
					<InfoRoundIcon />

					<h3 className="text-xl text-[#1a1a2e] mb-2 font-medium">No Devices Found</h3>

					<p className="text-gray-500 mb-6">Start by adding your first smart device</p>

					{/* <button className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
						Add Device
					</button> */}
				</div>
			)}
			{/* {cardOpen && ( */}
			<div
				className={`absolute top-0 left-0 z-10 h-[720px] w-full transition-opacity duration-1000 ${
					cardOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
				}`}
				style={{ background: "rgba(0,0,0,0.24)" }}
				onClick={() => {
					setCardOpen(false);
					setSelectedValue("");
				}}
			>
				<div
					className={`flex flex-col h-full w-[35%] bg-white justify-between py-5 items-center shadow-lg ml-auto transform transition-transform duration-1000 ${
						cardOpen ? "translate-x-0" : "translate-x-full"
					}`}
					onClick={(e) => e.stopPropagation()}
				>
					<div className="flex flex-col justify-around max-h-140 w-[90%]">
						<div className="flex justify-between h-25 w-[100%] self-center border-b-1 border-gray-300 mb-2">
							<div className="h-20">
								<p className="text-[16px] font-[500] text-[rgba(28,28,30,1)]">Choose apartment </p>
								<p className="text-[14px] font-[200] text-[rgba(107,107,107,1)]">
									Choose a apartment to move selected devices
								</p>
							</div>
							<div className="flex h-20 w-20 justify-center items-center">
								<div
									className="cursor-pointer"
									onClick={() => {
										setCardOpen(false);
										setSelectedValue("");
									}}
								>
									<CircleCancelIcon size={30} />
								</div>
							</div>
						</div>
						<div className="flex grid grid-cols max-h-110 overflow-y-auto overflow-x-hidden">
							{cardData.map((item) => {
								const label = item?.name;
								const firstLetter = label[0];
								const lastLetter = label[label.length - 1];
								const text = `${firstLetter}${lastLetter}`;
								console.log(item);

								return (
									<div
										key={item._id}
										className={`flex h-16 items-center bg-[rgba(244,244,244,1))] p-4 justify-start gap-3 mb-2 rounded-[2rem] cursor-pointer hover:opacity-80 ${
											selectedValue._id == item._id && "border-1 border-[rgba(201,163,95,1)]"
										}`}
										onClick={() => setSelectedValue(item)}
									>
										{item?.catagory_image && <div>red</div>}
										<TextRoundIcon text={text} />
										<p>{label}</p>
									</div>
								);
							})}
						</div>
					</div>
					<div className="flex items-end justify-center gap-5 h-20 w-[90%] border-t-2 border-gray-300">
						<div
							className="flex h-13 items-center w-[45%] border-1 border-gray-[rgba(107,107,107,1)] justify-center rounded-[2rem] cursor-pointer 
						hover:opacity-80 text-[rgba(107,107,107,1)]"
							onClick={() => {
								setCardOpen(false);
								setSelectedValue("");
							}}
						>
							Close
						</div>
						<button
							disabled={selectedValue == ""}
							onClick={() => handleChildNode()}
							className={`flex h-13 w-[45%] items-center bg-[rgba(201,163,95,1))] justify-center rounded-[2rem] cursor-pointer  text-[rgba(255,255,255,1)] ${
								selectedValue == "" ? "opacity-50" : "hover:opacity-80"
							}`}
						>
							Confirm
						</button>
					</div>
				</div>
			</div>
			{/* )} */}
		</div>
	);
};

export default Devices;
