import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	ActivityIndicator,
	Keyboard,
	KeyboardAvoidingView,
	Modal,
	Platform,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import {
	CirclePlusIcon,
	toPascalCase,
	useHierarchy,
	useMinLoader,
	useTheme,
	VALID_NAME_REGEX,
} from "@packages/shared";
import { DeleteIcon, InfoIcon } from "@packages/shared/src/commonAssets";
import { toastSuccess } from "@packages/shared";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, width } from "../config/theme";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import { elementProps } from "../helper/elementid";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import HierarchyInputRow from "../components/HierarchyInputRow";
import TransparentButton from "../utils/TransparentBtn";
import ButtonComponent from "../components/btn_Component";
import HeaderComponent from "../components/header_component";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

export const CONNECTOR_WIDTH = 40;
export const HORIZONTAL_MARGIN = 16;
const MAX_LEVELS = 4;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const HierarchySetup = ({ navigation, route }) => {
	const auth = route.params?.auth;

	const buttonRef = useRef();
	const inputRefs = useRef([]);
	const isAddingRef = useRef(false);
	const hierarchyRef = useRef([]);
	const { loading: isLoading, startLoading, stopLoading } = useMinLoader(500);
	const [removingIndex, setRemovingIndex] = useState(null);
	const [canSave, setCanSave] = useState(false);
	const savedHierarchyRef = useRef(null);
	const [errorIndex, setErrorIndex] = useState(null);
	const errorTimerRef = useRef(null);
	const {
		hierarchy: rawHierarchy,
		setHierarchy,
		createHierarchy,
		getHierarchyLevels,
		removeLevel,
	} = useHierarchy();

	const { theme: app_theme } = useTheme();

	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { rfFromPx, hpFromPx } = useResponsive();

	// ── Normalise hierarchy — always at least one empty row ──────────────────
	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	useEffect(() => {
		hierarchyRef.current = hierarchy;

		const hasEmpty = hierarchy.some((item) => !item.value?.trim());
		setCanSave(!hasEmpty);
	}, [hierarchy]);

	// ── Derived values ────────────────────────────────────────────────────────
	const canAddMore = hierarchy.length < MAX_LEVELS;
	const lastIndex = hierarchy.length - 1;
	const buttonLeftIndent = lastIndex * CONNECTOR_WIDTH;
	const buttonWidth = width - buttonLeftIndent - HORIZONTAL_MARGIN * 2;
	const isFilled = hierarchy.some((item) => item.value?.trim() !== "");
	const isModified = useMemo(() => {
		const saved = savedHierarchyRef.current;

		if (!saved) return false;

		if (hierarchy.length !== saved.length) return true;

		return hierarchy.some((item, idx) => item.value !== saved[idx]?.value);
	}, [hierarchy]);
	// ── Load saved levels on mount ────────────────────────────────────────────
	useEffect(() => {
		getHierarchyLevels().then((res) => {
			const data = res?.data ?? [];

			savedHierarchyRef.current = data.map((item) => ({ ...item }));

			if (data.length > 0) {
				const stamped = data.map((item) => ({ ...item, _isSaved: true }));
				setHierarchy(stamped);
			}
		});
	}, []);
	const showFieldError = (index) => {
		setErrorIndex(index);
		clearTimeout(errorTimerRef.current);
		errorTimerRef.current = setTimeout(() => setErrorIndex(null), 2500);
	};
	// ── Auto-focus last input after a new row is added ────────────────────────
	useEffect(() => {
		if (!isAddingRef.current) return;
		isAddingRef.current = false;

		const lastIdx = hierarchy.length - 1;
		if (lastIdx >= 0 && inputRefs.current[lastIdx]) {
			setTimeout(() => inputRefs.current[lastIdx]?.focus(), 200);
		}
	}, [hierarchy.length]);
	useEffect(() => {
		return () => clearTimeout(errorTimerRef.current);
	}, []);
	// ─────────────────────────────────────────────────────────────────────────
	// Handlers
	// ─────────────────────────────────────────────────────────────────────────
	const handleTextChange = (value, index) => {
		const isValid = VALID_NAME_REGEX.test(value);

		if (!isValid) {
			// Show inline error on the specific field — no toast
			showFieldError(index);
			return; // reject the keystroke entirely — value stays unchanged
		}

		// Clear error for this field as soon as they type valid input
		if (errorIndex === index) setErrorIndex(null);

		const updated = [...hierarchy];
		updated[index].value = value;
		setHierarchy(updated);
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

		isAddingRef.current = true;
		const newRow = { id: `${Date.now()}-${Math.random()}`, value: "", _isSaved: false };
		const updated = [...hierarchy];
		updated.splice(index + 1, 0, newRow);
		setHierarchy(updated);
	};

	const handleRemoveWithAnimation = useCallback(
		async (id) => {
			const h = hierarchyRef.current;
			const index = h.findIndex((item) => item.id === id);
			if (index === -1) return;

			const row = h[index];
			const levelValue = row?.value?.trim();
			const rowIsSaved = row?._isSaved === true;

			// ── Case 1: Not saved in DB — remove locally, no dialog needed ───────
			if (!rowIsSaved) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					if (idx === -1) return prev;
					return prev.slice(0, idx);
				});
				return;
			}

			// ── Case 2: Saved in DB but user cleared the text ─────────────────────
			// The original value is gone so there's nothing to delete via API.
			// Remove locally — the next "Save Changes" will reconcile with the server.
			if (!levelValue) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					if (idx === -1) return prev;
					return prev.slice(0, idx);
				});
				return;
			}

			// ── Case 3: Saved in DB with a value — confirm then call API ─────────
			const capturedIndex = index;

			DialogService.show({
				model: 3,
				title: `Delete "${levelValue}"?`,
				desc: "This action will permanently delete this hierarchy.",
				but1Text: "Cancel",
				but2Text: "Delete",
				but2Variant: "danger",
				icon: () => <DeleteIcon color={app_theme.colors.redLight} height={24} width={20} />,
				but2Func: async () => {
					startLoading();
					try {
						const res = await removeLevel(levelValue);

						if (res?.success) {
							await stopLoading();
							setHierarchy((prev) => prev.slice(0, capturedIndex));
							toastShow("Level removed successfully");
						} else {
							await stopLoading();
							DialogService.show({
								model: 3,
								title: `${levelValue} Can't Be Deleted`,
								desc: "This hierarchy contains devices. Remove them first.",
								but1Text: "Cancel",
								but2Text: "Go to Devices",
								but2Func: () => navigation.navigate("Devices"),
							});
						}
					} catch {
						await stopLoading();
						DialogService.show({
							model: 3,
							title: "Delete Failed",
							desc: "Something went wrong. Please try again.",
							but1Text: "Cancel",
							but2Text: "Retry",
							but2Func: () => handleRemoveWithAnimation(id),
						});
					} finally {
						await stopLoading();
					}
				},
			});
		},
		[removeLevel, navigation],
	);

	// ─────────────────────────────────────────────────────────────────────────
	// Derived layout values
	// ─────────────────────────────────────────────────────────────────────────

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

	// ─────────────────────────────────────────────────────────────────────────
	// Render
	// ─────────────────────────────────────────────────────────────────────────

	return (
		<SafeAreaView
			{...elementProps("CreateHierarchy_SafeAreaView")}
			style={[styles.container, { backgroundColor: app_theme.colors.background }]}
		>
			{/* ── Fullscreen loader ── */}
			<Modal visible={isLoading} transparent animationType="fade">
				<View style={styles.loaderOverlay}>
					<View style={styles.loaderBox}>
						<ActivityIndicator
							size="large"
							color={app_theme.colors.primaryBrand ?? app_theme.colors.primary}
						/>
					</View>
				</View>
			</Modal>

			{/* {!auth && (
				<BackIcon_Component
					{...elementProps("CreateHierarchy_BackIcon")}
					navigation={navigation}
					title="Hierarchy Setup"
				/>
			)} */}

			<TouchableWithoutFeedback
				{...elementProps("CreateHierarchy_TouchableWithoutFeedback")}
				onPress={Keyboard.dismiss}
			>
				<KeyboardAvoidingView
					style={styles.flex}
					behavior={Platform.OS === "ios" ? "padding" : undefined}
				>
					<View {...elementProps("CreateHierarchy_Body")} style={styles.body}>
						{!auth && (
							<HeaderComponent
								onPressTrigger={() => {}}
								navigation={navigation}
								showMenu={false}
								toggleMenu={() => {}}
								title="Hierarchy Setup"
								menuItems={[]}
							/>
							// <Text
							// 	{...elementProps("CreateHierarchy_Heading")}
							// 	style={[styles.heading, { fontSize: ds.headingSize, color: app_theme.colors.text }]}
							// >
							// 	Hierarchy Setup
							// </Text>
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
							contentContainerStyle={styles.scrollContent}
						>
							<View
								{...elementProps("CreateHierarchy_InputMainView")}
								style={[styles.inputMainView, { paddingTop: ds.paddingTop }]}
							>
								{/* ── Input rows ── */}
								<View
									{...elementProps("CreateHierarchy_InputContainer")}
									style={styles.inputContainer}
								>
									{hierarchy.map((val, index) => (
										<HierarchyInputRow
											key={val.id}
											index={index}
											val={val}
											enabled
											ds={ds}
											CONNECTOR_WIDTH={CONNECTOR_WIDTH}
											inputRefs={inputRefs}
											handleTextChange={handleTextChange}
											app_theme={app_theme}
											styles={styles}
											handleRemove={handleRemoveWithAnimation}
											removingIndex={removingIndex}
											isLast={index === lastIndex}
											rowId={val.id}
											hasError={errorIndex === index} // ← new
											errorMessage="Only letters, numbers and _ allowed" // ← new
										/>
									))}
								</View>

								{/* ── Add level button / max label ── */}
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
									<View style={styles.maxLabelContainer}>
										<InfoIcon height={15} color={app_theme.colors.textSecondary} />
										<Text style={[styles.maxLabel, { color: app_theme.colors.textSecondary }]}>
											Maximum 4 levels reached
										</Text>
									</View>
								)}
							</View>
						</ScrollView>

						{/* ── Footer ── */}
						<View {...elementProps("CreateHierarchy_BottomContainer")} style={styles.footer}>
							<ButtonComponent
								{...elementProps("CreateHierarchyButton")}
								disabled={!isFilled || !canSave}
								buttonName={isModified ? "Save Changes" : "Continue"}
								onPress={() =>
									createHierarchy(hierarchy, () => {
										toastShow("Hierarchy created successfully!");
										navigation.navigate("hierarchy", {
											auth: auth || false,
										});
									})
								}
								loader={false}
							/>

							{auth && (
								<TouchableOpacity
									{...elementProps("SkipButton")}
									onPress={() => navigation.navigate("DashBoard")}
									style={styles.skipWrapper}
								>
									<Text
										{...elementProps("SkipButton_Text")}
										style={[styles.skipText, { fontSize: ds.skipSize, color: app_theme.colors.text }]}
									>
										Skip
									</Text>
									<View
										{...elementProps("SkipButton_Underline")}
										style={[
											styles.underLine,
											{ height: ds.underlineH, backgroundColor: app_theme.colors.text },
										]}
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

export default HierarchySetup;

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	flex: {
		flex: 1,
	},
	container: {
		flex: 1,
	},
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
	scrollContent: {
		paddingBottom: 24,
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
	maxLabelContainer: {
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
		flexDirection: "row",
		marginTop: 20,
		gap: 5,
	},
	maxLabel: {
		fontSize: 12,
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
	loaderOverlay: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "transparent",
	},
	loaderBox: {
		width: 64,
		height: 64,
		borderRadius: 16,
		backgroundColor: "transparent",
		alignItems: "center",
		justifyContent: "center",
	},
});
