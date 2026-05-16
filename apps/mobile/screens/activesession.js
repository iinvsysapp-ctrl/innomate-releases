import React, { useCallback, useRef, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	ActivityIndicator,
} from "react-native";
import BackIcon_Component from "../AccountsManagement/Components/back_icon";
import { useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Entypo from "react-native-vector-icons/Entypo";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { useTheme } from "@innomate/theme";
import EvilIcons from "react-native-vector-icons/EvilIcons";
import ConfirmationModal from "../components/model/ConfirmationModal";
import {
	apiService,
	storage,
	saveConsole,
	elementProps,
	NetworkErrorScreen,
	useNetworkFetch,
} from "@packages/shared";

// ── Platform flag → label & icon ─────────────────────────────────────────────
const PLATFORM_MAP = {
	Mobile: {
		label: "MOBILE DEVICES",
		icon: (color) => <Entypo name="mobile" size={20} color={color} />,
	},
	web: {
		label: "BROWSER SESSIONS",
		icon: (color) => <MaterialIcons name="public" size={20} color={color} />,
	},
	desktop: {
		label: "DESKTOP DEVICES",
		icon: (color) => <FontAwesome name="desktop" size={20} color={color} />,
	},
	Others: {
		label: "OTHER DEVICES",
		icon: (color) => <FontAwesome name="question" size={20} color={color} />,
	},
	1: {
		label: "MOBILE DEVICES",
		icon: (color) => <Entypo name="mobile" size={20} color={color} />,
	},
	2: {
		label: "BROWSER SESSIONS",
		icon: (color) => <MaterialIcons name="public" size={20} color={color} />,
	},
	3: {
		label: "DESKTOP DEVICES",
		icon: (color) => <FontAwesome name="desktop" size={20} color={color} />,
	},
};

const ActiveSessions = ({ navigation }) => {
	const { theme } = useTheme();

	const [sessions, setSessions] = useState([]);
	const [currentSessionId, setCurrentSessionId] = useState(null);
	const [selectedSessions, setSelectedSessions] = useState([]);
	const [isEditMode, setIsEditMode] = useState(false);
	const [removing, setRemoving] = useState(false);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const firstFocus = useRef(true);

	// ── Fetch sessions + current session id from storage ─────────────────────
	const getSessions = async () => {
		try {
			const [storedSessionId, payload] = await Promise.all([
				storage.getItem("session_id"),
				createPayload({ url: AUTH_SUB_URL.ALL_SESSIONS, method: "get" }),
			]);

			setCurrentSessionId(storedSessionId);

			const response = await apiService(payload);
			if (!response) throw new Error("Network error");
			if (response?.status >= 200 && response?.status < 499) {
				setSessions(response.data?.sessions ?? []);
			} else {
				throw new Error("Network error");
			}
		} catch (err) {
			saveConsole("Failed to fetch sessions:", err);
			throw err;
		}
	};

	const { loading, error, retry } = useNetworkFetch(getSessions, []);

	useFocusEffect(
		useCallback(() => {
			if (firstFocus.current) {
				firstFocus.current = false;
				return;
			}
			retry();
		}, [retry]),
	);

	// ── Group sessions by platform_flag ───────────────────────────────────────
	const groupedSessions = sessions.reduce((acc, session) => {
		const flag = session.platform_flag ?? "Others";
		if (!acc[flag]) acc[flag] = [];
		acc[flag].push(session);
		return acc;
	}, {});

	// Removable = all except current session
	const removableSessions = sessions.filter((s) => s._id !== currentSessionId);

	// ── Selection helpers ─────────────────────────────────────────────────────
	const isSelected = (id) => selectedSessions.some((s) => s._id === id);

	const handleToggle = (session) => {
		if (session._id === currentSessionId) return;
		setSelectedSessions((prev) =>
			isSelected(session._id)
				? prev.filter((s) => s._id !== session._id)
				: [...prev, { _id: session._id, socket_id: session.socket_id }],
		);
	};

	const handleSelectAll = () => {
		if (selectedSessions.length === removableSessions.length) {
			setSelectedSessions([]);
		} else {
			setSelectedSessions(removableSessions.map((s) => ({ _id: s._id, socket_id: s.socket_id })));
		}
	};

	const handleEditToggle = () => {
		setSelectedSessions([]);
		setIsEditMode((prev) => !prev);
	};

	const confirmRemoval = async () => {
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.REMOVE_SESSION,
				method: "post",
				data: { sessions: selectedSessions },
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status < 300) {
				const removedIds = selectedSessions.map((s) => s._id);
				setSessions((prev) => prev.filter((s) => !removedIds.includes(s._id)));
				setSelectedSessions([]);
				setIsEditMode(false);
			}
		} catch (err) {
			saveConsole("Failed to remove sessions:", err);
		} finally {
			setShowConfirmation(false);
			// setRemoving(false);
		}
	};

	const cancelRemoval = () => {
		setShowConfirmation(false);
		setRemoving(false);
	};

	// ── Remove selected sessions ──────────────────────────────────────────────
	const handleRemove = async () => {
		if (selectedSessions.length === 0) return;
		setShowConfirmation(true);
		// setRemoving(true);
	};

	// ── Render a single session item ──────────────────────────────────────────
	const renderSession = (session) => {
		const isCurrent = session._id === currentSessionId;
		const selected = isSelected(session._id);
		const platform = PLATFORM_MAP[session.platform_flag ?? "Others"];

		return (
			<TouchableOpacity
				{...elementProps("Activesession_Button1")}
				key={session._id}
				style={[
					styles.deviceItem,
					{
						backgroundColor: theme.colors.card1,
						borderRadius: theme.buttons.borderRadius,
					},
					isCurrent && isEditMode && styles.deviceItemDisabled,
				]}
				onPress={() => isEditMode && handleToggle(session)}
				activeOpacity={isEditMode && !isCurrent ? 0.7 : 1}
				disabled={!isEditMode}
			>
				<View style={styles.deviceInfo}>
					{platform.icon(theme.colors.textPrimary)}
					<View style={styles.deviceDetails}>
						<Text style={[styles.deviceName, { color: theme.colors.textPrimary }]}>
							{session.client_name}
						</Text>
						{isCurrent && (
							<View style={[styles.myDeviceBadge, { backgroundColor: theme.colors.greenLight }]}>
								<Text style={[styles.myDeviceText, { color: theme.colors.green }]}>My Device</Text>
							</View>
						)}
					</View>
				</View>

				{isEditMode && !isCurrent && (
					<View
						style={[
							styles.checkbox,
							selected && {
								backgroundColor: theme.colors.primaryBrand,
								borderColor: theme.colors.primaryBrand,
							},
						]}
					>
						{selected && <Text style={styles.checkmark}>✓</Text>}
					</View>
				)}
			</TouchableOpacity>
		);
	};

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView
			style={[
				styles.container,
				{ backgroundColor: theme.colors.background, position: "relative" },
			]}
		>
			<BackIcon_Component
				title="Active Sessions"
				onPressFunc={() => navigation.pop()}
				theme={theme}
				{...elementProps("Profile_BackButton")}
			/>
			<Text
				style={{
					color: theme.colors.textSecondary,
					fontSize: 14,
					textAlign: "center",
				}}
			>
				Manage devices where your account is currently {"\n"} logged in
			</Text>

			<NetworkErrorScreen
				loading={loading}
				error={error}
				onRetry={retry}
				theme={theme}
				style={{ flex: 1 }}
			>
				{loading ? (
					<ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.text} />
				) : (
					<ScrollView style={styles.content}>
						{isEditMode && (
							<View style={styles.selectAllSection}>
								<Text style={styles.selectedCount}>Selected {selectedSessions.length}</Text>
								<TouchableOpacity
									{...elementProps("Activesession_SelectAll_Button")}
									onPress={handleSelectAll}
								>
									<Text style={[styles.selectAllText, { color: theme.colors.primaryBrand }]}>
										{selectedSessions.length === removableSessions.length
											? "Deselect All"
											: "Select All"}
									</Text>
								</TouchableOpacity>
							</View>
						)}

						{/* Render each platform group */}
						{Object.entries(groupedSessions).map(([flag, group], index) => (
							<View key={flag} style={styles.section}>
								<View style={styles.sectionHeader}>
									<Text style={[styles.sectionTitle, { color: theme.colors.textSecondary }]}>
										{PLATFORM_MAP[flag]?.label ?? "DEVICES"}
									</Text>
									{index === 0 && (
										<TouchableOpacity
											style={styles.editButtonHeader}
											onPress={handleEditToggle}
											activeOpacity={0.7}
										>
											<EvilIcons name="pencil" color={theme.colors.primaryBrand} size={22} />
											<Text style={[styles.editButtonHeaderText, { color: theme.colors.primaryBrand }]}>
												{isEditMode ? "Cancel" : "Edit"}
											</Text>
										</TouchableOpacity>
									)}
								</View>

								{group.map(renderSession)}
							</View>
						))}

						{sessions.length === 0 && (
							<Text style={[styles.emptyText, { color: theme.colors.textPrimary }]}>
								No active sessions found.
							</Text>
						)}
					</ScrollView>
				)}
			</NetworkErrorScreen>

			{!loading && !error && isEditMode && selectedSessions.length > 0 && (
				<View style={styles.footer}>
					<TouchableOpacity
						{...elementProps("Activesession_Remove_Button")}
						style={[
							styles.removeButton,
							removing && styles.removeButtonDisabled,
							{
								backgroundColor: theme.colors.primaryBrand,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={handleRemove}
						disabled={removing}
						activeOpacity={0.8}
					>
						{removing ? (
							<ActivityIndicator color="#FFF" />
						) : (
							<Text style={styles.removeButtonText}>Remove ({selectedSessions.length})</Text>
						)}
					</TouchableOpacity>
				</View>
			)}
			<ConfirmationModal
				visible={showConfirmation}
				onConfirm={confirmRemoval}
				onCancel={cancelRemoval}
				theme={theme}
				button1={"Yes Remove"}
				button2={"Cancel"}
				title={`Remove session`}
				message="Are you sure you want to remove the selected sessions? This will log you out from those devices."
			/>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F5F5F5",
	},
	headerContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingRight: 16,
	},
	// ✅ NEW: Section header with Edit button positioned to the right
	sectionHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 12,
	},
	editButtonHeader: {
		paddingHorizontal: 0,
		// paddingVertical: 6,
		flexDirection: "row",
		alignItems: "baseline",
		// gap: 2,
		// backgroundColor: "red",
	},
	editButtonHeaderText: {
		fontSize: 13,
		fontWeight: "500",
		textAlign: "right",
	},
	// ✅ Keep for backward compatibility if needed elsewhere
	editButton: {
		paddingHorizontal: 16,
		paddingVertical: 8,
		flexDirection: "row",
		gap: 2,
	},
	editButtonText: {
		fontSize: 14,
		fontWeight: "500",
		textAlign: "right",
		paddingRight: 10,
	},
	header: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingHorizontal: 16,
		paddingVertical: 12,
		backgroundColor: "#FFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E0E0E0",
	},
	backButton: {
		width: 40,
		height: 40,
		justifyContent: "center",
		alignItems: "center",
		marginRight: 8,
	},
	backIcon: {
		fontSize: 32,
		color: "#333",
		fontWeight: "300",
	},
	headerContent: {
		flex: 1,
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
		marginBottom: 4,
	},
	headerSubtitle: {
		fontSize: 13,
		color: "#666",
		lineHeight: 18,
	},
	content: {
		flex: 1,
		padding: 16,
	},
	selectAllSection: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 16,
	},
	selectAllText: {
		fontSize: 14,
		color: "#FF5722",
		fontWeight: "500",
	},
	selectedCount: {
		fontSize: 14,
		color: "#666",
	},
	section: {
		marginBottom: 24,
	},
	sectionTitle: {
		fontSize: 12,
		fontWeight: "600",
		color: "#999",
		letterSpacing: 0.5,
	},
	deviceItem: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		backgroundColor: "#FFF",
		padding: 16,
		borderRadius: 12,
		marginBottom: 8,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 1,
		},
		shadowOpacity: 0.05,
		shadowRadius: 2,
		elevation: 1,
	},
	deviceItemDisabled: {
		opacity: 0.8,
	},
	deviceInfo: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		position: "relative",
	},
	deviceIcon: {
		fontSize: 20,
		marginRight: 12,
	},
	deviceDetails: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		justifyContent: "space-between",
		width: "100%",
		paddingRight: 20,
	},
	deviceName: {
		fontSize: 15,
		color: "#333",
		fontWeight: "500",
		marginLeft: 12,
	},
	myDeviceBadge: {
		backgroundColor: "#E8F5E9",
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 10,
	},
	myDeviceText: {
		fontSize: 11,
		fontWeight: "600",
		color: "#4CAF50",
	},
	rightSection: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	lockIcon: {
		width: 28,
		height: 28,
		borderRadius: 14,
		backgroundColor: "#FFF3E0",
		alignItems: "center",
		justifyContent: "center",
	},
	lockIconText: {
		fontSize: 14,
	},
	avatarSmall: {
		width: 32,
		height: 32,
		borderRadius: 16,
		backgroundColor: "#FF5722",
		alignItems: "center",
		justifyContent: "center",
	},
	avatarSmallText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#FFF",
	},
	avatarOrange: {
		backgroundColor: "#FF5722",
	},
	avatarBlue: {
		backgroundColor: "#2196F3",
		marginLeft: -8,
	},
	avatarGroup: {
		flexDirection: "row",
		alignItems: "center",
	},
	checkbox: {
		width: 20,
		height: 20,
		borderRadius: 4,
		borderWidth: 2,
		// borderColor: "#D0D0D0",
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxSelected: {
		backgroundColor: "#C9A97E",
		borderColor: "#C9A97E",
	},
	checkmark: {
		color: "#FFF",
		fontSize: 14,
		fontWeight: "bold",
	},
	footer: {
		padding: 16,
		// backgroundColor: "#F5F5F5",
	},
	removeButton: {
		// backgroundColor: "#C9A97E",
		paddingVertical: 16,
		// borderRadius: 8,
		alignItems: "center",
	},
	removeButtonDisabled: {
		backgroundColor: "#E0E0E0",
	},
	removeButtonText: {
		color: "#FFF",
		fontSize: 16,
		fontWeight: "600",
	},
	emptyText: {
		fontSize: 14,
		textAlign: "center",
		marginTop: 20,
	},
});

export default ActiveSessions;
