import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	SafeAreaView,
	Text,
	View,
	TouchableOpacity,
	StyleSheet,
	TouchableWithoutFeedback,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
	ScrollView,
} from "react-native";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, width } from "../config/theme";
import { useSelector } from "react-redux";
import ButtonComponent from "../components/btn_Component";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";
import HierarchyInputRow from "../components/HierarchyInputRow";
import TransparentButton from "../utils/TransparentBtn";
import LinearGradient from "react-native-linear-gradient";
import { CirclePlusIcon, useHierarchy } from "@packages/shared";

export const CONNECTOR_WIDTH = 40;
export const HORIZONTAL_MARGIN = 16;

const MAX_LEVELS = 4;

const HierarchySetup = ({ navigation, route }) => {
	const auth = route.params?.auth;
	const buttonRef = useRef();
	const inputRefs = useRef([]);
	const [removingIndex, setRemovingIndex] = useState(null);

	const {
		hierarchy: rawHierarchy,
		setHierarchy,
		createHierarchy,
		getHierarchyLevels,
	} = useHierarchy();

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [loader, setLoader] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();

	const activeCount = hierarchy.length;
	const canAddMore = activeCount < MAX_LEVELS;
	const atMax = hierarchy.length >= MAX_LEVELS;
	const lastIndex = hierarchy.length - 1;
	const buttonLeftIndent = lastIndex * CONNECTOR_WIDTH;
	const buttonWidth = width - buttonLeftIndent - HORIZONTAL_MARGIN * 2;

	// ── Auto-focus last enabled input (mirrors web autoFocus={idx === hierarchy.length - 1}) ──
	useEffect(() => {
		const lastIdx = hierarchy.length - 1;
		if (lastIdx >= 0 && inputRefs.current[lastIdx]) {
			setTimeout(() => {
				inputRefs.current[lastIdx]?.focus();
			}, 200);
		}
	}, [hierarchy.length]);

	useEffect(() => {
		getHierarchyLevels().then((levelsRes) => {
			console.error("sssssssssssss", levelsRes, hierarchy);
		});
	}, []);

	// ── Strip non-alphanumeric  ──────────────────────
	const toPascalCase = (text) => text.replace(/[^a-zA-Z0-9 ]/g, "");

	const handleTextChange = (value, index) => {
		const updatedInputs = [...hierarchy];
		updatedInputs[index].value = toPascalCase(value);
		setHierarchy(updatedInputs);
	};

	const handleAdd = (index) => {
		const isLast = index === hierarchy.length - 1;
		const isMaxReached = index + 1 >= MAX_LEVELS;

		if (isMaxReached || !isLast) return;

		const hasEmpty = hierarchy.slice(0, index + 1).some((item) => !item?.value.trim());
		if (hasEmpty) {
			buttonRef.current?.shake();
			toastShow("Hierarchy name cannot be empty");
			return;
		}

		const newRow = { id: `${Date.now()}-${Math.random()}`, value: "" };
		const updatedInputs = [...hierarchy];
		updatedInputs.splice(index + 1, 0, newRow);
		setHierarchy(updatedInputs);
	};

	const handleRemove = (id) => {
		setHierarchy((prev) => {
			const index = prev.findIndex((item) => item.id === id);
			if (index === -1) return prev;
			return prev.slice(0, index);
		});
	};

	const handleRemoveWithAnimation = (index, id) => {
		const nextIndex = index > 0 ? index - 1 : index + 1;
		if (inputRefs.current[nextIndex]) {
			inputRefs.current[nextIndex].focus();
		}
		setRemovingIndex(index);
		setTimeout(() => {
			handleRemove(id);
			setRemovingIndex(null);
		}, 300);
	};

	const isFilled = hierarchy.some((item) => item.value?.trim() !== "");

	const ds = useMemo(() => {
		const totalHeight = isTablet ? 100 : 55;
		const radius = 13;
		const startX = 5;
		const verticalStop = totalHeight - radius;
		const endX = startX + radius + 10;

		return {
			headingSize: rfFromPx(isTablet ? 40 : 26),
			subheadingSize: rfFromPx(isTablet ? 18 : 14),
			skipSize: rfFromPx(isTablet ? 16 : 14),
			paddingTop: hpFromPx(isTablet ? 131 : 40),
			underlineH: hpFromPx(2),
			svgW: isTablet ? 140 : 65,
			svgH: totalHeight + 5,
			svgPath: `
      M${startX} 0
      V${verticalStop}
      A${radius} ${radius} 0 0 0 ${startX + radius} ${totalHeight}
      H${endX}
    `,
		};
	}, [isTablet, rfFromPx, hpFromPx]);

	return (
		<SafeAreaView {...elementProps("CreateHierarchy_SafeAreaView")} style={[styles.container]}>
			<LinearGradient
				colors={["#F6F1EC", "#EDE6DF"]}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={styles.container}
			>
				{auth && (
					<BackIcon_Component
						{...elementProps("CreateHierarchy_BackIcon")}
						navigation={navigation}
						title={"Hierarchy Setup"}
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
									style={[styles.heading, { fontSize: ds.headingSize, color: app_theme.text }]}
								>
									Hierarchy Setup
								</Text>
							)}

							<Text
								{...elementProps("CreateHierarchy_SubHeading")}
								style={[styles.subheading, { fontSize: ds.subheadingSize }]}
							>
								Organize your home by creating spaces like Apartment, Floor, Home or Room. You can add
								between 1 and 4 levels and change them anytime.
							</Text>

							<ScrollView
								{...elementProps("CreateHierarchy_ScrollView")}
								showsVerticalScrollIndicator={false}
								keyboardShouldPersistTaps="handled"
								contentContainerStyle={{ paddingBottom: 24 }}
							>
								<View
									{...elementProps("CreateHierarchy_InputMainView")}
									style={[styles.inputMainView, { paddingTop: ds.paddingTop }]}
								>
									<View
										{...elementProps("CreateHierarchy_InputContainer")}
										style={styles.inputContainer}
									>
										{hierarchy.map((val, index) => (
											<HierarchyInputRow
												key={val.id}
												index={index}
												val={val}
												enabled={true}
												ds={ds}
												CONNECTOR_WIDTH={CONNECTOR_WIDTH}
												inputRefs={inputRefs}
												handleTextChange={handleTextChange}
												app_theme={app_theme}
												styles={styles}
												handleRemove={handleRemoveWithAnimation}
												removingIndex={removingIndex}
												isLast={index === lastIndex}
											/>
										))}
									</View>

									{/* Add Hierarchy Button */}
									{canAddMore ? (
										<View style={styles.addButtonContainer}>
											<TransparentButton
												onPress={() => handleAdd(lastIndex)}
												ref={buttonRef}
												Icon={CirclePlusIcon}
												buttonWidth={buttonWidth}
												leftIndent={buttonLeftIndent}
											/>
										</View>
									) : (
										<View
											style={{
												width: "100%",
												alignItems: "center",
												justifyContent: "center",
												marginTop: 20,
											}}
										>
											<Text style={styles.maxLabel}>Maximum 4 levels reached</Text>
										</View>
									)}
								</View>
							</ScrollView>

							{/* Footer */}
							<View {...elementProps("CreateHierarchy_BottomContainer")} style={styles.footer}>
								<ButtonComponent
									{...elementProps("CreateHierarchyButton")}
									disabled={!isFilled}
									buttonName={"Create Hierarchy"}
									onPress={() =>
										createHierarchy(hierarchy, () => {
											toastShow("Hierarchy created successfully!");
											navigation.navigate("hierarchy");
										})
									}
									loader={loader}
								/>

								{!auth && (
									<TouchableOpacity
										{...elementProps("SkipButton")}
										onPress={() => navigation.navigate("Home")}
										style={styles.skipWrapper}
									>
										<Text
											{...elementProps("SkipButton_Text")}
											style={[styles.skipText, { fontSize: ds.skipSize, color: app_theme.text }]}
										>
											Skip
										</Text>
										<View
											{...elementProps("SkipButton_Underline")}
											style={[
												styles.underLine,
												{ height: ds.underlineH, backgroundColor: app_theme.text },
											]}
										/>
									</TouchableOpacity>
								)}
							</View>
						</View>
					</KeyboardAvoidingView>
				</TouchableWithoutFeedback>
			</LinearGradient>
		</SafeAreaView>
	);
};

