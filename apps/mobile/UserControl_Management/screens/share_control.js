import React, { useContext, useEffect, useState } from "react";
import {
	SafeAreaView,
	StyleSheet,
	Text,
	View,
	TouchableOpacity,
	FlatList,
} from "react-native";
import { useSelector } from "react-redux";
import BackIcon_Component from "../components/back_icon";
import ButtonComponent from "../../components/btn_Component";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import ShareControlModel from "../components/share_control_model";
import UserControlQRCode from "../components/userControl_QRcode";
import { SUB_URL } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import Alert from "../../AccountsManagement/Components/Alert";
import ControlSelection_Component from "../components/control_selection";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { AuthContext } from "../../Store/context";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import EventEmitter from "../../InstantSocket/eventEmitterStore";
import { elementProps } from "../../helper/elementid";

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

	const Roles = [
		{
			role_id: "1",
			role_name: "Full Access",
			descrp: "Full access to settings and device changes.",
		},
		{
			role_id: "2",
			role_name: "Partial Access",
			descrp: "Can only turn the device on or off.",
		},
		{
			role_id: "3",
			role_name: "View Only Access",
			descrp: "View status only; no control.",
		},
	];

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
			style={{ flex: 1, backgroundColor: app_theme.background }}
		>
			<BackIcon_Component
				{...elementProps("ShareControl_BackButton")}
				navigation={navigation}
				title={"Share"}
			/>

			<View {...elementProps("ShareControl_BodyContainer")} style={styles.body}>
				{/* Role Section */}
				<Text
					{...elementProps("ShareControl_RoleHeading")}
					style={[styles.sectionHeading, { color: app_theme.text }]}
				>
					Role
				</Text>
				{Roles.map((role, ind) => (
					<TouchableOpacity
						{...elementProps(`ShareControl_Role_${role.role_name.replace(/\s+/g, "")}_${ind}`)}
						key={ind}
						onPress={() => setSelectedRole(role.role_id)}
						style={[
							styles.roleCard,
							{
								backgroundColor: app_theme.mode == "dark" ? "#23262A" : "#FFFFFF",
							},
						]}
					>
						<View {...elementProps(`ShareControl_RoleText_${ind}`)}>
							<Text
								{...elementProps(`ShareControl_RoleName_${ind}`)}
								style={[styles.roleTitle, { color: app_theme.text }]}
							>
								{role.role_name}
							</Text>
							<Text {...elementProps(`ShareControl_RoleDesc_${ind}`)} style={styles.roleDesc}>
								{role.descrp}
							</Text>
						</View>
						<View {...elementProps(`ShareControl_RadioOuter_${ind}`)} style={styles.radioOuter}>
							{selectedRole === role.role_id && <View style={styles.radioInner} />}
						</View>
					</TouchableOpacity>
				))}

				{/* Selection Section */}
				<Text
					{...elementProps("ShareControl_SelectionHeading")}
					style={[styles.sectionHeading, { marginTop: hpFromPx(50), color: app_theme.text }]}
				>
					Selection
				</Text>

				<ControlSelection_Component
					{...elementProps("ShareControl_ControlSelection")}
					handleSelectItem={handleSelectItem}
				/>
			</View>

			{/* Share Button */}
			<View {...elementProps("ShareControl_ButtonContainer")} style={styles.buttonView}>
				<ButtonComponent
					{...elementProps("ShareControlButton")}
					buttonName={"Share"}
					onPress={handleShare}
					loader={false}
					disabled={selectedRole === "" || Object.keys(selectedItem).length === 0}
				/>
			</View>

			<ShareControlModel
				{...elementProps("ShareControlModel")}
				assignedTo={assignedTo ? assignedTo : ""}
				isVisible={isModalVisible}
				onClose={() => {
					setModalVisible(false);
				}}
				onGenerateQR={handleGenerateQR}
				onHandleShare={handleSendInvite}
			/>

			<UserControlQRCode
				{...elementProps("ShareControl_QRCode")}
				visible={showQRCode}
				userName={userDetails?.user_id}
				onCancel={() => setShowQRCode(false)}
			/>

			<Alert
				{...elementProps("ShareControlAlert")}
				visible={showAlert}
				onClose={() => setShowAlert(false)}
				title={"Warning !"}
				message={message}
				description={""}
				primaryButtonTitle={statusCode == "209" ? "Ok" : "Continue"}
				primaryButtonIcon={null}
				onPrimaryPress={statusCode == "209" ? () => setShowAlert(false) : handleForceShare}
				secondaryButtonTitle={statusCode == "209" ? "" : "Cancel"}
				buttonType="active"
			/>
		</SafeAreaView>
	);
};

export default ShareControl_Screen;
