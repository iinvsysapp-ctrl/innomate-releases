import React, { useContext, useEffect, useState } from "react";
import { SafeAreaView, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { useSelector } from "react-redux";
import BackIcon_Component from "../components/back_icon";
import ButtonComponent from "../../components/btn_Component";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import ShareControlModel from "../components/share_control_model";
import UserControlQRCode from "../components/userControl_QRcode";
import { SUB_URL } from "../../constants";
import Alert from "../../AccountsManagement/Components/Alert";
import ControlSelection_Component from "../components/control_selection";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { AuthContext } from "../../Store/context";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import EventEmitter from "../../InstantSocket/eventEmitterStore";
import { elementProps } from "../../helper/elementid";
import { apiService } from "@packages/shared";
import { USER_ROLES } from "@packages/shared";
import ShareUserWorkspace from "../../components/user-share/ShareUserWorkspace";
import { useTheme } from "@packages/shared";

const ShareControl_Screen = ({ navigation, route }) => {
	const assignedTo = route?.params?.assignedTo;
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedRole, setSelectedRole] = useState("");
	const [isModalVisible, setModalVisible] = useState(false);
	const [showQRCode, setShowQRCode] = useState(false);
	const [showAlert, setShowAlert] = useState(false);
	const [targetUser, setTargetUser] = useState("");
	const [selectedItem, setSelectedItem] = useState({});
	const [message, setMessage] = useState("");
	const [statusCode, setStatusCode] = useState("");
	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { theme } = useTheme();

	useEffect(() => {
		EventEmitter.on("share_scan", handleSendInvite);
		return () => {
			EventEmitter.off("share_scan", handleSendInvite);
		};
	}, []);

	const handleShare = () => {
		setModalVisible(true);
	};

	const handleGenerateQR = () => {
		socketEmit_Events({ userId: userDetails?.user_id }, "1");
		setShowQRCode(true);
	};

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
				navigation.goBack();
				setShowAlert(false);
				toastShow(response?.data?.message);
			}
			setModalVisible(false);
		}
	};

	const handleForceShare = () => {
		handleSendInvite(targetUser, true);
	};

	const handleSelectItem = (data) => {
		setSelectedItem(data);
	};

	const styles = StyleSheet.create({
		body: {
			width: "90%",
			alignSelf: "center",
			flex: 1,
		},
		sectionHeading: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: "#323232",
			marginBottom: hpFromPx(isTablet ? 38 : 20),
			fontFamily: FONT_FAMILY_BOLD,
		},
		roleCard: {
			flexDirection: "row",
			justifyContent: "space-between",
			// padding: wpFromPx(16),
			height: hpFromPx(isTablet ? 90 : 68),
			paddingLeft: wpFromPx(28),
			paddingRight: wpFromPx(30),
			backgroundColor: "#fff",
			borderRadius: wpFromPx(10),
			marginBottom: hpFromPx(4),
			alignItems: "center",
		},
		roleTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#23262A",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		roleDesc: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#797979",
			marginTop: hpFromPx(isTablet ? 12 : 6),
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "400",
		},
		radioOuter: {
			width: wpFromPx(24),
			height: wpFromPx(24),
			borderRadius: wpFromPx(12),
			borderWidth: 1,
			borderColor: PRIMARY_COLOR,
			alignItems: "center",
			justifyContent: "center",
		},
		radioInner: {
			width: wpFromPx(16),
			height: wpFromPx(16),
			borderRadius: wpFromPx(8),
			backgroundColor: PRIMARY_COLOR,
		},

		buttonView: {
			width: "90%",
			alignSelf: "center",
			paddingBottom: hpFromPx(25),
		},
	});

	return (
		<SafeAreaView
			{...elementProps("ShareControl_SafeAreaView")}
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			<BackIcon_Component
				{...elementProps("ShareControl_BackButton")}
				navigation={navigation}
				title={"Share"}
			/>
			<ShareUserWorkspace permissionOptions={USER_ROLES} username={assignedTo || ""} />
		</SafeAreaView>
	);
};

export default ShareControl_Screen;