export default HierarchySetup;

const styles = StyleSheet.create({
	container: { flex: 1 },
	body: {
		flex: 1,
		width: "100%",
		alignSelf: "center",
	},
	heading: {
		textAlign: "center",
		fontFamily: FONT_FAMILY_BOLD,
		paddingVertical: 20,
	},
	subheading: {
		color: "#797979",
		fontFamily: FONT_FAMILY_REGULAR,
		textAlign: "center",
		paddingHorizontal: 24,
		lineHeight: 20,
	},
	inputMainView: {
		flex: 1,
		flexDirection: "column",
	},
	inputContainer: {
		width: "100%",
	},
	inputRowWrapper: {
		width: "100%",
	},
	rowInner: {
		flexDirection: "row",
		alignItems: "center",
		width: "100%",
		position: "relative",
		zIndex: 0,
	},
	inputFlex: {
		flex: 1,
	},
	connectorAbs: {
		position: "absolute",
		zIndex: -1,
	},
	addButtonContainer: {
		height: 80,
		position: "relative",
		alignItems: "center",
		paddingTop: 16,
	},
	maxLabel: {
		fontSize: 12,
		color: "#AAA",
		fontFamily: FONT_FAMILY_REGULAR,
		fontStyle: "italic",
	},
	footer: {
		alignItems: "center",
		paddingBottom: 16,
	},
	skipWrapper: {
		alignItems: "center",
		marginTop: 8,
		paddingVertical: 6,
		paddingHorizontal: 12,
	},
	skipText: {
		fontFamily: FONT_FAMILY_BOLD,
		textAlign: "center",
	},
	underLine: {
		width: "100%",
		marginTop: 2,
	},
});
