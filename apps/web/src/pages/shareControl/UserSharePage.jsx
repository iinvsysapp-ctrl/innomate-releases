import React, { useEffect, useLayoutEffect, useState } from "react";
import ScreenHeader from "../../components/common/ScreenHeader";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@innomate/theme";
import { apiService, appEventEmitter, toastSuccess, elementProps, USER_ROLES } from "@packages/shared";
import { useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import QRcode from "../../components/Qrcomponent/QRcode";
import { useSelector } from "react-redux";
import { SUB_URL } from "../../constant";
import ShareControlModal from "../../components/common/share_constrol/ShareControlModel";
import { Share, Trash } from "lucide-react";
import ShareUserWorkspace from "../../components/shareUser/ShareUserWorkspace";

function UserSharePage() {
	const { userId, username } = useLocation().state || {};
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

	const isDark = theme.mode === "dark";

	const handleShare = () => {
		setModalVisible(true);
	};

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

	// 	const payload = {
	// 		url: SUB_URL.SHARE_CONTROL,
	// 		data: {
	// 			assigned_to_name: name,
	// 			location_id: allData._id,
	// 			dev_role: role,
	// 			type: allData.type,
	// 			force_flag: flag,
	// 		},
	// 	};

	// 	const response = await apiService(payload);

	// 	if (response?.status >= 200 && response?.status <= 299) {
	// 		if (response?.status == 208) {
	// 			setMessage(response?.data?.message);
	// 			setShowAlert(true);
	// 		} else if (response?.status == 209) {
	// 			setStatusCode("209");
	// 			setMessage(response?.data?.message);
	// 			setShowAlert(true);
	// 		} else {
	// 			navigate(ROUTE_PATHS.SHARE_CONTROL);
	// 			setShowAlert(false);
	// 			toastSuccess(response?.data?.message);
	// 		}
	// 		setModalVisible(false);
	// 	}
	// };
	// const handleGenerateQR = () => {
	// 	console.log("selected role and item before generating QR:", selectedRole, selectedItem);
	// 	socketEmit_Events({ userId: UserId }, "1");
	// 	setShowQRCode(true);
	// };

	// const handleForceShare = () => {
	// 	console.log("Force sharing with:", targetUserRef.current);
	// 	handleSendInvite(targetUserRef.current, true);
	// };

	// const handleSelectItem = (data) => {
	// 	setSelectedItem(data);
	// };

	// const handleSendInviteRef = React.useRef(handleSendInvite);
	// handleSendInviteRef.current = handleSendInvite;

	// useEffect(() => {
	// 	const stableListener = (...args) => {
	// 		handleSendInviteRef.current(...args);
	// 	};
	// 	appEventEmitter.on("share_scan", stableListener);
	// 	return () => {
	// 		appEventEmitter.off("share_scan", stableListener);
	// 	};
	// }, []);
	return (
		<div
          {...elementProps("UserSharePage_Container")}>
			<ScreenHeader
				title="Share"
				subtitle={"Easily share and manage access to your devices with other users."}
				onBack={() => navigate(ROUTE_PATHS.SHARE_CONTROL)}
			/>
			<ShareUserWorkspace permissionOptions={USER_ROLES} username={username || ""} />
		</div>
	);
}

export default UserSharePage;
