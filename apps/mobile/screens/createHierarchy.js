import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	SafeAreaView,
	Text,
	View,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	TouchableWithoutFeedback,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
	ScrollView,
	BackHandler,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR, width } from "../config/theme";
import { useSelector } from "react-redux";
import Icon from "react-native-vector-icons/Feather";
import ButtonComponent from "../components/btn_Component";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { SUB_URL } from "../constants";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";
import { CommonActions, useFocusEffect } from "@react-navigation/native";

const baseSpacing = width / 15;

const CreateHierarchy = ({ navigation, route }) => {
	const auth = route.params?.auth;
	const prevData = route.params?.data || [];

	const [inputs, setInputs] = useState(["", "", "", ""]);
	const [enabledInputs, setEnabledInputs] = useState([true, false, false, false]);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [loader, setLoader] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	useEffect(() => {
		if (prevData.length) {
			const newInputs = ["", "", "", ""];
			const newEnables = [false, false, false, false];

			prevData.forEach((val, idx) => {
				newInputs[idx] = val;
				newEnables[idx] = true;
			});

			setInputs(newInputs);
			setEnabledInputs(newEnables);
		}
	}, [prevData]);
	const inputRefs = useRef([]);

	useEffect(() => {
		const lastEnabledIndex = enabledInputs.lastIndexOf(true);
		if (lastEnabledIndex !== -1 && inputRefs.current[lastEnabledIndex]) {
			setTimeout(() => {
				inputRefs.current[lastEnabledIndex]?.focus();
			}, 100);
		}
	}, [enabledInputs]);

	const toPascalCase = (text) => {
		return text.replace(/[^a-zA-Z0-9 ]/g, "");
	};

	const handleTextChange = (value, index) => {
		const updatedInputs = [...inputs];
		const Result = toPascalCase(value);
		updatedInputs[index] = Result;
		setInputs(updatedInputs);
	};

	const handleAdd = (index) => {
		if (index + 1 < enabledInputs.length) {
			const updatedEnable = [...enabledInputs];
			updatedEnable[index + 1] = true;
			setEnabledInputs(updatedEnable);
		}
	};

	// Hardware back button handler
	useEffect(() => {
		const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
			handleGoBack();
			return true; // Prevent default
		});
		return () => backHandler.remove();
	}, []);

	// Unified back navigation function
	const handleGoBack = () => {
		if (false) {
		} else {
			navigation.navigate("Home");
		}
	};
	const handleRemove = (index) => {
		const updatedInputs = [...inputs];
		const updatedEnable = [...enabledInputs];

		for (let i = index; i < inputs.length - 1; i++) {
			updatedInputs[i] = updatedInputs[i + 1];
			updatedEnable[i] = updatedEnable[i + 1];
		}

		updatedInputs[3] = "";
		updatedEnable[3] = false;

		setInputs(updatedInputs);
		setEnabledInputs(updatedEnable);
	};

	const isFilled = inputs.some((val) => val.trim() !== "");

	const getHierarchyList = async (pascalCaseTrimmed) => {
		var payload = {
			url: SUB_URL.TOP_HIERARCHY,
			method: "get",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			if (response?.data?.topHierarchy == 0) {
				navigation.navigate("hierarchy", { tabs: pascalCaseTrimmed });
			}
		}
	};

	const handleCreate = async () => {
		setLoader(true);

		const trimmed = inputs.map((val) => val.trim()).filter((val) => val !== "");
		const pascalCaseTrimmed = trimmed.map(toPascalCase);

		const hasDuplicates = new Set(pascalCaseTrimmed).size !== pascalCaseTrimmed.length;

		if (hasDuplicates) {
			setLoader(false);
			toastShow("Each hierarchy level must be unique.");
			return;
		}

		const payload = {
			url: SUB_URL.ADD_HIERARCHY_LEVEL,
			data: { hierarchy_level: pascalCaseTrimmed },
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			if (!auth) {
				navigation.navigate("hierarchy", { tabs: pascalCaseTrimmed });
			} else {
				getHierarchyList(pascalCaseTrimmed);
			}
			toastShow(response?.data?.message);
		}

		setLoader(false);
	};

	const styles = StyleSheet.create({
		container: { flex: 1 },
		body: {
			flex: 1,
			width: "90%",
			alignSelf: "center",
		},
		heading: {
			fontSize: rfFromPx(isTablet ? 40 : 26),
			textAlign: "center",
			fontFamily: FONT_FAMILY_BOLD,
			paddingVertical: hpFromPx(28),
		},
		subheading: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// fontWeight: "500",
			color: "#797979",
			textAlign: "left",
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "center",
			// marginBottom: hpFromPx(isTablet ? 131 : 20),
		},
		inputContainer: {
			// height: height - 250,
		},
		inputRow: {
			flexDirection: "row",
			alignItems: "center",
			marginBottom: hpFromPx(isTablet ? 60 : 30),
			overflow: "hidden",
		},
		borderWrapper: {
			borderWidth: 1,
			borderColor: "#ccc",
			borderStyle: "dotted",
			borderRadius: 10,
			padding: 5,
			flex: 1,
		},
		inputBoxWrapper: {
			borderRadius: 10,
			overflow: "hidden",
			justifyContent: "center",
			height: hpFromPx(isTablet ? 70 : 56),
		},
		inputBox: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			paddingHorizontal: wpFromPx(12),
			fontFamily: FONT_FAMILY_REGULAR,
			height: hpFromPx(isTablet ? 70 : 56),
		},
		disabledInput: { opacity: 0.4 },
		iconButton: {
			marginLeft: wpFromPx(10),
			width: wpFromPx(50),
			height: wpFromPx(50),
			borderRadius: wpFromPx(10),
			backgroundColor: PRIMARY_COLOR,
			alignItems: "center",
			justifyContent: "center",
		},
		disabledIcon: {
			opacity: 0.6,
		},
		skipText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			color: "#999",
			textAlign: "center",
			marginTop: hpFromPx(10),
		},

		underLine: {
			height: hpFromPx(2),
			backgroundColor: "#999",
		},
	});

	return (
		<SafeAreaView
			{...elementProps("CreateHierarchy_SafeAreaView")}
			style={[styles.container, { backgroundColor: app_theme.background }]}
		>
			{auth && (
				<BackIcon_Component
					{...elementProps("CreateHierarchy_BackIcon")}
					navigation={navigation}
					title={"Hierarchy creation"}
				/>
			)}

			<TouchableWithoutFeedback
				{...elementProps("CreateHierarchy_TouchableWithoutFeedback")}
				onPress={Keyboard.dismiss}
			>
				<KeyboardAvoidingView
					style={{ flex: 1 }}
					behavior={Platform.OS === "ios" ? "padding" : ""}
				>
					<View {...elementProps("CreateHierarchy_Body")} style={styles.body}>
						{!auth && (
							<Text
								{...elementProps("CreateHierarchy_Heading")}
								style={[styles.heading, { color: app_theme.text }]}
							>
								Hierarchy Creation
							</Text>
						)}
						<Text {...elementProps("CreateHierarchy_SubHeading")} style={[styles.subheading]}>
							Please add fields in a hierarchical order. For example: Minimum of 1 field and maximum
							of 4 fields can be added. Devices will be listed based on the group you selected.
						</Text>

						<ScrollView
							{...elementProps("CreateHierarchy_ScrollView")}
							showsVerticalScrollIndicator={false}
							keyboardShouldPersistTaps="handled"
						>
							<View
								{...elementProps("CreateHierarchy_InputMainView")}
								style={{
									flex: 1,
									// height: height - 201,
									justifyContent: "space-between",
									flexDirection: "column",
									paddingTop: hpFromPx(isTablet ? 131 : 89),
								}}
							>
								<View
									{...elementProps("CreateHierarchy_InputContainer")}
									style={styles.inputContainer}
								>
									{inputs.map((val, index) => (
										<View
											{...elementProps(`HierarchyInputRow_Level_${index + 1}`)}
											key={index}
											style={{ position: "relative" }}
										>
											{index > 0 && (
												<View
													{...elementProps(`HierarchyConnector_Level_${index + 1}`)}
													style={{
														position: "absolute",
														left: baseSpacing * (index - 1) + 8,
														top: hpFromPx(isTablet ? -60 : -30),
														zIndex: -1,
													}}
												>
													{isTablet ? (
														<Svg
															{...elementProps(`HierarchyConnectorSvg_Tablet_Level_${index + 1}`)}
															width={100}
															height={120}
														>
															<Path
																{...elementProps(`HierarchyConnectorPath_Tablet_Level_${index + 1}`)}
																d="M5 0 V100 Q5 110 15 108 H47"
																stroke="#999"
																strokeWidth={1}
																strokeDasharray="1,1"
																fill="none"
															/>
														</Svg>
													) : (
														<Svg
															{...elementProps(`HierarchyConnectorSvg_Mobile_Level_${index + 1}`)}
															width={70}
															height={60}
														>
															<Path
																{...elementProps(`HierarchyConnectorPath_Mobile_Level_${index + 1}`)}
																d="M5 0 V40 Q5 50 15 50 H15"
																stroke="#999"
																strokeWidth={1}
																strokeDasharray="1,1"
																fill="none"
															/>
														</Svg>
													)}
												</View>
											)}

											<View
												{...elementProps(`HierarchyInputRowWrapper_Level_${index + 1}`)}
												style={[styles.inputRow, { marginLeft: baseSpacing * index }]}
											>
												<View
													{...elementProps(`HierarchyInputBorder_Level_${index + 1}`)}
													style={styles.borderWrapper}
												>
													<View
														{...elementProps(`HierarchyInputBoxWrapper_Level_${index + 1}`)}
														style={[
															styles.inputBoxWrapper,
															!enabledInputs[index] && styles.disabledInput,
															{
																backgroundColor: app_theme.mode === "dark" ? "#23262A" : "#FFFFFF",
															},
														]}
													>
														<TextInput
															{...elementProps(`HierarchyInput_Level_${index + 1}`)}
															style={[
																styles.inputBox,

																{
																	color: app_theme.mode === "dark" ? "#F2F2F2" : "#23262A",
																},
															]}
															ref={(ref) => (inputRefs.current[index] = ref)}
															value={val}
															onChangeText={(text) => handleTextChange(text, index)}
															editable={enabledInputs[index]}
															placeholder={
																index === 0
																	? "Type the name for Level 1"
																	: index === 1
																	? "Type the name for Level 2"
																	: index === 2
																	? "Type the name for Level 3"
																	: "Type the name for Level 4"
															}
															placeholderTextColor="#797979"
															maxLength={10}
														/>
													</View>
												</View>

												<TouchableWithoutFeedback
													{...elementProps(`HierarchyButtonWrapper_Level_${index + 1}`)}
													onPress={() => {}}
												>
													<TouchableOpacity
														{...elementProps(`HierarchyButton_Level_${index + 1}`)}
														style={[
															styles.iconButton,
															!enabledInputs[index] || val.trim() === "" ? styles.disabledIcon : null,
														]}
														onPress={() => {
															if (!enabledInputs[index]) return;

															if (val.trim() !== "") {
																if (index < 3) {
																	if (!enabledInputs[index + 1]) {
																		handleAdd(index);
																	} else {
																		handleRemove(index);
																	}
																} else {
																	handleRemove(index);
																}
															}
														}}
														disabled={!enabledInputs[index] || val.trim() === ""}
													>
														{index === 3 || (val.trim() !== "" && enabledInputs[index + 1]) ? (
															<Icon
																{...elementProps(`HierarchyButtonIcon_Remove_Level_${index + 1}`)}
																name="x"
																size={isTablet ? 30 : 20}
																color="#FFFFFF"
															/>
														) : (
															<Icon
																{...elementProps(`HierarchyButtonIcon_Add_Level_${index + 1}`)}
																name="plus"
																size={isTablet ? 30 : 20}
																color="#FFFFFF"
															/>
														)}
													</TouchableOpacity>
												</TouchableWithoutFeedback>
											</View>
										</View>
									))}
								</View>
							</View>
						</ScrollView>
						<View
							{...elementProps("CreateHierarchy_BottomContainer")}
							style={{
								alignItems: "center",
							}}
						>
							<ButtonComponent
								{...elementProps("CreateHierarchyButton")}
								disabled={!isFilled}
								buttonName={"Create Hierarchy"}
								onPress={handleCreate}
								loader={loader}
							/>
							{!auth && (
								<TouchableOpacity
									{...elementProps("SkipButton")}
									onPress={() => navigation.navigate("Home")}
								>
									<Text
										{...elementProps("SkipButton_Text")}
										style={[styles.skipText, { color: app_theme.text }]}
									>
										Skip
									</Text>
									<View
										{...elementProps("SkipButton_Underline")}
										style={[styles.underLine, { backgroundColor: app_theme.text }]}
									/>
								</TouchableOpacity>
							)}
						</View>
					</View>
				</KeyboardAvoidingView>
			</TouchableWithoutFeedback>
		</SafeAreaView>
	);
};

export default CreateHierarchy;
