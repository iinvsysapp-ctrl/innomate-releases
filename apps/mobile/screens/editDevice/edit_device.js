import React, { useState, useRef, useEffect } from "react";
import {
	ActivityIndicator,
	FlatList,
	KeyboardAvoidingView,
	Platform,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import {
	apiService,
	hasEmoji,
	hasSpecialChar,
	toastShow,
	updateDeviceData,
	useTheme,
	elementProps,
} from "@packages/shared";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import EditIconSVG from "../../assets/Svg/edit_svg";
import DeviceSVG from "../../assets/Svg/DeviceSVG";
import HeaderComponent from "../../components/header_component";
import Feather from "react-native-vector-icons/Feather";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";

const DeviceRow = ({ item, isEditing, onEdit, onCancel, onSave, theme, refreshData }) => {
	console.log(JSON.stringify(item), "DeviceRow=========>");
	const [draftName, setDraftName] = useState(item.name || "");
	const [saving, setSaving] = useState(false);
	const inputRef = useRef(null);

	useEffect(() => {
		if (!isEditing) setDraftName(item.name || "");
	}, [isEditing, item.name]);

	useEffect(() => {
		if (isEditing) {
			setTimeout(() => inputRef.current?.focus(), 100);
		}
	}, [isEditing]);

	const trimmedName = draftName.trim();
	const isNameLengthValid = trimmedName.length >= 3 && trimmedName.length <= 25;
	const nameChanged = trimmedName !== (item.name || "").trim();
	const canSave = nameChanged && isNameLengthValid;

	const handleSave = async () => {
		if (hasEmoji(trimmedName)) {
			toastShow("Panel name cannot accept emoji");
			return;
		} else if (hasSpecialChar(trimmedName)) {
			toastShow("Panel name cannot contain special characters");
			return;
		}
		if (!canSave || saving) return;
		setSaving(true);
		try {
			const payload = {
				method: "post",
				url: "v3/devices/update-device-name",
				data: { name: draftName.trim(), device_id: item.device_id },
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				if (refreshData) refreshData();
				toastShow("Device name updated successfully!");
				onSave(item.device_id, draftName.trim());
			} else {
				toastShow("Failed to update device name.");
				setDraftName(item.name || "");
				onCancel();
			}
		} catch (err) {
			console.error("EditDevice save error:", err);
			toastShow("Something went wrong.");
			setDraftName(item.name || "");
			onCancel();
		} finally {
			setSaving(false);
		}
	};

	const handleCancel = () => {
		setDraftName(item.name || "");
		onCancel();
	};

	const switchCount = item?.switches?.length ?? 0;

	return (
		<View
			style={[
				styles.row,
				{
					backgroundColor: theme.colors.card1,
					borderColor: isEditing ? theme.colors.primaryBrand : "transparent",
					borderWidth: isEditing ? 1.5 : 1,
				},
			]}
		>
			<View style={styles.rowLeft}>
				<View style={[styles.iconBadge]}>
					<DeviceSVG />
				</View>

				<View style={styles.textBlock}>
					{isEditing ? (
						<TextInput
							ref={inputRef}
							value={draftName}
							onChangeText={setDraftName}
							onSubmitEditing={handleSave}
							returnKeyType="done"
							maxLength={25}
							style={[
								styles.nameInput,
								{
									color: theme.colors.textPrimary,
									borderBottomColor: nameChanged ? theme.colors.primaryBrand : theme.colors.divider1,
								},
							]}
							placeholderTextColor={theme.colors.textSecondary}
							placeholder="Enter device name..."
							selectTextOnFocus
						/>
					) : (
						<Text style={[styles.nameText, { color: theme.colors.textPrimary }]} numberOfLines={1}>
							{item.name || "—"}
						</Text>
					)}
					<Text style={[styles.switchText, { color: theme.colors.textSecondary }]}>
						{switchCount} {switchCount === 1 ? "Switch" : "Switches"}
					</Text>
				</View>
			</View>

			<View style={styles.actions}>
				{isEditing ? (
					saving ? (
						<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
					) : (
						<>
							<TouchableOpacity
								onPress={handleCancel}
								style={styles.actionBtn}
								hitSlop={{ top: 10, bottom: 10, left: 10, right: 8 }}
							>
								<Feather name="x" color={theme.colors.red} size={24} />
							</TouchableOpacity>

							<TouchableOpacity
								onPress={handleSave}
								disabled={!canSave}
								style={[styles.actionBtn, !canSave && styles.actionBtnDisabled]}
								hitSlop={{ top: 10, bottom: 10, left: 8, right: 10 }}
							>
								<Feather name="check" color={theme.colors.green} size={24} />
							</TouchableOpacity>
						</>
					)
				) : (
					<TouchableOpacity
						onPress={() => onEdit(item)}
						style={styles.actionBtn}
						hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
					>
						<EditIconSVG />
					</TouchableOpacity>
				)}
			</View>
		</View>
	);
};

const EditDevice = (props) => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const dispatch = useDispatch();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const initialDevices = props?.route?.params?.allDevices || [];
	const refreshData = props?.route?.params?.refreshData || false;
	const [devices, setDevices] = useState(initialDevices);
	const [editingId, setEditingId] = useState(null);

	console.log("initialDevices", JSON.stringify(initialDevices));

	const handleEdit = (device) => {
		const role = String(device?.role ?? "1");
		if (role !== "1") {
			toastShow("You don't have access to change the device name");
			return;
		}
		setEditingId(device.device_id);
	};

	const handleCancel = () => {
		setEditingId(null);
	};

	const handleSave = (deviceId, newName) => {
		let updatedDevice = null;
		setDevices((prev) =>
			prev.map((d) => {
				if (d.device_id !== deviceId) return d;
				updatedDevice = { ...d, name: newName };
				return updatedDevice;
			}),
		);
		if (updatedDevice) {
			dispatch(updateDeviceData(updatedDevice));
		}
		setEditingId(null);
	};

	return (
		// ── Replace KeyboardAvoidingView + ScrollView block ──────────────────────────

		<SafeAreaView
			{...elementProps("edit_device_Container")}
			style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
		>
			<KeyboardAvoidingView
				style={{ flex: 1 }} // ← must be flex:1
				behavior={Platform.OS === "ios" ? "padding" : "height"} // ← "height" on Android
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // ← small offset on Android
			>
				<HeaderComponent navigation={navigation} title={"Edit Name"} />
				<View
					style={{
						flex: 1,
						paddingHorizontal: isTablet ? TAB_SCREEN_PADDING : wpFromPx(MOBILE_SCREEN_PADDING),
						// backgroundColor: "red",
					}}
				>
					{/* ── Device list ── */}
					{devices.length === 0 ? (
						<View style={styles.emptyWrapper}>
							<Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
								No devices found
							</Text>
						</View>
					) : (
						<FlatList
							initialNumToRender={10}
							maxToRenderPerBatch={10}
							windowSize={11}
							data={devices}
							keyExtractor={(item, idx) => item.device_id || idx.toString()}
							contentContainerStyle={styles.listContent}
							keyboardShouldPersistTaps="handled"
							renderItem={({ item }) => (
								<DeviceRow
									item={item}
									isEditing={editingId === item.device_id}
									onEdit={handleEdit}
									onCancel={handleCancel}
									onSave={handleSave}
									theme={theme}
									isTablet={isTablet}
									refreshData={refreshData}
								/>
							)}
						/>
					)}
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},

	header: {
		height: hpFromPx(100),
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: wpFromPx(20),
		borderBottomWidth: 1,
		borderBottomColor: "rgba(216,210,202,0.4)",
	},
	backBtn: {
		width: wpFromPx(36),
		alignItems: "center",
		justifyContent: "center",
	},
	headerCenter: {
		flex: 1,
		alignItems: "center",
	},
	headerTitle: {
		fontSize: 20,
		fontWeight: "700",
	},
	headerSub: {
		fontSize: 12,
		marginTop: 2,
	},
	// ── List
	list: {
		flex: 1,
	},
	listContent: {
		paddingHorizontal: wpFromPx(16),
		paddingTop: hpFromPx(16),
		paddingBottom: hpFromPx(40),
		gap: hpFromPx(12),
	},

	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		borderRadius: 16,
		paddingHorizontal: wpFromPx(14),
		paddingVertical: hpFromPx(14),
		marginBottom: hpFromPx(4),
	},
	rowLeft: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		marginRight: wpFromPx(10),
	},
	iconBadge: {
		width: wpFromPx(40),
		height: wpFromPx(40),
		borderRadius: wpFromPx(12),
		alignItems: "center",
		justifyContent: "center",
		marginRight: wpFromPx(12),
		flexShrink: 0,
	},
	iconBadgeText: {
		fontSize: 18,
	},
	textBlock: {
		flex: 1,
	},
	nameText: {
		fontSize: 15,
		fontWeight: "600",
		marginBottom: 2,
	},
	nameInput: {
		fontSize: 15,
		fontWeight: "600",
		paddingVertical: hpFromPx(4),
		paddingHorizontal: 0,
		borderBottomWidth: 1.5,
		marginBottom: 2,
		minWidth: wpFromPx(120),
	},
	switchText: {
		fontSize: 12,
		marginTop: 1,
	},

	actions: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(14),
		flexShrink: 0,
	},
	actionBtn: {
		padding: 4,
		alignItems: "center",
		justifyContent: "center",
	},
	actionBtnDisabled: {
		opacity: 0.3,
	},

	emptyWrapper: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	emptyText: {
		fontSize: 15,
	},
});

export default EditDevice;
