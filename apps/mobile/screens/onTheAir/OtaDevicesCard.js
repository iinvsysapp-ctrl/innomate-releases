import React, { useEffect, useState, useCallback } from "react";
import {
	View,
	Text,
	StyleSheet,
	FlatList,
	TouchableOpacity,
	StatusBar,
	SafeAreaView,
	ActivityIndicator,
} from "react-native";
import { apiService, elementProps, KebabMenuIcon, useTheme } from "@packages/shared";
import DeviceSVG from "../../assets/Svg/DeviceSVG";
import HeaderComponent from "../../components/header_component";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import FirmwareUptoDateSVG from "../settingsModule/settingsAssets/FirmwareUptoDateSVG";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";

// ─── Static colors ────────────────────────────────────────────────────────────

const CREAM = "#F5F0E8";
const BORDER = "#E8E2D8";
const TEXT_PRIMARY = "#1C1C1C";
const TEXT_SECONDARY = "#8A8480";
const RED = "#E85C4A";
const GOLD = "#C9A35F";
const ORANGE = "#F59E0B";

const PAGE_LIMIT = 20;

// ─── Device Card ──────────────────────────────────────────────────────────────

const DeviceCard = ({ theme, device, isOffline }) => (
	<View
		style={[
			styles.deviceCard,
			{ backgroundColor: theme.colors.secondary, borderColor: theme.colors.cancelHover },
		]}
	>
		<View style={styles.deviceTop}>
			<View style={styles.deviceLeft}>
				<View style={styles.deviceIconBox}>
					<DeviceSVG />
				</View>
				<View style={styles.deviceInfo}>
					<Text style={[styles.deviceName, { color: theme.colors.textPrimary }]}>
						{device?.device_name ?? "Unknown Device"}
					</Text>
					<Text style={[styles.deviceLocation, { color: theme.colors.textSecondary }]}>
						{Array.isArray(device?.location_path)
							? device.location_path.map((l) => l.name).join(" › ")
							: device?.location_path ?? ""}
					</Text>
				</View>
			</View>
			{isOffline ? (
				<View style={styles.offlineBadge}>
					<Text style={styles.offlineBadgeText}>OFFLINE</Text>
				</View>
			) : (
				<View style={styles.failedBadge}>
					<Text style={styles.failedBadgeText}>FAILED</Text>
				</View>
			)}
		</View>
	</View>
);

// ─── List footer ──────────────────────────────────────────────────────────────

const ListFooter = ({ loadingMore, hasMore }) => {
	if (loadingMore) {
		return (
			<View style={styles.footerLoader}>
				<ActivityIndicator size="small" color={GOLD} />
			</View>
		);
	}
	// if (!hasMore) {
	// 	return (
	// 		<View style={styles.footerEnd}>
	// 			<Text style={styles.footerEndText}>No more devices</Text>
	// 		</View>
	// 	);
	// }
	return null;
};

// ─── Main Screen ──────────────────────────────────────────────────────────────

