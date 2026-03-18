import React, { useEffect, useLayoutEffect, useState } from "react";
import ScreenHeader from "../../components/common/ScreenHeader";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { apiService, appEventEmitter, toastSuccess } from "@packages/shared";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { USER_ROLES } from "@packages/shared";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import QRcode from "../../components/Qrcomponent/QRcode";
import { useSelector } from "react-redux";
import { SUB_URL } from "../../constant";
import ShareControlModal from "../../components/common/share_constrol/ShareControlModel";
import { Share, Trash } from "lucide-react";
import ShareUserWorkspace from "../../components/shareUser/ShareUserWorkspace";

// ── helper ──────────────────────────────────────────────────────────────────
const toPascalCase = (str = "") =>
	str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

const fetchChildren = async (_id) => {
	const payload = {
		method: "get",
		url: `${SUB_URL.SUB_HIERARCHY}?hierarchy_id=${_id}`,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299)
		return response.data?.leafHierarchy ?? [];
	return [];
};

// ── RadioList accordion item ─────────────────────────────────────────────────
const RadioList = ({ node, isExpanded, toggleExpand, onSelect, theme, isDark }) => {
	const displayData = node.options ?? [];

	return (
		<div
			className={`rounded-xl overflow-hidden border ${
				isDark ? "border-[#2c2f34]" : "border-gray-200"
			}`}
		>
			{/* Accordion header */}
			<button
				onClick={toggleExpand}
				className={`w-full flex items-center justify-between px-5 py-4 text-sm font-semibold transition-colors ${
					isDark ? "bg-[#23262A] text-white" : "bg-white text-gray-900"
				}`}
			>
				<span style={{ color: node.selected ? undefined : theme.colors.primaryBrand }}>
					{node.selected ? toPascalCase(node.selected.name) : toPascalCase(node.label)}
				</span>
				<motion.span
					whileTap={{ scale: 1 }}
					animate={{ rotate: isExpanded ? 180 : 0 }}
					transition={{ duration: 0.2 }}
					className="text-gray-400 text-base leading-none"
				>
					▾
				</motion.span>
			</button>

			{/* Accordion body */}
			<AnimatePresence initial={false}>
				{isExpanded && (
					<motion.div
						key="content"
						initial={{ height: 0, opacity: 0 }}
						animate={{ height: "auto", opacity: 1 }}
						exit={{ height: 0, opacity: 0 }}
						transition={{ duration: 0.25, ease: "easeInOut" }}
						className="overflow-hidden"
					>
						<div className={`flex flex-col gap-0.5 ${isDark ? "bg-[#1a1c1f]" : "bg-gray-50"}`}>
							{displayData.map((item, index) => {
								const isSelected = node.selected?.name === item.name;
								return (
									<motion.button
										whileTap={{ scale: 1 }}
										key={item._id ?? index}
										onClick={() => onSelect(item)}
										animate={{
											backgroundColor: isSelected
												? isDark
													? "#2c2f34"
													: "#fdf8f5"
												: isDark
													? "#1a1c1f"
													: "#f9fafb",
										}}
										transition={{ duration: 0.2 }}
										className="w-full flex items-center justify-between px-5 py-3.5 text-sm"
									>
										<span className={isDark ? "text-gray-300" : "text-gray-700"}>
											{toPascalCase(item.name)}
										</span>

										{/* Animated radio */}
										<motion.div
											style={{ borderColor: theme.colors.primaryBrand }}
											animate={{ scale: isSelected ? 1.1 : 1 }}
											transition={{ type: "spring", stiffness: 400, damping: 20 }}
											className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
										>
											<motion.div
												style={{ backgroundColor: theme.colors.primaryBrand }}
												className="rounded-full"
												initial={false}
												animate={{
													width: isSelected ? 10 : 0,
													height: isSelected ? 10 : 0,
													opacity: isSelected ? 1 : 0,
												}}
												transition={{ type: "spring", stiffness: 500, damping: 25 }}
											/>
										</motion.div>
									</motion.button>
								);
							})}
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
};

// const ControlSelection_Component = ({ handleSelectItem }) => {
// 	const { theme } = useTheme();
// 	const isDark = theme.mode === "dark";
// 	const [nodes, setNodes] = useState([]);
// 	const [expandedIndex, setExpandedIndex] = useState(0);
// 	const [loading, setLoading] = useState(false);

// 	useLayoutEffect(() => {
// 		getTopHierarchy();
// 	}, []);

// 	const getTopHierarchy = async () => {
// 		const payload = { method: "get", url: SUB_URL.TOP_HIERARCHY, data: "" };
// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			const top = response?.data?.topHierarchy ?? [];
// 			if (top.length > 0) {
// 				setNodes([{ label: `List of ${top[0]?.type}`, options: top, selected: null }]);
// 			}
// 		}
// 	};

// 	const handleSelect = async (index, selectedItem) => {
// 		const currentSelected = nodes[index]?.selected;
// 		if (currentSelected?._id === selectedItem._id) {
// 			setExpandedIndex(null);
// 			return;
// 		}

// 		const updatedNodes = [...nodes];
// 		updatedNodes[index].selected = selectedItem;
// 		updatedNodes.splice(index + 1);
// 		setNodes(updatedNodes);
// 		setExpandedIndex(null);
// 		handleSelectItem(selectedItem);

// 		if (selectedItem?.leaf === true) return;

// 		setLoading(true);
// 		const children = await fetchChildren(selectedItem._id);
// 		setLoading(false);

// 		if (children.length > 0) {
// 			setNodes((prev) => [
// 				...prev,
// 				{ label: `List of ${selectedItem.name}`, options: children, selected: null },
// 			]);
// 			setExpandedIndex(index + 1);
// 		}
// 	};

// 	return (
// 		<div className="flex flex-col gap-2 mx-auto">
// 			{nodes.length === 0 && !loading ? (
// 				<p className="text-center text-xs text-gray-400 py-10">No available data to share</p>
// 			) : (
// 				nodes.map((node, index) => (
// 					<RadioList
// 						key={index}
// 						node={node}
// 						isExpanded={expandedIndex === index}
// 						toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
// 						onSelect={(item) => handleSelect(index, item)}
// 						theme={theme}
// 						isDark={isDark}
// 					/>
// 				))
// 			)}
// 			{loading && (
// 				<div className="flex justify-center py-3">
// 					<motion.div
// 						className="w-5 h-5 rounded-full border-2 border-t-transparent"
// 						style={{ borderColor: theme.colors.primaryBrand, borderTopColor: "transparent" }}
// 						animate={{ rotate: 360 }}
// 						transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
// 					/>
// 				</div>
// 			)}
// 		</div>
// 	);
// };

function UserSharePage() {
	const navigate = useNavigate();
	const { theme } = useTheme();
	const [selectedRole, setSelectedRole] = useState("");
	const [isModalVisible, setModalVisible] = useState(false);
	const [showQRCode, setShowQRCode] = useState(false);
	const [showAlert, setShowAlert] = useState(false);
	const [targetUser, setTargetUser] = useState("");
	const targetUserRef = React.useRef("");
	const updateTargetUser = (name) => {
		targetUserRef.current = name;
		setTargetUser(name);
	};
	const [selectedItem, setSelectedItem] = useState({});
	const [message, setMessage] = useState("");
	const [statusCode, setStatusCode] = useState("");
	const UserId = useSelector((state) => state.user_state.user_id);
	console.log("UserId from Redux:", UserId);
	const isDark = theme.mode === "dark";

	const handleShare = () => {
		setModalVisible(true);
	};

	// const handleSendInvite = async (name, flag = false) => {
	// 	let allData = selectedItem;
	// 	setSelectedItem((prev) => {
	// 		allData = prev;
	// 		return prev;
	// 	});

	// 	let role = selectedRole;
	// 	setSelectedRole((prev) => {
	// 		role = prev;
	// 		return prev;
	// 	});

	// 	setTargetUser(name);
	// 	console.log("Received share_scan event with name:", name);

	// 	const Result = await shareLocation(
	// 		name,
	// 		"location_id_example",
	// 		"Full Access",
	// 		"location",
	// 		flag,
	// 		false,
	// 		["device_id_example"],
	// 	);
	// 	console.log("Share location result:", Result);

	// 	if (Result?.status == 208) {
	// 		setMessage(Result?.data?.message);
	// 		setShowAlert(true);
	// 	} else if (Result?.status == 209) {
	// 		setStatusCode("209");
	// 		setMessage(Result?.data?.message);
	// 		setShowAlert(true);
	// 	} else {
	// 		navigate(ROUTE_PATHS.SHARE_CONTROL);
	// 		setShowAlert(false);
	// 		toastShow(Result?.data?.message);
	// 	}
	// 	setModalVisible(false);

	// 	// You can add additional logic here to handle the invite, such as showing a notification or updating the UI.
	// };
	const handleSendInvite = async (name, flag = false) => {
		let allData = selectedItem;
		setSelectedItem((prev) => {
			allData = prev;
			return prev;
		});

		let role = selectedRole;
		setSelectedRole((prev) => {
			role = prev;
			return prev;
		});

		setTargetUser(name);

		const payload = {
			url: SUB_URL.SHARE_CONTROL,
			data: {
				assigned_to_name: name,
				location_id: allData._id,
				dev_role: role,
				type: allData.type,
				force_flag: flag,
			},
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			if (response?.status == 208) {
				setMessage(response?.data?.message);
				setShowAlert(true);
			} else if (response?.status == 209) {
				setStatusCode("209");
				setMessage(response?.data?.message);
				setShowAlert(true);
			} else {
				navigate(ROUTE_PATHS.SHARE_CONTROL);
				setShowAlert(false);
				toastSuccess(response?.data?.message);
			}
			setModalVisible(false);
		}
	};
	const handleGenerateQR = () => {
		console.log("selected role and item before generating QR:", selectedRole, selectedItem);
		socketEmit_Events({ userId: UserId }, "1");
		setShowQRCode(true);
	};

	const handleForceShare = () => {
		console.log("Force sharing with:", targetUserRef.current);
		handleSendInvite(targetUserRef.current, true);
	};

	const handleSelectItem = (data) => {
		setSelectedItem(data);
	};

	// Keep a ref so the stable listener always calls the latest handleSendInvite
	// without being re-registered (avoids stale closure on selectedItem / selectedRole).
	const handleSendInviteRef = React.useRef(handleSendInvite);
	handleSendInviteRef.current = handleSendInvite;

	useEffect(() => {
		const stableListener = (...args) => {
			handleSendInviteRef.current(...args);
		};
		appEventEmitter.on("share_scan", stableListener);
		return () => {
			appEventEmitter.off("share_scan", stableListener);
		};
	}, []);
	return (
		<div>
			<ScreenHeader
				title="Share"
				subtitle={"Easily share and manage access to your devices with other users."}
				onBack={() => navigate(ROUTE_PATHS.SHARE_CONTROL)}
			/>
			<ShareUserWorkspace permissionOptions={USER_ROLES} />

			{/*
			<div className="container mx-auto p-4 flex flex-col gap-4">
				{USER_ROLES.map((role, ind) => {
					const isSelected = selectedRole === role.role_id;
					return (
						<motion.button
							key={ind}
							whileTap={{ scale: 1 }}
							onClick={() => setSelectedRole(role.role_id)}
							animate={{
								borderColor: isSelected ? theme.colors.primaryBrand : isDark ? "#23262A" : "#e5e7eb",
								backgroundColor: isSelected
									? isDark
										? "#2c2f34"
										: "#fdf8f5"
									: isDark
										? "#23262A"
										: "#ffffff",
							}}
							transition={{ duration: 0.25 }}
							className="flex items-center justify-between w-full p-4 rounded-xl border-2 cursor-pointer"
						>
							<div className="flex flex-col  items-start gap-1">
								<h2 className={`text-sm  font-semibold ${isDark ? "text-white" : "text-gray-900"}`}>
									{role.role_name}
								</h2>
								<p className="text-xs text-gray-500">{role.descrp}</p>
							</div>

							<motion.div
								style={{ borderColor: theme.colors.primaryBrand }}
								animate={{ scale: isSelected ? 1.1 : 1 }}
								transition={{ type: "spring", stiffness: 400, damping: 20 }}
								className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0"
							>
								<motion.div
									style={{ backgroundColor: theme.colors.primaryBrand }}
									className="rounded-full"
									initial={false}
									animate={{
										width: isSelected ? 10 : 0,
										height: isSelected ? 10 : 0,
										opacity: isSelected ? 1 : 0,
									}}
									transition={{ type: "spring", stiffness: 500, damping: 25 }}
								/>
							</motion.div>
						</motion.button>
					);
				})}
			</div>

			<div className="">
				<h1>Selection</h1>
				<ControlSelection_Component handleSelectItem={handleSelectItem} />
			</div>
			<motion.div
				className="absolute bottom-8 right-5"
				initial={{ scale: 0, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 20 }}
			>
				<QRcode
					visible={showQRCode}
					userName={UserId}
					onCancel={() => setShowQRCode(false)}
					theme={theme}
				/>
				<ShareControlModal
					isVisible={isModalVisible}
					onClose={() => setModalVisible(false)}
					onGenerateQR={handleGenerateQR}
					onHandleShare={handleForceShare}
					setTargetUser={updateTargetUser}
				/>
				<motion.button
					onClick={handleShare}
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					className="flex items-center gap-2 px-4 py-2.5 rounded-full text-white text-sm font-semibold shadow-lg"
					style={{
						background: theme.colors.primaryBrand,
						boxShadow: "0 8px 24px rgba(160, 120, 90, 0.4)",
						fontFamily: "'Georgia', serif",
					}}
				>
					<Share />
					Share
				</motion.button>
			</motion.div>
			*/}
		</div>
	);
}

export default UserSharePage;
