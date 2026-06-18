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
	NetworkErrorScreen,
	toastShow,
	useHierarchy,
	useMinLoader,
	useTheme,
	VALID_NAME_REGEX,
	elementProps,
	DialogService,
} from "@packages/shared";
import { DeleteIcon, InfoIcon } from "@packages/shared/src/commonAssets";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, width } from "../config/theme";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import HierarchyInputRow from "../components/HierarchyInputRow";
import TransparentButton from "../utils/TransparentBtn";
import ButtonComponent from "../components/btn_Component";
import HeaderComponent from "../components/header_component";
import { useFocusEffect } from "@react-navigation/native";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";

export const CONNECTOR_WIDTH = 40;
export const HORIZONTAL_MARGIN = 16;
const MAX_LEVELS = 4;

// ── Helper: find index of first duplicate name (case-insensitive, trimmed) ───
function findDuplicateIndex(hierarchy, skipIndex = -1) {
	const seen = new Map(); // normalized name → first index
	for (let i = 0; i < hierarchy.length; i++) {
		const name = hierarchy[i].value?.trim().toLowerCase();
		if (!name) continue;
		if (seen.has(name)) {
			// Return the LATER index (the one that caused the conflict)
			return i;
		}
		seen.set(name, i);
	}
	return -1; // no duplicates
}

// ── Helper: check if any two rows share the same name ────────────────────────
function hasDuplicates(hierarchy) {
	return findDuplicateIndex(hierarchy) !== -1;
}

