import React, { useState, useCallback, useEffect } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	Modal,
	Vibration,
} from "react-native";
import { useTheme } from "@innomate/theme";
import {
	HierarchyIcon,
	DeviceIcon,
	ArrowIcon,
	useHierarchy,
	toastShow,
} from "@packages/shared";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import StatCard from "./StatCard";
import Breadcrumb from "../BreadCrumb";
import { rfFromPx } from "../../config/responsiveConvert";
import DialogService from "../../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import { useNavigation } from "@react-navigation/native";
import FullscreenLoader from "../FullScreenLoader";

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
	const { theme } = useTheme();
	const { editNode } = useHierarchy();
	const navigation = useNavigation();
	const [name, setName] = useState(node?.name ?? "");
	const [selectedOption, setSelectedOption] = useState(null);
	const [saving, setSaving] = useState(false);
	const [deleting, setDeleting] = useState(false);
	const [catOpen, setCatOpen] = useState(false);

	const nodeDepth = nodeDepthProp ?? (breadcrumb.length > 0 ? breadcrumb.length - 1 : 0);
	const isLastLevel = !levelHierarchy[nodeDepth + 1];

	useEffect(() => {
		setName(node?.name ?? "");
		if (isLastLevel && roomTypes.length > 0) {
			const match = roomTypes.find((o) => o.label === node?.catagory);
			setSelectedOption(match ?? null);
		} else {
			setSelectedOption(null);
		}
		setCatOpen(false);
	}, [node?._id, node?.name, node?.catagory, isLastLevel, roomTypes]);
	const isDirty =
		name !== (node?.name ?? "") || (selectedOption?.label ?? "") !== (node?.catagory ?? "");

	const displayOption = selectedOption ?? {
		value: "",
		label: roomTypes.length === 0 ? "Loading…" : "Select type",
	};

	const handleSave = useCallback(async () => {
		if (!isDirty || saving) return;
		setSaving(true);
		try {
			const payload = {
				_id: node._id,
				name,
				...(isLastLevel && selectedOption ? { category: selectedOption.label } : {}),
			};

			const res = await editNode(payload);
			if (res?.success) {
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
					FullscreenLoader.hide(); // ✅ hide — always runs
					setDeleting(false);
				}
			},
		});
	}, [deleting, removeNode, node, onClose, theme]);

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.card1 }]}>
			{/* HEADER */}
			<View style={[styles.header, { borderBottomColor: theme.colors.divider1 }]}>
				<View style={styles.headerTopRow}>
					<View pointerEvents="none" style={styles.headerTitleContainer}>
						<Text style={[styles.headerTitle, { color: theme.colors.text }]} numberOfLines={1}>
							{node?.name ?? "—"}
						</Text>
						{breadcrumb.length > 0 && <Breadcrumb items={breadcrumb} onNavigate={onNavigate} />}
					</View>

					<TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
						<DeleteIcon color={theme.colors.redLight} />
					</TouchableOpacity>
				</View>
			</View>

			{/* SCROLLABLE BODY — flex:1 so it takes all space between header and footer */}
			<ScrollView
				style={styles.body}
				contentContainerStyle={styles.bodyContent}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
			>
				{/* Stat cards */}
				<View style={styles.statRow}>
					<StatCard
						icon={<HierarchyIcon color={theme.colors.primaryBrand} />}
						label={`${childLabel}s`}
						value={node?.children_count}
					/>
					<StatCard icon={<DeviceIcon />} label="Devices" value={node?.total_device_count} />
				</View>

				{/* Properties */}
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>PROPERTIES</Text>

						{isDirty && (
							<TouchableOpacity onPress={handleSave} disabled={saving}>
								<Text style={[styles.saveLink, { color: theme.colors.primaryBrand }]}>
									{saving ? "Saving…" : "Save Changes"}
								</Text>
							</TouchableOpacity>
						)}
					</View>

					{/* Name */}
					<View style={styles.field}>
						<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Name</Text>

						<TextInput
							value={name}
							onChangeText={setName}
							style={[
								styles.nameInput,
								{
									backgroundColor: theme.colors.card2,
									color: theme.colors.text,
									borderColor: isDirty ? theme.colors.primaryBrand : "transparent",
								},
							]}
							returnKeyType="done"
							blurOnSubmit
						/>
					</View>
					{/* Type — last level only */}
					{isLastLevel && (
						<View style={styles.field}>
							<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>Type</Text>

							<TouchableOpacity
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

							{/* ── Inline dropdown — no Modal ── */}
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
											key={opt.value}
											onPress={() => {
												setSelectedOption(opt);
												setCatOpen(false);
											}}
											style={[
												styles.inlineOption,
												{
													backgroundColor:
														opt.value === selectedOption?.value ? theme.colors.primaryHover : "transparent",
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
					)}
				</View>
			</ScrollView>

			{/* FOOTER — always at bottom, outside ScrollView */}
			<View style={[styles.footer, { borderTopColor: theme.colors.divider1 }]}>
				{!isLastLevel && (
					<TouchableOpacity
						onPress={() => openAddPopup?.(node?._id, nodeDepth)}
						style={[styles.addBtn, { backgroundColor: theme.colors.primaryBrand }]}
					>
						<PlusIcon />
						<Text style={styles.addBtnText}>Add {childLabel}</Text>
					</TouchableOpacity>
				)}
				<TouchableOpacity
					onPress={onClose}
					style={[styles.cancelBtn, { borderColor: theme.colors.textSecondary }]}
				>
					<Text style={[styles.cancelBtnText, { color: theme.colors.textSecondary }]}>
						Cancel
						{/* {deleting ? "Deleting…" : "Delete"} */}
					</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		// ← flex:1 fills the sheet, header+scroll+footer stack vertically
	},
	header: {
		paddingHorizontal: 20,
		paddingTop: 16,
		paddingBottom: 14,
		borderBottomWidth: 1,
		// ← no flex, fixed height based on content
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
	deleteButton: {
		marginLeft: "auto",
	},
	saveLink: { fontSize: 13, fontWeight: "600", marginLeft: 12 },
	body: {
		flex: 1,
		// ← flex:1 is KEY — takes all space between header and footer
		paddingHorizontal: 20,
		paddingTop: 16,
	},
	bodyContent: {
		// ← no flexGrow, no minHeight — just natural content size + small bottom gap
		paddingBottom: 16,
	},
	inlineOptions: {
		marginTop: 4,
		borderRadius: 16,
		borderWidth: 1,
		overflow: "hidden",
	},
	inlineOption: {
		paddingHorizontal: 16,
		paddingVertical: 12,
	},
	statRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
	section: { gap: 12 },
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
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.3)",
		justifyContent: "center",
		paddingHorizontal: 24,
	},
	dropdownOptions: {
		borderRadius: 16,
		borderWidth: 1,
		overflow: "hidden",
		maxHeight: 300,
	},
	dropdownOption: {
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderBottomWidth: 1,
	},
	footer: {
		// ← no flex, no position:absolute — natural flow at bottom
		flexDirection: "column",
		gap: 12,
		paddingHorizontal: 20,
		paddingVertical: 14,
		borderTopWidth: 1,
	},
	cancelBtn: {
		width: "100%", // ✅ full width
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
		borderWidth: 1.5,
	},
	cancelBtnText: { fontSize: 14, fontWeight: "600" },
	addBtn: {
		width: "100%", // ✅ full width
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 13,
		borderRadius: 999,
	},
	addBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
});

export default DetailContent;
