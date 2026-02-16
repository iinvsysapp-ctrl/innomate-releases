import {
	BackHandler,
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { FONT_FAMILY_REGULAR, height } from "../../config/theme";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { Menu, MenuOption, MenuOptions, MenuTrigger } from "react-native-popup-menu";
import { useResponsive } from "../../config/responsiveConvert";
import Icon from "react-native-vector-icons/Feather";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { findIndexConfig } from "../../Application_Configuration_Modules/Logic_Layer/logicMethod";
import LoaderComponent from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/loader_component";
import { elementProps } from "../../helper/elementid";
import { KeyboardAvoidingView } from "react-native";
const SwitchBoardEdit = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const room_id = props?.route?.params?.room_id;
	const RoomData = props?.route?.params?.RoomData;
	const [allDevices, setAllDevices] = useState(props?.route?.params?.allDevices || null);
	const setlistOfDevices = props?.route?.params?.setlistOfDevices || null;
	const navigation = useNavigation();
	const [switchBoardData, setSwitchBoardData] = useState([]);
	const [editIndex, setEditIndex] = useState(null);
	const [editText, setEditText] = useState("");
	const [loader, setLoader] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const editInputRef = useRef(null);

	useFocusEffect(
		useCallback(() => {
			room_id && getAllSwitchBoardAPI();

			const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

			return () => {
				backHandler.remove();
			};
		}, []),
	);

	const backAction = useCallback(async () => {
		navigation.goBack();
		return true;
	}, []);

	const getAllSwitchBoardAPI = async () => {
		const payload = {
			method: "get",
			url: `users/get-devices-in-room?location_id=${room_id}`,
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			const listOfDevice = response?.data;
			console.log(listOfDevice, "listOfDevice================>", allDevices);
			setSwitchBoardData(listOfDevice.devices);
		} else {
			if (!(response?.status >= 400 && response?.status <= 499)) {
				// setNetworkError(true);
			}
		}
		// setLoader(false);
	};

	const handleEditItem = (item, index) => {
		if (RoomData?.dev_role == 1 || RoomData?.dev_role == null) {
			setEditIndex(index);
			setEditText(item?.device_name);
			// Delay focus to prevent keyboard closing
			setTimeout(() => {
				editInputRef.current?.focus();
			}, 100);
		} else {
			toastShow("You don't have access for this");
		}
	};

	const switchBoardUpdateAPI = async (item) => {
		const isDuplicate = switchBoardData.some(
			(d) =>
				d?.device_id !== item?.device_id &&
				d?.device_name?.trim()?.toLowerCase() === editText?.trim()?.toLowerCase(),
		);

		if (isDuplicate) {
			toastShow("This device name already exists");
			return;
		}
		const payload = {
			method: "post",
			url: `devices/updateDeviceName`,
			data: {
				device_id: item.device_id,
				name: editText,
			},
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			let index = findIndexConfig(allDevices, item.serial_number);

			let updated = [...allDevices];
			updated[index] = { ...updated[index], name: editText };
			setAllDevices(updated);
			setlistOfDevices(updated);
			await getAllSwitchBoardAPI();
			toastShow("Device name updated successfully");

			setEditIndex(null);
			setEditText("");
		} else {
			if (!(response?.status >= 400 && response?.status <= 499)) {
			}
		}
		// setLoader(false);
	};

	const styles = StyleSheet.create({
		container: { flex: 1 },
		optionText: {
			padding: hpFromPx(5),
			fontSize: rfFromPx(16),
			color: RoomData?.dev_role == 1 || RoomData?.dev_role == null ? "#333" : "#b5b4b493",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		popupMenu: {
			padding: hpFromPx(8),
			borderRadius: 10,
			backgroundColor: "#fff",
			elevation: 5,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.2,
			shadowRadius: 4,
		},
		iconBox: {
			width: wpFromPx(40),
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(60),
		},
		inputBox: {
			backgroundColor: "#F2F2F2",
			borderTopLeftRadius: 10,
			borderBottomLeftRadius: 10,
			//   paddingLeft: wpFromPx(20),
			height: hpFromPx(isTablet ? 70 : 56),
			width: "80%",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#08100C",
		},
		addRoomText: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			color: "#555",
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	const renderItem = ({ item, index }) => {
		const isFirst = index === 0;
		const isLast = index === switchBoardData.length - 1;
		return (
			<View
				style={{
					marginBottom: isLast ? 20 : 1,
					alignItems: "center",
				}}
				{...elementProps(`Switchboard_ItemWrapper_${index}`)}
			>
				<View
					style={{
						alignItems: "center",
						justifyContent: "space-between",
						backgroundColor: app_theme.mode == "dark" ? "#23262A" : "rgba(255, 255, 255, 1)",
						flex: 1,
						paddingLeft: wpFromPx(isTablet ? 30 : 20),
						paddingRight: wpFromPx(isTablet ? 20 : 10),
						flexDirection: "row",
						borderTopLeftRadius: isFirst ? 10 : 0,
						borderTopRightRadius: isFirst ? 10 : 0,
						borderBottomLeftRadius: isLast ? 10 : 0,
						borderBottomRightRadius: isLast ? 10 : 0,
					}}
					{...elementProps(`Switchboard_ItemContainer_${index}`)}
				>
					{editIndex === index ? (
						<>
							<TextInput
								{...elementProps(`Switchboard_EditInput_${index}`)}
								ref={editIndex === index ? editInputRef : null}
								style={[
									styles.inputBox,
									{
										backgroundColor: "transparent",
										color: app_theme.mode == "dark" ? "#F2F2F2" : "#23262A",
										flex: 1,
									},
								]}
								placeholderTextColor="#797979"
								value={editText}
								onChangeText={setEditText}
								maxLength={25}
								autoFocus={false}
								onBlur={(e) => {
									e.preventDefault();
								}}
							/>
							<TouchableOpacity
								style={styles.iconBox}
								onPress={() => setEditIndex(null)}
								{...elementProps(`Switchboard_EditCancel_${index}`)}
							>
								<Icon
									name="x"
									size={wpFromPx(isTablet ? 26 : 22)}
									color="red"
									{...elementProps(`Switchboard_EditCancelIcon_${index}`)}
								/>
							</TouchableOpacity>
							<TouchableOpacity
								style={styles.iconBox}
								onPress={() => switchBoardUpdateAPI(item, index)}
								{...elementProps(`Switchboard_EditConfirm_${index}`)}
							>
								<Icon
									name="check"
									size={wpFromPx(isTablet ? 26 : 22)}
									color="green"
									{...elementProps(`Switchboard_EditConfirmIcon_${index}`)}
								/>
							</TouchableOpacity>
						</>
					) : (
						<View
							style={{
								flex: 1,
								flexDirection: "row",
								alignItems: "center",
								justifyContent: "space-between",
							}}
							{...elementProps(`Switchboard_ViewModeContainer_${index}`)}
						>
							<TextInput
								pointerEvents="none"
								style={[
									styles.inputBox,
									{
										backgroundColor: "transparent",
										color: app_theme.mode == "dark" ? "#F2F2F2" : "rgba(50, 50, 50, 1)",
									},
								]}
								placeholderTextColor="#797979"
								placeholder={`Enter device name`}
								value={item?.device_name}
								maxLength={25}
								editable={false}
								{...elementProps(`Switchboard_DeviceName_${index}`)}
							/>
						</View>
					)}
					{editIndex !== index && (
						<Menu {...elementProps(`Switchboard_Menu_${index}`)}>
							<MenuTrigger {...elementProps(`Switchboard_MenuTrigger_${index}`)}>
								<View
									style={styles.iconBox}
									{...elementProps(`Switchboard_MenuIconContainer_${index}`)}
								>
									<Icon
										name="more-vertical"
										size={wpFromPx(isTablet ? 26 : 22)}
										color="#797979"
										{...elementProps(`Switchboard_MenuIcon_${index}`)}
									/>
								</View>
							</MenuTrigger>
							<MenuOptions
								customStyles={{ optionsContainer: styles.popupMenu }}
								{...elementProps(`Switchboard_MenuOptions_${index}`)}
							>
								<MenuOption
									onSelect={() => handleEditItem(item, index)}
									{...elementProps(`Switchboard_EditOption_${index}`)}
								>
									<Text
										style={styles.optionText}
										{...elementProps(`Switchboard_EditOptionText_${index}`)}
									>
										Edit
									</Text>
								</MenuOption>
								{/* <MenuOption
									onSelect={() => {
										handleRemoveItem(item, index);
									}}
									{...elementProps(`Switchboard_RemoveOption_${index}`)}
								>
									<Text
										style={[styles.optionText, { color: "red" }]}
										{...elementProps(`Switchboard_RemoveOptionText_${index}`)}
									>
										Remove
									</Text>
								</MenuOption> */}
							</MenuOptions>
						</Menu>
					)}
				</View>
			</View>
		);
	};

	return (
		<SafeAreaView
			{...elementProps("Switchboard_ScreenContainer")}
			style={[
				styles.container,
				{
					backgroundColor:
						app_theme.mode === "dark" ? "rgba(8, 16, 12, 1)" : "rgba(242, 242, 242, 1)",
					position: "relative",
					flex: 1,
				},
			]}
		>
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={{ flex: 1 }}
			>
				{loader && <LoaderComponent height={height} component={true} />}
				<HeaderComponent
					navigation={navigation}
					showMenu={true}
					title={"Switchboard"}
					{...elementProps("Switchboard_Header")}
				/>
				<View
					style={{
						width: "90%",
						alignSelf: "center",
						flex: 1,
						marginBottom: hpFromPx(30),
					}}
					{...elementProps("Switchboard_ListContainer")}
				>
					<TouchableOpacity
						onPress={() =>
							RoomData?.dev_role == null
								? navigation.navigate("AddNewDevice")
								: toastShow("You don't have access for this")
						}
						style={{
							marginVertical: hpFromPx(10),
							height: hpFromPx(isTablet ? 70 : 56),
							alignItems: "center",
							justifyContent: "center",
							backgroundColor:
								app_theme.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
							flexDirection: "row",
							borderRadius: 10,
						}}
						{...elementProps("AddSwitchboard_Button")}
					>
						<Text
							{...elementProps("AddSwitchboard_Label")}
							style={[styles.addRoomText, { color: app_theme.text }]}
						>
							{
								<Icon
									{...elementProps("AddSwitchboard_Icon")}
									name="plus"
									size={wpFromPx(24)}
									color={app_theme.text}
								/>
							}
							{"Add Switchboard"}
						</Text>
					</TouchableOpacity>
					<FlatList
						{...elementProps("Switchboard_FlatList")}
						data={switchBoardData}
						keyExtractor={(item, idx) => item?.device_id?.toString() || idx.toString()}
						renderItem={renderItem}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={{ paddingBottom: hpFromPx(20) }}
						keyboardShouldPersistTaps="handled"
						removeClippedSubviews={false}
						windowSize={10}
						maxToRenderPerBatch={10}
						updateCellsBatchingPeriod={50}
					/>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default SwitchBoardEdit;