const HierarchySetup = ({ navigation, route }) => {
	const auth = route.params?.auth;

	const buttonRef = useRef();
	const inputRefs = useRef([]);
	const isAddingRef = useRef(false);
	const hierarchyRef = useRef([]);
	const { loading: isLoading, startLoading, stopLoading } = useMinLoader(500);
	const [canSave, setCanSave] = useState(false);
	const savedHierarchyRef = useRef(null);
	const scrollViewRef = useRef(null);
	// Error state — which row index shows a tooltip, and what message
	const [errorIndex, setErrorIndex] = useState(null);
	const [errorMessages, setErrorMessages] = useState({});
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
	const [initialHierarchy, setInitialHierarchy] = useState([]);
	const [networkError, setNetworkError] = useState(null);

	const hierarchy =
		rawHierarchy?.length > 0 ? rawHierarchy : [{ id: Date.now().toString(), value: "" }];

	// ── Update canSave whenever hierarchy changes ─────────────────────────────
	useEffect(() => {
		hierarchyRef.current = hierarchy;
		const hasEmpty = hierarchy.some((item) => !item.value?.trim());
		const hasDupe = hasDuplicates(hierarchy);
		// Can only save when: at least one filled, no empties, no duplicates
		setCanSave(!hasEmpty && !hasDupe);
	}, [hierarchy]);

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

	const loadHierarchy = useCallback(() => {
		setNetworkError(null);
		getHierarchyLevels()
			.then((res) => {
				if (!res?.success) throw new Error("Network error");
				const data = res?.data ?? [];
				savedHierarchyRef.current = data.map((item) => ({ ...item }));
				setInitialHierarchy(data);
				if (data.length > 0) {
					setHierarchy(data.map((item) => ({ ...item, _isSaved: true })));
				}
			})
			.catch((err) => {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
			});
	}, []);

	useFocusEffect(
		useCallback(() => {
			loadHierarchy();
		}, [loadHierarchy]),
	);

	useEffect(() => () => clearTimeout(errorTimerRef.current), []);

	// ─────────────────────────────────────────────────────────────────────────
	// showFieldError
	// ─────────────────────────────────────────────────────────────────────────
	const showFieldError = useCallback(
		(index, message = "Only letters, numbers and _ allowed") => {
			setErrorMessages((prev) => ({ ...prev, [index]: message }));

			setErrorIndex(null);
			requestAnimationFrame(() => {
				setErrorIndex(index);
				clearTimeout(errorTimerRef.current);
				errorTimerRef.current = setTimeout(() => setErrorIndex(null), 2500);
			});
		},
		[],
	);

	// ─────────────────────────────────────────────────────────────────────────
	// handleTextChange — validates chars, then checks for duplicates
	// ─────────────────────────────────────────────────────────────────────────
	const handleTextChange = useCallback(
		(value, index) => {
			// 1. Character validation — reject invalid chars immediately
			if (!VALID_NAME_REGEX.test(value)) {
				showFieldError(index, "Only letters, numbers and _ allowed");
				return; // value stays unchanged
			}

			// 2. Apply the change tentatively
			const updated = [...hierarchyRef.current];
			updated[index] = { ...updated[index], value };

			// 3. Check for duplicates in the updated array
			const dupeIdx = findDuplicateIndex(updated);

			if (dupeIdx !== -1) {
				// Allow the keystroke so the user sees what they typed,
				// but immediately flag the duplicate row
				setHierarchy(updated);
				showFieldError(
					dupeIdx,
					`"${updated[dupeIdx].value.trim()}" already exists — each level must be unique`,
				);
				return;
			}

			// 4. Clear any existing error for this field
			if (errorIndex === index) setErrorIndex(null);

			setHierarchy(updated);
		},
		[errorIndex, showFieldError, setHierarchy],
	);

	// ─────────────────────────────────────────────────────────────────────────
	// handleAdd
	// ─────────────────────────────────────────────────────────────────────────
	const handleAdd = useCallback(
		(index) => {
			const isLast = index === hierarchy.length - 1;
			const isMaxReached = index + 1 >= MAX_LEVELS;
			if (isMaxReached || !isLast) return;

			// Block on empty rows
			const emptyIdx = hierarchy.slice(0, index + 1).findIndex((item) => !item?.value.trim());
			if (emptyIdx !== -1) {
				buttonRef.current?.shake();
				showFieldError(emptyIdx, "Hierarchy name cannot be empty");
				return;
			}

			// Block on duplicates
			const dupeIdx = findDuplicateIndex(hierarchy);
			if (dupeIdx !== -1) {
				buttonRef.current?.shake();
				showFieldError(
					dupeIdx,
					`"${hierarchy[dupeIdx].value.trim()}" already exists — each level must be unique`,
				);
				return;
			}

			isAddingRef.current = true;
			const newRow = { id: `${Date.now()}-${Math.random()}`, value: "", _isSaved: false };
			const updated = [...hierarchy];
			updated.splice(index + 1, 0, newRow);
			setHierarchy(updated);
		},
		[hierarchy, showFieldError, setHierarchy],
	);

	// ─────────────────────────────────────────────────────────────────────────
	// handleRemoveWithAnimation
	// ─────────────────────────────────────────────────────────────────────────
	const handleRemoveWithAnimation = useCallback(
		async (id) => {
			const h = hierarchyRef.current;
			const index = h.findIndex((item) => item.id === id);
			if (index === -1) return;

			const row = h[index];
			const levelValue = row?.value?.trim();
			const rowIsSaved = row?._isSaved === true;

			if (!rowIsSaved) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					return idx === -1 ? prev : prev.slice(0, idx);
				});
				return;
			}

			if (!levelValue) {
				setHierarchy((prev) => {
					const idx = prev.findIndex((item) => item.id === id);
					return idx === -1 ? prev : prev.slice(0, idx);
				});
				return;
			}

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
		[removeLevel, navigation, app_theme.colors.redLight, startLoading, stopLoading],
	);

	// ─────────────────────────────────────────────────────────────────────────
	// handleSave — final duplicate guard before API call
	// ─────────────────────────────────────────────────────────────────────────
	const handleSave = useCallback(() => {
		// Guard: duplicates
		const dupeIdx = findDuplicateIndex(hierarchy);
		if (dupeIdx !== -1) {
			showFieldError(
				dupeIdx,
				`"${hierarchy[dupeIdx].value.trim()}" already exists — each level must be unique`,
			);
			return;
		}

		// Guard: empty fields
		const emptyIdx = hierarchy.findIndex((item) => !item.value?.trim());
		if (emptyIdx !== -1) {
			showFieldError(emptyIdx, "Hierarchy name cannot be empty");
			return;
		}

		// All good — proceed
		createHierarchy(hierarchy, () => {
			toastShow("Hierarchy created successfully!");
			navigation.navigate("hierarchy", { auth: auth || false });
		});
	}, [hierarchy, createHierarchy, navigation, auth, showFieldError]);

	// ─────────────────────────────────────────────────────────────────────────
	// Layout constants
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
	useEffect(() => {
		if (!isAddingRef.current) return;

		isAddingRef.current = false;

		const lastIdx = hierarchy.length - 1;

		// ✅ Scroll to bottom FIRST
		setTimeout(() => {
			scrollViewRef.current?.scrollToEnd({ animated: true });
		}, 100);

		// ✅ Then focus input
		if (lastIdx >= 0 && inputRefs.current[lastIdx]) {
			setTimeout(() => inputRefs.current[lastIdx]?.focus(), 300);
		}
	}, [hierarchy.length]);
	// ── Duplicate banner — shows below inputs when any dupe exists ─────────────
	const dupeExists = hasDuplicates(hierarchy);

	const buttonText =
		auth && initialHierarchy.length == 0
			? "Create Hierarchy"
			: isModified
			? "Save Changes"
			: "Continue";
	return (
		<SafeAreaView
			{...elementProps("CreateHierarchy_SafeAreaView")}
			style={[styles.container, { backgroundColor: app_theme.colors.background }]}
		>
			{/* Loader */}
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

			<TouchableWithoutFeedback
				{...elementProps("CreateHierarchy_TouchableWithoutFeedback")}
				onPress={Keyboard.dismiss}
			>
				<KeyboardAvoidingView
					style={styles.flex}
					behavior={Platform.OS === "ios" ? "padding" : undefined}
				>
					<View {...elementProps("CreateHierarchy_Body")} style={styles.body}>
						<HeaderComponent
							onPressTrigger={() => {}}
							navigation={navigation}
							showMenu={false}
							toggleMenu={() => {}}
							title="Hierarchy Setup"
							menuItems={[]}
							showBack={auth ? false : true}
						/>

						{networkError ? (
							<NetworkErrorScreen
								loading={false}
								error={networkError}
								onRetry={loadHierarchy}
								theme={app_theme}
								style={{ flex: 1 }}
							/>
						) : (
							<>
								<ScrollView
									{...elementProps("CreateHierarchy_ScrollView")}
									ref={scrollViewRef}
									showsVerticalScrollIndicator={false}
									keyboardShouldPersistTaps="handled"
									contentContainerStyle={styles.scrollContent}
								>
									<Text
										{...elementProps("CreateHierarchy_SubHeading")}
										style={[styles.subheading, { fontSize: ds.subheadingSize }]}
									>
										Organize your home by creating spaces like Premise, Floor, Unit or Room. You can add
										between 1 and 4 levels and change them anytime.
									</Text>
									<View
										{...elementProps("CreateHierarchy_InputMainView")}
										style={[styles.inputMainView, { paddingTop: ds.paddingTop }]}
									>
										{/* Input rows */}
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
													handleRemove={handleRemoveWithAnimation}
													isLast={index === lastIndex}
													rowId={val.id}
													hasError={errorIndex === index}
													errorMessage={errorMessages[index] ?? "Only letters, numbers and _ allowed"}
												/>
											))}
										</View>

										{/* ── Inline error strip — shown for both empty-field and duplicate errors ── */}
										{errorIndex !== null && errorMessages[errorIndex] && (
											<View
												style={[
													styles.errorStrip,
													{ backgroundColor: app_theme.colors.redSubtleBg ?? "#FEE2E2" },
												]}
											>
												<InfoIcon height={14} color={app_theme.colors.red ?? "#E05252"} />
												<Text
													style={[styles.errorStripText, { color: app_theme.colors.red ?? "#E05252" }]}
												>
													{errorMessages[errorIndex]}
												</Text>
											</View>
										)}

										{/* Add level button / max label */}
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

								{/* Footer */}
								<View {...elementProps("CreateHierarchy_BottomContainer")} style={styles.footer}>
									<ButtonComponent
										{...elementProps("CreateHierarchyButton")}
										// Disabled if: nothing filled, empties exist, or duplicates exist
										disabled={!isFilled || !canSave || dupeExists}
										buttonName={buttonText}
										onPress={handleSave}
										loader={false}
									/>

									{auth && initialHierarchy.length === 0 && (
										<TouchableOpacity
											{...elementProps("SkipButton")}
											onPress={() => navigation.navigate("initalScreen", { screen: "DashBoard" })}
											style={styles.skipWrapper}
										>
											<Text
												{...elementProps("SkipButton_Text")}
												style={[
													styles.skipText,
													{
														textAlign: "center",
														fontSize: rfFromPx(14),
														color: app_theme.colors.text,
														// textDecorationLine: "underline",
													},
												]}
											>
												{"Skip"}
											</Text>
											{/* <View
										{...elementProps("SkipButton_Underline")}
										style={[
											styles.underLine,
											{ height: ds.underlineH, backgroundColor: app_theme.colors.text },
										]}
									/> */}
										</TouchableOpacity>
									)}
								</View>
							</>
						)}
					</View>
				</KeyboardAvoidingView>
			</TouchableWithoutFeedback>
		</SafeAreaView>
	);
};

