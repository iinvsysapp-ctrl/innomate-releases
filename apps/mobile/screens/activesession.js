import React, { useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	ScrollView,
} from "react-native";
import BackIcon_Component from "../AccountsManagement/Components/back_icon";
import { elementProps } from "../helper/elementid";
import { useSelector } from "react-redux";

const INITIAL_MOBILE_DEVICES = [
	{ id: 1, name: "iPhone 14 Pro", icon: "📱", isCurrentDevice: true },
	{ id: 2, name: "iPad Air", icon: "📱" },
];

const INITIAL_DESKTOP_DEVICES = [
	{ id: 3, name: "MacBook Pro", icon: "💻" },
	{ id: 4, name: "Windows PC", icon: "💻" },
];

const INITIAL_BROWSER_SESSIONS = [
	{ id: 5, name: "Chrome • Windows 11", icon: "🌐" },
	{ id: 6, name: "Microsoft Edge • macOS", icon: "🌐" },
];

const activesessions = ({ navigation }) => {
	const { app_theme } = useSelector((state) => state.App_Theme);
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [isEditMode, setIsEditMode] = useState(false);

	// Device lists state (to allow removal)
	const [mobileDevices, setMobileDevices] = useState(INITIAL_MOBILE_DEVICES);
	const [desktopDevices, setDesktopDevices] = useState(INITIAL_DESKTOP_DEVICES);
	const [browserSessions, setBrowserSessions] = useState(INITIAL_BROWSER_SESSIONS);

	const [showMenu, setShowMenu] = useState(false);

	const allDevices = [...mobileDevices, ...desktopDevices, ...browserSessions];
	// Get removable devices (exclude current device)
	const removableDevices = allDevices.filter((device) => !device.isCurrentDevice);

	const handleDeviceToggle = (deviceId) => {
		// Find the device and check if it's current device
		const device = allDevices.find((d) => d.id === deviceId);
		if (device?.isCurrentDevice) {
			// Cannot select current device for removal
			return;
		}

		setSelectedDevices((prev) => {
			if (prev.includes(deviceId)) {
				return prev.filter((id) => id !== deviceId);
			} else {
				return [...prev, deviceId];
			}
		});
	};

	const handleSelectAll = () => {
		// Only select removable devices (not current device)
		if (selectedDevices.length === removableDevices.length) {
			setSelectedDevices([]);
		} else {
			setSelectedDevices(removableDevices.map((device) => device.id));
		}
	};

	const handleRemove = () => {
		console.log("Removing devices:", selectedDevices);

		// Remove selected devices from each list
		setMobileDevices((prev) => prev.filter((device) => !selectedDevices.includes(device.id)));
		setDesktopDevices((prev) => prev.filter((device) => !selectedDevices.includes(device.id)));
		setBrowserSessions((prev) => prev.filter((device) => !selectedDevices.includes(device.id)));

		// Clear selection and exit edit mode
		setSelectedDevices([]);
		setIsEditMode(false);
	};

	const handleEditToggle = () => {
		if (isEditMode) {
			// Exiting edit mode - clear selection
			setSelectedDevices([]);
		}
		setIsEditMode(!isEditMode);
	};

	const toggleMenu = () => setShowMenu((prev) => !prev);

	const handleNavigateMenu = (index) => {
		if (index === 0) {
			// navigation.navigate("addAndEditSession");
		}
	};

	const renderDevice = (device) => (
		<TouchableOpacity
			key={device.id}
			style={[
				styles.deviceItem,
				device.isCurrentDevice && isEditMode && styles.deviceItemDisabled,
				{ backgroundColor: app_theme.profileBoxColor },
			]}
			onPress={() => isEditMode && handleDeviceToggle(device.id)}
			activeOpacity={isEditMode && !device.isCurrentDevice ? 0.7 : 1}
			disabled={!isEditMode}
		>
			<View style={styles.deviceInfo}>
				<Text style={styles.deviceIcon}>{device.icon}</Text>
				<View style={styles.deviceDetails}>
					<Text style={[styles.deviceName, { color: app_theme.text }]}>{device.name}</Text>
					{device.isCurrentDevice && (
						<View style={styles.myDeviceBadge}>
							<Text style={styles.myDeviceText}>My Device</Text>
						</View>
					)}
				</View>
			</View>

			<View style={styles.rightSection}>
				{device.hasAvatars && <View style={styles.avatarGroup}></View>}
				{isEditMode && !device.isCurrentDevice && (
					<View
						style={[styles.checkbox, selectedDevices.includes(device.id) && styles.checkboxSelected]}
					>
						{selectedDevices.includes(device.id) && <Text style={styles.checkmark}>✓</Text>}
					</View>
				)}
			</View>
		</TouchableOpacity>
	);

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: app_theme.background }]}>
			{/* Header */}
			<BackIcon_Component
				title={"Active Sessions"}
				onPressFunc={() => {
					navigation.pop();
				}}
				{...elementProps("Profile_BackButton")}
			/>
			{/* <View style={styles.headerContainer}> */}
			<TouchableOpacity style={styles.editButton} onPress={handleEditToggle}>
				<Text style={styles.editButtonText}>{isEditMode ? "Cancel" : "Edit"}</Text>
			</TouchableOpacity>
			{/* </View> */}

			<ScrollView style={styles.content}>
				{/* Select All Section - only visible in edit mode */}
				{isEditMode && (
					<View style={styles.selectAllSection}>
						<TouchableOpacity onPress={handleSelectAll}>
							<Text style={styles.selectAllText}>
								{selectedDevices.length === removableDevices.length ? "Deselect All" : "Select All"}
							</Text>
						</TouchableOpacity>
						<Text style={styles.selectedCount}>Selected {selectedDevices.length}</Text>
					</View>
				)}

				{/* Mobile Devices */}
				{mobileDevices.length > 0 && (
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>MOBILE DEVICES</Text>
						{mobileDevices.map(renderDevice)}
					</View>
				)}

				{/* Desktop Devices */}
				{desktopDevices.length > 0 && (
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>DESKTOP DEVICES</Text>
						{desktopDevices.map(renderDevice)}
					</View>
				)}

				{/* Browser Sessions */}
				{browserSessions.length > 0 && (
					<View style={styles.section}>
						<Text style={styles.sectionTitle}>BROWSER SESSIONS</Text>
						{browserSessions.map(renderDevice)}
					</View>
				)}
			</ScrollView>

			{/* Remove Button - only visible when in edit mode and items selected */}
			{isEditMode && selectedDevices.length > 0 && (
				<View style={styles.footer}>
					<TouchableOpacity style={styles.removeButton} onPress={handleRemove} activeOpacity={0.8}>
						<Text style={styles.removeButtonText}>Remove ({selectedDevices.length})</Text>
					</TouchableOpacity>
				</View>
			)}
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
	editButton: {
		paddingHorizontal: 16,
		paddingVertical: 8,
	},
	editButtonText: {
		fontSize: 16,
		color: "#C9A97E",
		fontWeight: "600",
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
		marginBottom: 12,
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
		opacity: 0.6,
	},
	deviceInfo: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
	},
	deviceIcon: {
		fontSize: 20,
		marginRight: 12,
	},
	deviceDetails: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	deviceName: {
		fontSize: 15,
		color: "#333",
		fontWeight: "500",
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
		borderColor: "#D0D0D0",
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
		backgroundColor: "#F5F5F5",
	},
	removeButton: {
		backgroundColor: "#C9A97E",
		paddingVertical: 16,
		borderRadius: 8,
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
});

export default activesessions;