const OTADevicesCard = ({ route }) => {
	const { theme } = useTheme();
	const { status } = route.params || {};
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const userState = useSelector((state) => state.user_state);
	const bgColor = theme?.colors?.background || CREAM;

	const isOffline = status === "offline";
	const isFailed = status === "failed";

	const [devices, setDevices] = useState([]);
	const [page, setPage] = useState(1);
	const [totalCount, setTotalCount] = useState(0);
	const [initialLoading, setInitialLoading] = useState(true);
	const [loadingMore, setLoadingMore] = useState(false);
	const [retrying, setRetrying] = useState(false);
	const [error, setError] = useState(null);

	const hasMore = devices.length < totalCount;

	const userId = userState?.shareScreen?.isSharedScreen
		? userState?.shareScreen?.user_id
		: userState?.user_id;

	// ── Fetch a specific page ──────────────────────────────────────────────────
	const fetchPage = useCallback(
		async (pageNumber, replace = false) => {
			try {
				const url = isOffline
					? `v3/devices/offline-devices?page=${pageNumber}&limit=${PAGE_LIMIT}`
					: `v3/devices/ota-failed?page=${pageNumber}&limit=${PAGE_LIMIT}&product_id=5&user_id=${userId}`;

				const payload = { method: "get", url, data: "" };
				const response = await apiService(payload);

				if (response?.status >= 200 && response?.status <= 299) {
					const responseData = response?.data;
					const items = responseData?.data?.items ?? [];
					const total = responseData?.data?.total_count ?? responseData?.data?.total ?? 0;

					setTotalCount(total);
					setDevices((prev) => (replace ? items : [...prev, ...items]));
					setError(null);
				} else {
					setError("Failed to load devices. Please try again.");
				}
			} catch (err) {
				setError("Something went wrong. Please try again.");
			}
		},
		[isOffline, userId],
	);

	// ── Initial load ───────────────────────────────────────────────────────────
	useEffect(() => {
		const load = async () => {
			setInitialLoading(true);
			await fetchPage(1, true);
			setPage(1);
			setInitialLoading(false);
		};
		load();
	}, [fetchPage]);

	// ── Load next page ─────────────────────────────────────────────────────────
	const handleLoadMore = useCallback(async () => {
		if (loadingMore || !hasMore) return;
		setLoadingMore(true);
		const nextPage = page + 1;
		await fetchPage(nextPage, false);
		setPage(nextPage);
		setLoadingMore(false);
	}, [loadingMore, hasMore, page, fetchPage]);

	// ── Reload on error ────────────────────────────────────────────────────────
	const handleReload = useCallback(async () => {
		setInitialLoading(true);
		await fetchPage(1, true);
		setPage(1);
		setInitialLoading(false);
	}, [fetchPage]);

	// ── Retry OTA: navigate back and trigger Start OTA on previous screen ──────
	const handleRetryOTA = useCallback(async () => {
		setRetrying(true);
		try {
			const payload = {
				method: "post",
				url: `v3/devices/ota-start-all`,
				data: {},
			};
			await apiService(payload);
		} catch (_) {}
		setRetrying(false);
		navigation.goBack();
	}, [navigation]);

	// ─── Render ────────────────────────────────────────────────────────────────

	const renderItem = useCallback(
		({ item }) => <DeviceCard device={item} theme={theme} isOffline={isOffline} />,
		[isOffline],
	);

	const keyExtractor = useCallback(
		(item, index) => (item.device_id ? String(item.device_id) : String(index)),
		[],
	);

	const sectionTitle = isOffline
		? `Offline Devices${totalCount > 0 ? ` (${totalCount})` : ""}`
		: `Failed Devices${totalCount > 0 ? ` (${totalCount})` : ""}`;

	const emptyLabel = isOffline ? "No offline devices" : "No failed devices";

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
			<StatusBar barStyle="dark-content" backgroundColor={bgColor} />

			<HeaderComponent
				navigation={navigation}
				title={isOffline ? "Offline Devices" : "Failed Devices"}
				menuIcon={KebabMenuIcon}
				menuItems={[]}
			/>

			{initialLoading ? (
				<View style={styles.centerView}>
					<ActivityIndicator size="large" color={GOLD} />
				</View>
			) : error ? (
				<View style={styles.centerView}>
					<Text style={styles.errorText}>{error}</Text>
					<TouchableOpacity style={styles.reloadButton} onPress={handleReload} activeOpacity={0.8}>
						<Text style={styles.reloadButtonText}>Try Again</Text>
					</TouchableOpacity>
				</View>
			) : devices.length > 0 ? (
				<>
					<FlatList
						initialNumToRender={10}
						maxToRenderPerBatch={10}
						windowSize={11}
						data={devices}
						keyExtractor={keyExtractor}
						renderItem={renderItem}
						contentContainerStyle={styles.listContent}
						showsVerticalScrollIndicator={false}
						onEndReached={handleLoadMore}
						onEndReachedThreshold={0.4}
						ListHeaderComponent={
							<Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
								{sectionTitle}
							</Text>
						}
						ListFooterComponent={<ListFooter loadingMore={loadingMore} hasMore={hasMore} />}
					/>

					{/* Retry OTA button — only for failed devices */}
					{isFailed && (
						<View style={[styles.ctaWrapper, { backgroundColor: bgColor }]}>
							<TouchableOpacity
								style={[styles.ctaButton, retrying && styles.ctaButtonBusy]}
								activeOpacity={0.88}
								onPress={handleRetryOTA}
								disabled={retrying}
							>
								{retrying ? (
									<ActivityIndicator size="small" color="#fff" />
								) : (
									<Text style={styles.ctaText}>Retry OTA</Text>
								)}
							</TouchableOpacity>
						</View>
					)}
				</>
			) : (
				<View style={styles.centerView} {...elementProps("Firmware_UpToDateView")}>
					<FirmwareUptoDateSVG />
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(isTablet ? 18 : 14),
							textAlign: "center",
							color: theme.colors.textSecondary,
							marginTop: 12,
						}}
						{...elementProps("Firmware_UpToDateText")}
					>
						{emptyLabel}
					</Text>
				</View>
			)}
		</SafeAreaView>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	safeArea: { flex: 1 },

	centerView: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },

	listContent: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 },

	sectionTitle: {
		fontSize: 18,
		fontWeight: "700",
		marginTop: 4,
		marginBottom: 12,
	},

	// ── Device card ──
	deviceCard: {
		borderRadius: 16,
		padding: 16,
		paddingVertical: 20,
		borderWidth: 1,
		marginBottom: 12,
	},
	deviceTop: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	deviceLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
	deviceIconBox: {
		width: 44,
		height: 44,
		borderRadius: 12,
		backgroundColor: "#FFF8EE",
		justifyContent: "center",
		alignItems: "center",
		// borderWidth: 1,
		// borderColor: "#EED9B8",
	},
	deviceInfo: { flex: 1 },
	deviceName: { fontSize: 15, fontWeight: "700", color: TEXT_PRIMARY },
	deviceLocation: { fontSize: 12, color: TEXT_SECONDARY, marginTop: 2 },

	// ── Badges ──
	failedBadge: {
		borderWidth: 1.5,
		borderColor: RED,
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 3,
	},
	failedBadgeText: { fontSize: 11, color: RED, fontWeight: "700", letterSpacing: 0.5 },
	offlineBadge: {
		borderWidth: 1.5,
		borderColor: ORANGE,
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 3,
	},
	offlineBadgeText: { fontSize: 11, color: ORANGE, fontWeight: "700", letterSpacing: 0.5 },

	// ── Footer ──
	footerLoader: { paddingVertical: 20, alignItems: "center" },
	footerEnd: { paddingVertical: 16, alignItems: "center" },
	footerEndText: { fontSize: 13, color: TEXT_SECONDARY },

	// ── Error state ──
	errorText: { fontSize: 14, color: RED, textAlign: "center", marginBottom: 16 },
	reloadButton: {
		borderWidth: 1.5,
		borderColor: GOLD,
		borderRadius: 50,
		paddingHorizontal: 28,
		paddingVertical: 10,
	},
	reloadButtonText: { fontSize: 14, fontWeight: "600", color: GOLD },

	// ── Retry OTA CTA ──
	ctaWrapper: { paddingHorizontal: 16, paddingVertical: 12 },
	ctaButton: {
		backgroundColor: GOLD,
		borderRadius: 50,
		paddingVertical: 18,
		alignItems: "center",
		shadowColor: GOLD,
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.35,
		shadowRadius: 10,
		elevation: 6,
	},
	ctaButtonBusy: { opacity: 0.7 },
	ctaText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.3 },
});

export default OTADevicesCard;