export default HierarchySetup;

const styles = StyleSheet.create({
	flex: { flex: 1 },
	container: { flex: 1 },
	body: { flex: 1, width: "100%", alignSelf: "center" },
	heading: {
		textAlign: "center",
		fontFamily: FONT_FAMILY_BOLD,
		paddingVertical: 20,
	},
	subheading: {
		color: "#797979",
		fontFamily: FONT_FAMILY_REGULAR,
		textAlign: "center",
		paddingHorizontal: MOBILE_SCREEN_PADDING,
		lineHeight: 20,
	},
	scrollContent: { paddingBottom: 24 },
	inputMainView: { flex: 1, flexDirection: "column" },
	inputContainer: { width: "100%" },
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
	// ── Duplicate banner ───────────────────────────────────────────────────────
	dupeBanner: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 8,
		marginTop: 12,
		marginHorizontal: 16,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 12,
	},
	dupeBannerText: {
		flex: 1,
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		lineHeight: 18,
	},
	footer: { paddingBottom: 16 },
	skipWrapper: {
		// alignItems: "center",
		marginTop: 8,
		paddingVertical: 6,
		paddingHorizontal: 12,
	},
	skipText: { textDecorationLine: "underline" },
	underLine: { width: "100%", marginTop: 2 },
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
	errorStrip: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		marginTop: 12,
		marginHorizontal: 16,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderRadius: 16,
	},
	errorStripText: {
		flex: 1,
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		lineHeight: 18,
	},
});
