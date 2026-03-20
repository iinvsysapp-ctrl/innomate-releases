import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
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
import { CirclePlusIcon, toPascalCase, useHierarchy } from "@packages/shared";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";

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
		removeLevel,
	} = useHierarchy();

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [loader, setLoader] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();
	const isAddingRef = useRef(false);
	const activeCount = hierarchy.length;
	const canAddMore = activeCount < MAX_LEVELS;
	const atMax = hierarchy.length >= MAX_LEVELS;
	const lastIndex = hierarchy.length - 1;
	const buttonLeftIndent = lastIndex * CONNECTOR_WIDTH;
	const buttonWidth = width - buttonLeftIndent - HORIZONTAL_MARGIN * 2;

	// ── Auto-focus last enabled input (mirrors web autoFocus={idx === hierarchy.length - 1}) ──
	useEffect(() => {
		if (!isAddingRef.current) return; // ← skip if not adding
		isAddingRef.current = false;

		const lastIdx = hierarchy.length - 1;
		if (lastIdx >= 0 && inputRefs.current[lastIdx]) {
			setTimeout(() => {
				inputRefs.current[lastIdx]?.focus();
			}, 200);
		}
	}, [hierarchy.length]);

	useEffect(() => {
		getHierarchyLevels().then((res) => {
			if (res?.data?.length > 0) {
				// Mark each loaded level as saved
				const stamped = res.data.map((item) => ({ ...item, _isSaved: true }));
				setHierarchy(stamped);
			}
		});
	}, []);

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

		isAddingRef.current = true; // ← mark as adding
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

	// ✅ exact mobile parity — dialog + loader + API + error popup
	const handleRemoveWithAnimation = useCallback(
		async (id) => {
			const h = hierarchyRef.current;
			const index = h.findIndex((item) => item.id === id);
			if (index === -1) return;

			const rowIsSaved = h[index]?._isSaved === true;

			// ── Local only — not saved in DB ──
			if (!rowIsSaved) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					if (idx === -1) return prev;
					return prev.slice(0, idx);
				});
				return;
			}

			// ── Saved in DB — confirm then call API ──
			const levelValue = h[index].value;
			const capturedIndex = index;

			DialogService.show({
				model: 3,
				title: `Delete "${levelValue}"?`,
				desc: "This action will permanently delete this hierarchy.",
				but1Text: "Cancel",
				but2Text: "Delete",
				but2Variant: "danger",
				icon: () => <DeleteIcon color="#DC2626" height={24} width={20} />,
				but2Func: async () => {
					// ── Show loader immediately after confirm ──
					setIsLoading(true);
					try {
						const res = await removeLevel(levelValue);

						if (res?.success) {
							setHierarchy((prev) => prev.slice(0, capturedIndex));
							toastSuccess("Level removed successfully");
						} else {
							// ── API returned failure — show error popup ──
							DialogService.show({
								model: 3,
								title: `${levelValue} Can't Be Deleted`,
								desc: "This hierarchy contains devices. Remove them first.",
								but1Text: "Cancel",
								but2Text: "Go to Devices",
								but2Func: () => navigate(ROUTE_PATHS.DEVICES),
							});
						}
					} catch (err) {
						// ── Network/unexpected error — show error popup ──
						DialogService.show({
							model: 3,
							title: "Delete Failed",
							desc: "Something went wrong. Please try again.",
							but1Text: "Cancel",
							but2Text: "Retry",
							but2Func: () => handleRemoveWithAnimation(id), // ← retry
						});
					} finally {
						setIsLoading(false); // ← hides loader always
					}
				},
			});
		},
		[removeLevel, navigation],
	);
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
			{/* ── Fullscreen loader — shows during API call ── */}
			{isLoading && (
				<div
					style={{
						position: "fixed",
						inset: 0,
						zIndex: 9999,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						backgroundColor: "rgba(150,150,150,0.15)",
					}}
				>
					<div
						style={{
							width: 64,
							height: 64,
							borderRadius: 16,
							backgroundColor: "#fff",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							boxShadow: "0 4px 24px rgba(0,0,0,0.12)",
						}}
					>
						{/* Use your existing spinner or ActivityIndicator equivalent */}
						<div
							style={{
								width: 28,
								height: 28,
								borderRadius: "50%",
								border: `3px solid ${theme.colors.primaryBrand}`,
								borderTopColor: "transparent",
								animation: "spin 0.7s linear infinite",
							}}
						/>
					</div>
				</div>
			)}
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
								Organize your home by creating spaces like Premise, Floor, Unit or Room. You can add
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

								{auth && (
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
