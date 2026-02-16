import {
	Modal,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx } from "../../config/responsiveConvert";
import BackIcon from "../../assets/Svg/BackIcon";
import { useNavigation } from "@react-navigation/native";
import CheckBox from "@react-native-community/checkbox";
import SearchIcon from "../../assets/Svg/SearchIcon";
import { useState } from "react";
import { SECONDARY_COLOR } from "../../config/theme";
import { Picker } from "@react-native-picker/picker";
import DeviceListEmpty from "../../assets/Svg/DeviceListEmptySVG";
import AddIcon from "../../assets/Svg/AddIcon";
// import AddSwitchComp from "../../components/addSwitchComp/add_switch_comp";

const Unlinked_Device = () => {
	const navigation = useNavigation();
	const deviceList = ["Smart TV", "Smart Light", "Smart Fan"];
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const [selectedDevice, setSelectedDevice] = useState([]);
	const [showModal, setShowModal] = useState(false);
	const [searchData, setSearchData] = useState("");
	const [listOfDevice, setListOfDevice] = useState(true);

	const handleSelectDevice = (device) => {
		setSelectedDevice((prev) => {
			if (prev.includes(device)) {
				return prev.filter((d) => d !== device);
			} else {
				return [...prev, device];
			}
		});
	};

	const handleSelectAll = () => {
		if (selectedDevice.length === deviceList.length) {
			// Unselect all
			setSelectedDevice([]);
		} else {
			// Select all
			setSelectedDevice([...deviceList]);
		}
	};

	const searchDevice = (text) => {
		setSearchData(text);
		console.log(text, "text");
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: "rgb(122, 2, 2)",
		},
		emptyView: {
			gap: 15,
			width: "85%",
			alignItems: "center",
			justifyContent: "center",
			alignSelf: "center",
			height: hpFromPx(isTablet ? 800 : 700),
			// backgroundColor: "red",
		},
		emptyContent: {
			textAlign: "center",
			width: "100%",
			fontSize: 20,
			color: "rgba(50, 50, 50, 1)",
		},
		headerView: {
			height: hpFromPx(isTablet ? 100 : 100),
			alignSelf: "center",
			justifyContent: "space-around",
			// backgroundColor: "red",
			alignItems: "center",
			flexDirection: "row",
		},
		IconView: {
			height: "40%",
			width: "12%",
			justifyContent: "center",
			alignItems: "center",
			// backgroundColor: "red",
		},
		TitleView: {
			height: "40%",
			width: "70%",
			justifyContent: "center",
			alignItems: "center",
			// backgroundColor: "yellow",
		},
		searchOverallView: {
			alignItems: "center",
			justifyContent: "center",
			flexDirection: "row",
			marginTop: 5,
			height: hpFromPx(isTablet ? 50 : 50),
			width: "90%",
			alignSelf: "center",
			backgroundColor: "rgba(255, 255, 255, 1)",
			borderRadius: 10,
			marginBottom: 5,
			elevation: 3,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.15,
			shadowRadius: 4,
		},
		input: {
			fontSize: 15,
			color: "rgba(113, 113, 130, 1)",
			width: "80%",
			marginLeft: 10,
			// backgroundColor: "#FFF",
			// backgroundColor: "red",
			// paddingHorizontal: 16,
			// paddingVertical: 14,
			// fontSize: 14,
		},
		dataView: {
			height: hpFromPx(isTablet ? 680 : 680),
			// backgroundColor: "gray",
			gap: 10,
		},
		cardView: {
			elevation: 3,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.15,
			shadowRadius: 4,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: "15%",
			width: "90%",
			borderRadius: 10,
			alignSelf: "center",
			backgroundColor: "rgba(255, 255, 255, 1)",
		},
		deviceNameView: {
			marginLeft: 10,
			color: "rgba(50, 50, 50, 1)",
			fontSize: 16,
			width: "70%",
		},
		buttonView: {
			borderRadius: 10,
			marginBottom: 5,
			alignSelf: "center",
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(isTablet ? 70 : 70),
			width: "90%",
			backgroundColor: "rgba(203, 175, 135, 1)",
		},
		ModalTitleView: {
			marginTop: 10,
			height: "6%",
			alignSelf: "center",
			width: "90%",
		},
		ModalSubTitleView: {
			color: "rgba(113, 113, 130, 1)",
			height: "5%",
			alignSelf: "center",
			width: "90%",
			// backgroundColor: "red",
		},
		ModalDropDownView: {
			alignSelf: "center",
			width: "90%",
			justifyContent: "space-between",
			height: "15%",
			// backgroundColor: "yellow",
		},
		ModalHierarchyTitle: {
			height: "25%",
			color: "rgba(113, 113, 130, 1)",
		},
		DropDownSelectValue: {
			color: "rgba(113, 113, 130, 1)",
			backgroundColor: "rgba(245, 245, 245, 1)",
		},
		footer: {
			borderTopWidth: 1.5,
			borderColor: "rgba(245, 245, 245, 1)",
			marginBottom: 10,
			alignItems: "flex-end",
			justifyContent: "space-around",
			alignSelf: "center",
			width: "100%",
			flexDirection: "row",
			height: hpFromPx(isTablet ? 50 : 60),
			// backgroundColor: "red",
		},
		outlineBtn: {
			backgroundColor: "rgba(245, 245, 245, 1)",
			borderRadius: 10,
			height: "80%",
			width: "40%",
			justifyContent: "center",
			alignItems: "center",
		},
		outlineText: {
			color: "rgba(26, 26, 26, 1)",
			fontWeight: "600",
		},
		primaryBtn: {
			height: "80%",
			borderRadius: 10,
			backgroundColor: "#C9A36A",
			width: "40%",
			justifyContent: "center",
			alignItems: "center",
		},
		primaryText: {
			color: "#FFF",
			fontWeight: "600",
		},
	});

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor: app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "#F2F2F2",
				},
			]}
		>
			<ScrollView
				// {...elementProps("AddSwitch_ScrollView")}
				style={{
					flex: 1,
					backgroundColor: app_theme.mode === "dark" ? SECONDARY_COLOR : "#rgba(242, 242, 242, 1)",
				}}
				keyboardShouldPersistTaps="handled"
			>
				<View style={styles.headerView}>
					<TouchableOpacity onPress={() => navigation.pop()} style={styles.IconView}>
						<BackIcon />
					</TouchableOpacity>
					<View style={styles.TitleView}>
						<Text
							style={{
								color: "rgba(50, 50, 50, 1)",
								width: "100%",
								textAlign: "center",
								fontSize: 23,
							}}
						>
							Paired Device
						</Text>
					</View>
					<View style={styles.IconView}></View>
				</View>
				{listOfDevice ? (
					<>
						<View style={styles.searchOverallView}>
							<SearchIcon />
							<TextInput
								style={styles.input}
								// value={values.deviceName}
								onChangeText={searchDevice}
								placeholder="Search devices..."
							/>
						</View>
						<View style={styles.dataView}>
							<Text
								onPress={handleSelectAll}
								style={{ color: "rgba(212, 165, 116, 1)", marginLeft: 20, marginTop: 7 }}
							>
								{selectedDevice.length === deviceList.length ? "Unselect All" : "Select All"}
							</Text>
							{deviceList.map((item, index) => {
								const isChecked = selectedDevice.includes(item);
								return (
									<TouchableOpacity
										onPress={() => handleSelectDevice(item)}
										key={index}
										style={styles.cardView}
									>
										<Text style={styles.deviceNameView}>{item}</Text>
										<View style={{ marginRight: 10 }}>
											<CheckBox
												value={isChecked}
												tintColors={{
													true: "rgba(203, 175, 135, 1)",
													false: "rgba(203, 206, 212, 1)",
												}}
												onValueChange={() => handleSelectDevice(item)}
											/>
										</View>
									</TouchableOpacity>
								);
							})}
						</View>
						<TouchableOpacity onPress={() => setShowModal(true)} style={styles.buttonView}>
							<Text
								style={{
									width: "100%",
									textAlign: "center",
									fontSize: 15,
									color: "rgba(255, 255, 255, 1)",
								}}
							>
								Assign
							</Text>
						</TouchableOpacity>
					</>
				) : (
					<View style={styles.emptyView}>
						<DeviceListEmpty />
						<Text style={styles.emptyContent}>No Devices Paired</Text>
						<Text style={[styles.emptyContent, { color: "rgba(121, 121, 121, 1)", fontSize: 15 }]}>
							Start pairing your smart devices to control them from here
						</Text>
						<TouchableOpacity
							style={[
								styles.buttonView,
								{
									width: "100%",
									flexDirection: "row",
								},
							]}
						>
							<AddIcon color={"white"} />
							<Text
								style={{
									width: "40%",
									textAlign: "center",
									fontSize: 16,
									color: "rgba(255, 255, 255, 1)",
								}}
							>
								Create Device
							</Text>
						</TouchableOpacity>
					</View>
				)}
				<Modal
					animationType="fade"
					transparent={true}
					visible={showModal}
					onRequestClose={() => setShowModal(false)}
				>
					<View
						style={{
							flex: 1,
							justifyContent: "center",
							alignItems: "center",
							backgroundColor: "rgba(0, 0, 0, 0.5)",
						}}
					>
						<View
							style={{
								backgroundColor: "white",
								borderRadius: 20,
								// padding: 20,
								width: "85%",
								maxHeight: "68%",
								justifyContent: "space-around",
								gap: 10,
							}}
						>
							<View style={styles.ModalTitleView}>
								<Text style={{ color: "rgba(26, 26, 26, 1)", fontSize: 20 }}>Assign Device</Text>
							</View>
							<View style={styles.ModalSubTitleView}>
								<Text>Select a target hierarchy </Text>
							</View>
							<View style={styles.ModalDropDownView}>
								<Text style={styles.ModalHierarchyTitle}>Apartment</Text>
								<Picker
									style={styles.DropDownSelectValue}
									mode="dropdown"
									// selectedValue={"sssssssssss"}
									// onValueChange={(value) => setFieldValue("roomSize", value)}
								>
									<Picker.Item style={{ fontSize: 13 }} label="Select Apartment" value="" />
								</Picker>
							</View>
							<View style={styles.ModalDropDownView}>
								<Text style={styles.ModalHierarchyTitle}>Floor</Text>
								<Picker
									style={styles.DropDownSelectValue}
									mode="dropdown"
									// selectedValue={"sssssssssss"}
									// onValueChange={(value) => setFieldValue("roomSize", value)}
								>
									<Picker.Item style={{ fontSize: 13 }} label="Select Floor" value="" />
								</Picker>
							</View>
							<View style={styles.ModalDropDownView}>
								<Text style={styles.ModalHierarchyTitle}>Home</Text>
								<Picker
									style={styles.DropDownSelectValue}
									mode="dropdown"
									// selectedValue={"sssssssssss"}
									// onValueChange={(value) => setFieldValue("roomSize", value)}
								>
									<Picker.Item style={{ fontSize: 13 }} label="Select Home" value="" />
								</Picker>
							</View>
							<View style={styles.ModalDropDownView}>
								<Text style={styles.ModalHierarchyTitle}>Room</Text>
								<Picker
									style={styles.DropDownSelectValue}
									mode="dropdown"
									// selectedValue={"sssssssssss"}
									// onValueChange={(value) => setFieldValue("roomSize", value)}
								>
									<Picker.Item style={{ fontSize: 13 }} label="Select Room" value="" />
								</Picker>
							</View>
							<View style={styles.footer}>
								<TouchableOpacity onPress={() => setShowModal(false)} style={styles.outlineBtn}>
									<Text style={styles.outlineText}>Cancel</Text>
								</TouchableOpacity>

								<TouchableOpacity style={styles.primaryBtn}>
									<Text style={styles.primaryText}>{"Confirm"}</Text>
								</TouchableOpacity>
							</View>
						</View>
					</View>
				</Modal>
			</ScrollView>
			{/* <AddSwitchComp /> */}
		</SafeAreaView>
	);
};

export default Unlinked_Device;
