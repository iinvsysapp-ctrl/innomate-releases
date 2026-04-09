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
