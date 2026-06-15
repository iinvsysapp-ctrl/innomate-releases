import {
	FlatList,
	Pressable,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { useResponsive } from "../../config/responsiveConvert";
import ShareIconSVG from "../../assets/Svg/share_svg";
import { useCallback, useRef, useState } from "react";
import Icon from "react-native-vector-icons/Feather";
import NoUser_SVG from "../svg/no_user";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import Alert from "../../AccountsManagement/Components/Alert";
import BackIcon_Component from "../components/back_icon";
import Avatar_Component from "../components/avatar";
import { SUB_URL } from "../../constants";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { useFocusEffect } from "@react-navigation/native";
import { toPascalCase } from "../helper";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import {
	deleteSharedUser,
	getSharedUsers,
	NetworkErrorScreen,
	useTheme,
	elementProps,
	MARGIN,
} from "@packages/shared";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const UserControl_Screen = ({ navigation }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [sharedUser, setSharedUser] = useState([]);
	const [editIndex, setEditIndex] = useState(null);
	const [showAlert, setShowAlert] = useState(false);
	const [selectedId, setSelectedId] = useState("");
	const [loader, setLoader] = useState(true);
	const [networkError, setNetworkError] = useState(null);
	const { theme } = useTheme();

	useFocusEffect(
		useCallback(() => {
			getSharedUsersDtata();
		}, []),
	);

	const getSharedUsersDtata = async () => {
		setNetworkError(null);
		setLoader(true);
		try {
			const users = await getSharedUsers();
			if (!users) throw new Error("Network error");
			setSharedUser(users.data.users || []);
		} catch (err) {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
		} finally {
			setLoader(false);
		}
	};

	const toggleEditIndex = (index) => {
		setEditIndex(index);
	};

	const handleEditItem = (item) => {
		navigation.navigate("editUserControl", { selectedItem: item });
	};

	const handleRemoveItem = (item) => {
		setSelectedId(item?.user_id);
		setShowAlert(true);
	};

	const handleRemoveAccess = async () => {
		try {
			const result = await deleteSharedUser(selectedId);

			if (result === "success" || result?.status === "success" || result?.success === true) {
				getSharedUsersDtata();
				toastShow(result?.message);
			}
		} catch (error) {
			console.error("Error removing user access:", error);
		} finally {
			setShowAlert(false);
		}
	};

	const styles = StyleSheet.create({
		popupMenu: {
			backgroundColor: "#F2F2F2",
			borderRadius: BORDER_RADIUS.sm,
			paddingLeft: wpFromPx(16),
		},
		optionText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontWeight: "500",
			color: "#797979",
			paddingTop: hpFromPx(9),
			paddingBottom: hpFromPx(9),
		},
		emptyContainer: {
			alignItems: "center",
			justifyContent: "center",
			flex: 1,
		},

		emptyText: {
			marginTop: hpFromPx(16),
			fontSize: rfFromPx(isTablet ? 18 : 16),
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			opacity: 0.7,
		},
		userList: {
			// padding: 10,
			height: "80%",
			paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
			marginTop: MARGIN,
		},
		card: {
			flexDirection: "row",
			alignItems: "center",
			// backgroundColor: "#FFFFFF",
			paddingVertical: hpFromPx(10),
			paddingHorizontal: wpFromPx(10),
			marginBottom: hpFromPx(isTablet ? 10 : 6),
			borderRadius: BORDER_RADIUS.sm,
			elevation: 1,
			shadowColor: "#000",
			shadowOpacity: 0.05,
			shadowOffset: { width: 0, height: 2 },
			shadowRadius: 4,
			width: "100%",
			alignSelf: "center",
		},

		userDetails: {
			marginLeft: wpFromPx(isTablet ? 26 : 14),
			flex: 1,
		},
		userName: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "500",
			color: "#333",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		breadcrumb: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#797979",
			marginTop: hpFromPx(4),
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "400",
		},
		bottomView: {
			height: "10%",
			alignItems: "flex-end",
		},
		shareButton: {
			backgroundColor: PRIMARY_COLOR,
			height: hpFromPx(isTablet ? 62 : 56),
			width: wpFromPx(isTablet ? 165 : 115),
			borderRadius: BORDER_RADIUS.lg,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: wpFromPx(16),
			marginRight: wpFromPx(isTablet ? 60 : 20),
		},
		shareText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: "#FFF",
		},
		iconBox: {
			padding: wpFromPx(10),
		},
	});

	const renderRoomItem = useCallback(
		({ item, index }) => {
			const context =
				item?.location_count > 0
					? `${item?.location_count} ${item?.location_count == 1 ? "location" : "locations"}`
					: item?.devices_count > 0
					? `${item?.devices_count} ${item?.devices_count == 1 ? "device" : "devices"}`
					: "";

			return (
				<Pressable
					{...elementProps(`UserControl_User_${index}`)}
					onPress={() => handleEditItem(item)}
				>
					<View
						{...elementProps(`UserControl_UserCard_${index}`)}
						style={[styles.card, { backgroundColor: theme.colors.card1 }]}
					>
						{/* Avatar */}
						<Avatar_Component {...elementProps(`UserControl_Avatar_${index}`)} item={item} />

						{/* Name and Count */}
						<View {...elementProps(`UserControl_UserDetails_${index}`)} style={styles.userDetails}>
							<Text
								{...elementProps(`UserControl_UserName_${toPascalCase(item?.username)}_${index}`)}
								style={[styles.userName, { color: theme.colors.text }]}
							>
								{toPascalCase(item?.username)}
							</Text>
							<Text {...elementProps(`UserControl_UserCount_${index}`)} style={styles.breadcrumb}>
								{context}
							</Text>
						</View>

						{/* Three Dots Icon */}

						<Menu>
							<MenuTrigger
								{...elementProps(`UserControl_UserMenuTrigger_${index}`)}
								onPress={() => toggleEditIndex(index)}
							>
								<View {...elementProps(`UserControl_UserMenuIconBox_${index}`)} style={styles.iconBox}>
									<Icon
										{...elementProps(`UserControl_UserMenuIcon_${index}`)}
										name="more-vertical"
										size={wpFromPx(22)}
										color="#797979"
									/>
								</View>
							</MenuTrigger>
							<MenuOptions
								{...elementProps(`UserControl_UserMenuOptions_${index}`)}
								customStyles={{
									optionsContainer: [
										styles.popupMenu,
										{ backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#F2F2F2" },
									],
								}}
							>
								<MenuOption
									{...elementProps(`UserControl_EditUser_${index}`)}
									onSelect={() => handleEditItem(item)}
								>
									<Text
										{...elementProps(`UserControl_EditUserText_${index}`)}
										style={styles.optionText}
									>
										Edit
									</Text>
								</MenuOption>
								<MenuOption
									{...elementProps(`UserControl_RemoveUser_${index}`)}
									onSelect={() => handleRemoveItem(item)}
								>
									<Text
										{...elementProps(`UserControl_RemoveUserText_${index}`)}
										style={[styles.optionText, { color: theme.colors.text }]}
									>
										Remove
									</Text>
								</MenuOption>
							</MenuOptions>
						</Menu>
					</View>
				</Pressable>
			);
		},
		[theme],
	);

	return (
		<SafeAreaView
			{...elementProps("UserControl_SafeAreaView")}
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			{/* {loader && <SkeletonLoader type="skeletonlist" />} */}

			<HeaderComponent
				{...elementProps("UserControl_BackButton")}
				navigation={navigation}
				title={"Users"}
			/>
			{loader && <SkeletonLoader type="skeletonlist" />}

			{networkError ? (
				<NetworkErrorScreen
					loading={false}
					error={networkError}
					onRetry={getSharedUsersDtata}
					theme={theme}
					style={{ flex: 1 }}
				/>
			) : sharedUser.length == 0 ? (
				<View {...elementProps("UserControl_NoUsersContainer")} style={styles.emptyContainer}>
					<NoUser_SVG {...elementProps("UserControl_NoUsers_SVG")} />
					<Text
						{...elementProps("UserControl_NoUsersText")}
						style={[styles.emptyText, { color: app_theme.text }]}
					>
						No Users Found
					</Text>
				</View>
			) : (
				<View {...elementProps("UserControl_UserListContainer")} style={styles.userList}>
					{sharedUser.length == 0 ? (
						<View {...elementProps("UserControl_NoUsersContainer")} style={styles.emptyContainer}>
							<NoUser_SVG {...elementProps("UserControl_NoUsers_SVG")} />
							<Text
								{...elementProps("UserControl_NoUsersText")}
								style={[styles.emptyText, { color: app_theme.text }]}
							>
								No Users Found
							</Text>
						</View>
					) : (
						<FlatList
							{...elementProps("UserControl_FlatList")}
							data={sharedUser}
							renderItem={renderRoomItem}
							keyExtractor={(item, idx) => idx.toString()}
							showsVerticalScrollIndicator={false}
						/>
					)}
				</View>
			)}

			{!error && (
				<View {...elementProps("BottomShareButtonContainer")} style={styles.bottomView}>
					<TouchableOpacity
						{...elementProps("UserControlButton")}
						style={[styles.shareButton, { backgroundColor: theme.colors.primaryBrand }]}
						onPress={() => navigation.navigate("shareControl")}
					>
						<ShareIconSVG {...elementProps("ShareIconSVG")} />
						<Text {...elementProps("ShareButtonText")} style={styles.shareText}>
							Share
						</Text>
					</TouchableOpacity>
				</View>
			)}
			<Alert
				{...elementProps("RemoveAccessAlert")}
				visible={showAlert}
				onClose={() => setShowAlert(false)}
				title={"Remove Access"}
				message={"Are you sure you want to remove access for this user?"}
				description={""}
				primaryButtonTitle={"Remove"}
				primaryButtonIcon={null}
				onPrimaryPress={handleRemoveAccess}
				secondaryButtonTitle={"Cancel"}
				buttonType="active"
			/>
		</SafeAreaView>
	);
};

export default UserControl_Screen;
