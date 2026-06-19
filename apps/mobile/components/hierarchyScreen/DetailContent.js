import React, { useState, useCallback, useEffect, useRef } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	Vibration,
	KeyboardAvoidingView,
	Platform,
} from "react-native";
import { useTheme } from "@innomate/theme";
import {
	HierarchyIcon,
	DeviceIcon,
	ArrowIcon,
	useHierarchy,
	toastShow,
	VALID_NAME_REGEX,
	elementProps,
	DialogService,
} from "@packages/shared";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import StatCard from "./StatCard";
import Breadcrumb from "../BreadCrumb";
import { rfFromPx } from "../../config/responsiveConvert";
import { useNavigation } from "@react-navigation/native";
import FullscreenLoader from "../FullScreenLoader";
import ErrorTooltip from "../ToolTip"; // ← existing shared tooltip
import RoomImagePicker from "../RoomImagePicker";

const PlusIcon = () => <Text style={{ fontSize: 15, color: "#fff" }}>＋</Text>;

const DetailContent = ({
	node,
	breadcrumb = [],
	onNavigate,
	openAddPopup,
	childLabel = "Floor",
	removeNode,
	levelHierarchy = [],
	roomTypes = [],
	updateNode,
	nodeDepth: nodeDepthProp,
	onClose,
}) => {
	//  console.error("Node ID ==========================>", node._id);
	const { theme } = useTheme();
	const { editNode } = useHierarchy();
	const navigation = useNavigation();
	const scrollRef = useRef(null);

	// Ref attached to the name TextInput — ErrorTooltip uses this to position itself
	const nameInputRef = useRef(null);

	const [name, setName] = useState(node?.name ?? "");
	const [nameError, setNameError] = useState(false); // drives ErrorTooltip visible + red border
	const [selectedOption, setSelectedOption] = useState(null);
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [catOpen, setCatOpen] = useState(false);
	const [committed, setCommitted] = useState(null);

	const nodeDepth = nodeDepthProp ?? (breadcrumb.length > 0 ? breadcrumb.length - 1 : 0);
	const isLastLevel = !levelHierarchy[nodeDepth + 1];
	//  console.error("Set selection option in during ", selectedOption);
	// Reset all state when the selected node changes
	useEffect(() => {
		setCommitted(null);
		setName(node?.name ?? "");
		setNameError(false); // clear tooltip when switching nodes
		if (isLastLevel && roomTypes.length > 0) {
			const match = roomTypes.find((o) => o.label === node?.catagory);
			setSelectedOption(match ?? null);
		} else {
			setSelectedOption(null);
		}
		setCatOpen(false);
	}, [node?._id]);
	const baseName = committed?.name ?? node?.name ?? "";
	const baseCategory = committed?.catagory ?? node?.catagory ?? "";
	const isDirty = name !== baseName || (selectedOption?.label ?? "") !== baseCategory;

	const displayOption = selectedOption ?? {
		value: "",
		label: roomTypes.length === 0 ? "Loading…" : "Select type",
	};

	// ── Name change: validate chars, show/clear tooltip + red border ──────────
	const handleNameChange = useCallback((text) => {
		if (!VALID_NAME_REGEX.test(text)) {
			// Invalid char — reject the keystroke, light up error
			setNameError(true);
			return; // name state does NOT update — char is blocked
		}
		// Valid — accept and clear error
		setNameError(false);
		setName(text);
	}, []);

	const handleSave = useCallback(async () => {
		if (!isDirty || saving) return;
		if (!VALID_NAME_REGEX.test(name)) {
			setNameError(true);
			return;
		}
		setSaving(true);
		try {
			const payload = {
				_id: node._id,
				name,
				...(isLastLevel && selectedOption
					? { catagory: selectedOption.label, category_image: selectedOption?.image }
					: {}),
			};
			const res = await editNode(payload);
			if (res?.success) {
				setCommitted({
					name,
					catagory: isLastLevel && selectedOption ? selectedOption.label : node?.catagory,
				});
				updateNode?.(node._id, payload);
				toastShow("Changes saved successfully.");
			}
		} finally {
			setSaving(false);
		}
	}, [isDirty, saving, name, isLastLevel, selectedOption, node, editNode, updateNode]);

	const handleDelete = useCallback(async () => {
		if (deleting) return;
		DialogService.show({
			model: 3,
			title: `Delete "${node?.name}"?`,
			desc: "This action will permanently delete this hierarchy.",
			variant: "danger",
			icon: () => <DeleteIcon color={theme.colors.redLight} height={24} width={20} />,
			iconBgColor: theme.colors.redVeryLight,
			but1Text: "Cancel",
			but2Text: "Delete",
			but2Func: async () => {
				Vibration.vibrate(100);
				setDeleting(true);
				FullscreenLoader.show(theme.colors.primaryBrand);
				try {
					const nodeName = node?.name;
					const res = await removeNode?.(node?._id);
					if (res?.success) {
						onClose?.();
						setTimeout(() => toastShow(`${nodeName} deleted successfully.`), 350);
					} else {
						DialogService.show({
							model: 3,
							title: `${nodeName} Can't Be Deleted`,
							desc: "This hierarchy contains devices. Remove them first.",
							but1Text: "Cancel",
							but2Text: "Open",
							but2Func: () => navigation.navigate("Devices"),
						});
					}
				} catch (e) {
					console.warn("DELETE ERROR", e);
				} finally {
					FullscreenLoader.hide();
					setDeleting(false);
				}
			},
		});
	}, [deleting, removeNode, node, onClose, theme]);

	const handleInputFocus = useCallback(() => {
		setTimeout(() => {
			scrollRef.current?.scrollToEnd({ animated: true });
		}, 300);
	}, []);

	const errorColor = theme.colors.red;
	return (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : "height"}
			keyboardVerticalOffset={Platform.OS === "ios" ? 20 : 0}
		>
			<View
				{...elementProps("DetailContent_Container")}
				style={[styles.container, { backgroundColor: theme.colors.card1 }]}
			>
				{/* HEADER */}
				<View style={[styles.header, { borderBottomColor: theme.colors.divider1 }]}>
					<View style={styles.headerTopRow}>
						<View pointerEvents="none" style={styles.headerTitleContainer}>
							<Text style={[styles.headerTitle, { color: theme.colors.text }]} numberOfLines={1}>
								{node?.name ?? "—"}
							</Text>
							{breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />}
						</View>
						<TouchableOpacity
							{...elementProps("DetailContent_Delete_Button")}
							onPress={handleDelete}
							style={styles.deleteButton}
						>
							<DeleteIcon color={theme.colors.redLight} />
						</TouchableOpacity>
					</View>
				</View>

				{/* SCROLLABLE BODY */}
				<ScrollView
					ref={scrollRef}
					style={styles.scroll}
					contentContainerStyle={styles.scrollContent}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					{/* Stat cards */}
					<View style={styles.statRow}>
						{!isLastLevel && (
							<StatCard
								icon={<HierarchyIcon color={theme.colors.primaryBrand} />}
								label={`${childLabel}s`}
								value={node?.children_count}
							/>
						)}
						<StatCard icon={<DeviceIcon />} label="Devices" value={node?.total_device_count} />
					</View>

					{/* Properties */}
					<View style={styles.section}>
						<View style={styles.sectionHeader}>
							<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>PROPERTIES</Text>
							{isDirty && (
								<TouchableOpacity
									{...elementProps("DetailContent_Save_Button")}
									onPress={handleSave}
									disabled={saving}
								>
									<Text style={[styles.saveLink, { color: theme.colors.primaryBrand }]}>
										{saving ? "Saving…" : "Save Changes"}
									</Text>
								</TouchableOpacity>
							)}
						</View>

						{/* Name field */}
						<View style={styles.field}>
							<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Name</Text>

							<ErrorTooltip
								visible={nameError}
								anchorRef={nameInputRef}
								message="Only letters, numbers and _ allowed"
								theme={theme}
							/>

							<TextInput
								{...elementProps("DetailContent_Input")}
								ref={nameInputRef}
								value={name}
								onChangeText={handleNameChange}
								onFocus={handleInputFocus}
								style={[
									styles.nameInput,
									{
										backgroundColor: theme.colors.card2,
										color: theme.colors.text,
										// Priority: error red > dirty brand blue > transparent
										borderColor: nameError
											? errorColor
											: isDirty
											? theme.colors.primaryBrand
											: "transparent",
									},
								]}
								returnKeyType="done"
								blurOnSubmit
							/>
						</View>

						{/* Type + Image — last level only */}
						{isLastLevel && (
							<>
								<View style={styles.field}>
									<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Type</Text>
									<TouchableOpacity
										{...elementProps("DetailContent_Button3")}
										onPress={() => roomTypes.length > 0 && setCatOpen((prev) => !prev)}
										disabled={roomTypes.length === 0}
										style={[
											styles.dropdown,
											{
												backgroundColor: theme.colors.background,
												borderColor: catOpen ? theme.colors.primaryBrand : "transparent",
												opacity: roomTypes.length === 0 ? 0.6 : 1,
											},
										]}
									>
										<Text
											style={{
												flex: 1,
												fontSize: rfFromPx(14),
												color: displayOption.value ? theme.colors.text : theme.colors.textSecondary,
											}}
										>
											{displayOption.label}
										</Text>
										<ArrowIcon
											direction={catOpen ? "up" : "down"}
											height={11}
											color={theme.colors.textSecondary}
										/>
									</TouchableOpacity>

									{catOpen && (
										<View
											style={[
												styles.inlineOptions,
												{
													backgroundColor: theme.colors.card1,
													borderColor: theme.colors.divider1,
												},
											]}
										>
											{roomTypes.map((opt, i) => (
												<TouchableOpacity
													{...elementProps("DetailContent_Button4")}
													key={opt.value}
													onPress={() => {
														setSelectedOption(opt);
														setCatOpen(false);
														// console.error("Room seletect option ===>", opt);
													}}
													style={[
														styles.inlineOption,
														{
															backgroundColor:
																opt.value === selectedOption?.value
																	? theme.colors.primaryHover
																	: "transparent",
															borderBottomColor: theme.colors.divider1,
															borderBottomWidth: i < roomTypes.length - 1 ? 1 : 0,
														},
													]}
												>
													<Text
														style={{
															fontSize: 14,
															fontWeight: "500",
															color:
																opt.value === selectedOption?.value
																	? theme.colors.primaryBrand
																	: theme.colors.text,
														}}
													>
														{opt.label}
													</Text>
												</TouchableOpacity>
											))}
										</View>
									)}
								</View>

								{/* Image upload */}
								<View style={{ marginTop: 4 }}>
									<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Image</Text>
									<View style={{ marginTop: 6 }}>
										{selectedOption?.value ? (
											<>
												<RoomImagePicker
													imageId={node._id}
													size={100}
													placeholderTextColor={theme.colors.textSecondary}
													style={{ backgroundColor: theme.colors.background, borderRadius: 16 }}
												/>
												<View>
													<Text
														style={{
															color: theme.colors.textSecondary,
															fontSize: 11,
															paddingTop: "1%",
														}}
													>
														*Note : Tap long press to delete image
													</Text>
												</View>
											</>
										) : (
											<View
												style={[
													styles.dropdown,
													{ backgroundColor: theme.colors.background, borderColor: "transparent" },
												]}
											>
												<Text style={{ fontSize: rfFromPx(14), color: theme.colors.textSecondary }}>
													Select a type to add image
												</Text>
											</View>
										)}
									</View>
								</View>
							</>
						)}
					</View>

					<View style={styles.spacer} />

					{/* Footer inside scroll */}
					<View style={[styles.footer, { borderTopColor: theme.colors.divider1 }]}>
						{!isLastLevel && (
							<TouchableOpacity
								{...elementProps("DetailContent_Button5")}
								onPress={() => openAddPopup?.(node?._id, nodeDepth)}
								style={[styles.addBtn, { backgroundColor: theme.colors.primaryBrand }]}
							>
								<PlusIcon />
								<Text style={styles.addBtnText}>Add {childLabel}</Text>
							</TouchableOpacity>
						)}
						<TouchableOpacity
							{...elementProps("DetailContent_Close_Button")}
							onPress={onClose}
							style={[styles.cancelBtn, { borderColor: theme.colors.textSecondary }]}
						>
							<Text style={[styles.cancelBtnText, { color: theme.colors.textSecondary }]}>
								Cancel
							</Text>
						</TouchableOpacity>
					</View>
				</ScrollView>
			</View>
		</KeyboardAvoidingView>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1 },
	header: {
		paddingHorizontal: 20,
		paddingTop: 16,
		paddingBottom: 14,
		borderBottomWidth: 1,
	},
	headerTopRow: {
		position: "relative",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-end",
		minHeight: 28,
	},
	headerTitleContainer: {
		position: "absolute",
		left: 0,
		right: 0,
		alignItems: "center",
		justifyContent: "center",
	},
	headerTitle: {
		fontSize: 22,
		fontWeight: "700",
		lineHeight: 28,
		textAlign: "center",
		paddingHorizontal: 40,
	},
	deleteButton: { marginLeft: "auto" },
	saveLink: { fontSize: 13, fontWeight: "600", marginLeft: 12 },
	scroll: { flex: 1 },
	scrollContent: {
		flexGrow: 1,
		paddingHorizontal: 20,
		paddingTop: 10,
		paddingBottom: 16,
	},
	spacer: { flexGrow: 1 },
	footer: {
		flexDirection: "column",
		gap: 12,
		marginTop: 10,
		paddingVertical: 8,
		borderTopWidth: 1,
	},
	statRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
	section: { gap: 12 },
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	sectionTitle: {
		fontSize: rfFromPx(16),
		fontWeight: "600",
		letterSpacing: 1,
		marginBottom: 4,
	},
	field: { gap: 6 },
	fieldLabel: { fontSize: rfFromPx(14), fontWeight: "600" },
	nameInput: {
		borderRadius: 16,
		paddingHorizontal: 16,
		paddingVertical: 12,
		fontSize: rfFromPx(14),
		borderWidth: 1.5,
	},
	dropdown: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 16,
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderWidth: 1.5,
	},
	inlineOptions: {
		marginTop: 4,
		borderRadius: 16,
		borderWidth: 1,
		overflow: "hidden",
	},
	inlineOption: { paddingHorizontal: 16, paddingVertical: 12 },
	addBtn: {
		width: "100%",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
	},
	addBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
	cancelBtn: {
		width: "100%",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
		borderWidth: 1.5,
	},
	cancelBtnText: { fontSize: 14, fontWeight: "600" },
});

export default DetailContent;
