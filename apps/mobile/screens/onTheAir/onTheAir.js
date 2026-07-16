import {
	apiService,
	appEventEmitter,
	elementProps,
	KebabMenuIcon,
	NetworkErrorScreen,
	socketioEmit_Events,
	useTheme,
} from "@packages/shared";
import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	StatusBar,
	SafeAreaView,
} from "react-native";
import { useSelector } from "react-redux";
import FirmwareDownloadSVG from "../../assets/Svg/FirmwareDownloadSVG";
import { useNavigation } from "@react-navigation/native";
import HeaderComponent from "../../components/header_component";
import WifiConnectSVG from "../../Application_Configuration_Modules/commonAssets/svg/WifiConnectSVG";
import WifiDisconnectSVG from "../../Application_Configuration_Modules/commonAssets/svg/WifiDisconnectSVG";
import ArrowCircleSVG from "../../Application_Configuration_Modules/commonAssets/svg/ArrowCircleSVG";
import FirmwareUptoDateSVG from "../settingsModule/settingsAssets/FirmwareUptoDateSVG";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";

// ─── Static Colors ────────────────────────────────────────────────────────────

const CREAM = "#F5F0E8";
const CARD_BG = "#FFFFFF";
const BORDER = "#E8E2D8";
const TEXT_PRIMARY = "#1C1C1C";
const TEXT_SECONDARY = "#8A8480";
const GREEN = "#4CAF50";
const RED = "#D92D20";
const GOLD = "#C9A35F";
const BLUE = "#2E96FD";

// ─── Firmware Banner ──────────────────────────────────────────────────────────

const FirmwareBanner = () => (
	<TouchableOpacity style={styles.firmwareBanner} activeOpacity={0.85}>
		<View style={styles.firmwareBannerLeft}>
			<View style={styles.firmwareIconBox}>
				<FirmwareDownloadSVG />
			</View>
			<View>
				<Text style={styles.firmwareBannerTitle}>Firmware available</Text>
				<Text style={styles.firmwareBannerSub}>
					Stability improvements and new security patches.
				</Text>
			</View>
		</View>
		<View style={styles.newBadge}>
			<Text style={styles.newBadgeText}>New</Text>
		</View>
	</TouchableOpacity>
);

// ─── Device Connectivity Card ─────────────────────────────────────────────────

const ConnectivitySection = ({
	theme,
	refreshLoader,
	online,
	offline,
	onRefresh,
	onPress,
}) => (
	<View style={[styles.connectivityCard, { backgroundColor: theme.colors.secondary }]}>
		<View style={styles.connectivityCardHeader}>
			<Text style={[styles.connectivityCardTitle, { color: theme.colors.textPrimary }]}>
				DEVICE CONNECTIVITY
			</Text>
			<TouchableOpacity
				style={[styles.refreshBtn, { backgroundColor: theme.colors.activeCard }]}
				activeOpacity={0.7}
				onPress={onRefresh}
			>
				{refreshLoader ? (
					<Text style={styles.refreshText}>Refreshing ...</Text>
				) : (
					<Text style={styles.refreshText}>Tap to refresh</Text>
				)}
			</TouchableOpacity>
		</View>
		{/* <View style={styles.connectivityDivider} /> */}
		<View style={styles.connectivityRow}>
			{/* Online */}
			<View style={styles.connectivityItem}>
				<View style={styles.connectivityIconBox}>
					{/* WiFi icon */}
					<WifiConnectSVG color={theme.colors.greenLight} />
					{/* <Text style={[styles.connectivityIcon, { color: GREEN }]}>wifi</Text> */}
				</View>
				<View style={styles.connectivityTextBlock}>
					<Text style={[styles.connectivityCount, { color: GREEN }]}>{online}</Text>
					<Text style={[styles.connectivityItemLabel, { color: theme.colors.textSecondary }]}>
						Active Devices
					</Text>
					<Text style={[styles.connectivityStatus, { color: GREEN }]}>Online</Text>
				</View>
			</View>

			<View
				style={[
					styles.connectivityVerticalDivider,
					{ backgroundColor: theme.colors.textSecondary },
				]}
			/>

			{/* Offline */}
			<TouchableOpacity onPress={onPress} style={styles.connectivityItem} activeOpacity={0.7}>
				<View style={styles.connectivityIconBox}>
					{/* No-wifi icon */}
					<WifiDisconnectSVG color={theme.colors.redSubtleBg} />
					{/* <Text style={[styles.connectivityIcon, { color: RED }]}>wifi_off</Text> */}
				</View>
				<View style={styles.connectivityTextBlock}>
					<Text style={[styles.connectivityCount, { color: RED }]}>{offline}</Text>
					<Text style={[styles.connectivityItemLabel, { color: theme.colors.textSecondary }]}>
						Disconnected
					</Text>
					<View style={styles.connectivityOfflineRow}>
						<Text style={[styles.connectivityStatus, { color: RED }]}>Offline</Text>
						<ArrowCircleSVG width={22} height={22} color={theme.colors.redSubtleBg} Circle={true} />
						{/* <Text style={[styles.connectivityArrow, { color: RED }]}> ›</Text> */}
					</View>
				</View>
			</TouchableOpacity>
		</View>
	</View>
);

// ─── OTA Status Header ────────────────────────────────────────────────────────

const OTAStatusHeader = ({ theme }) => (
	<View style={styles.otaStatusHeader}>
		<Text style={[styles.otaStatusHeaderTitle, { color: theme.colors.textPrimary }]}>
			OTA STATUS
		</Text>
		<View style={[styles.liveBadgeRow, { backgroundColor: theme.colors.greenLight }]}>
			<View style={[styles.liveDot, { backgroundColor: theme.colors.green }]} />
			<Text style={[styles.liveText, { color: theme.colors.green }]}>LIVE</Text>
		</View>
	</View>
);

// ─── Available For Update Card ────────────────────────────────────────────────

const AvailableForUpdateCard = ({ theme, count }) => (
	<View
		style={[
			styles.availableCard,
			{ backgroundColor: theme.colors.secondary, borderColor: theme.colors.greenLight },
		]}
	>
		<Text style={[styles.availableCardLabel, { color: theme.colors.textPrimary }]}>
			AVAILABLE FOR UPDATE
		</Text>
		<Text style={[styles.availableCardCount, { color: theme.colors.green }]}>{count}</Text>
		<Text style={[styles.availableCardSub, { color: theme.colors.textSecondary }]}>
			Devices available right now
		</Text>
	</View>
);

// ─── OTA Stat Card ────────────────────────────────────────────────────────────

const OTACard = ({ theme, value, label, valueColor, sub, onPress, tappable }) => (
	<TouchableOpacity
		style={[
			styles.otaCard,
			{ backgroundColor: theme.colors.secondary, borderColor: theme.colors.primaryActive },
		]}
		activeOpacity={tappable ? 0.75 : 1}
		onPress={onPress}
		disabled={!tappable}
	>
		<Text style={[styles.otaValue, { color: valueColor }]}>{value}</Text>
		<Text style={[styles.otaLabel, { color: valueColor }]}>{label}</Text>
		{tappable ? (
			<View style={styles.otaTappableRow}>
				<Text style={styles.otaSubTappable}>{sub}</Text>
				<ArrowCircleSVG color={theme.colors.redSubtleBg} Circle={true} />
			</View>
		) : (
			<Text style={[styles.otaSub, { color: theme.colors.textSecondary }]}>{sub}</Text>
		)}
	</TouchableOpacity>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const OnTheAir = () => {
	const { theme } = useTheme();
	const bgColor = theme?.colors?.background || CREAM;
	const navigation = useNavigation();

	const [connectivityStatus, setConnectivityStatus] = useState({
		total: 0,
		online: 0,
		offline: 0,
	});
	const userState = useSelector((state) => state.user_state);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const [ota, setOta] = useState({ pending: 0, updating: 0, success: 0, failed: 0, total: 0 });

	const [starting, setStarting] = useState(false);
	const [refreshLoader, setRefreshLoader] = useState(false);
	const [skeletonLoader, setSkeletonLoader] = useState(false);
	const [networkError, setNetworkError] = useState(null);

	const handleStartOTA = async () => {
		setStarting(true);
		const payload = {
			method: "post",
			url: `v3/devices/ota-start-all`,
			data: {},
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			getCountListAPI();
			setStarting(false);
			console.log(JSON.stringify(response.data));
		} else {
			setStarting(false);
		}
	};

	const getCountListAPI = async () => {
		try {
			setSkeletonLoader(true);
			setNetworkError(null);
			setRefreshLoader(true);
			const payload = {
				method: "get",
				url: `v3/devices/ota-old-firmware/connectivity?user_id=${
					userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id
				}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				console.log(JSON.stringify(response.data));
				const responseData = response?.data;
				setConnectivityStatus({
					total: responseData?.data?.old_firmware_count,
					online: responseData?.data?.connected_count,
					offline: responseData?.data?.disconnected_count,
				});
			}
		} catch (e) {
			setNetworkError(e);
		} finally {
			setSkeletonLoader(false);
			setRefreshLoader(false);
		}
	};

	const emitActionFirmwareStatus = (emitAction) => {
		if (emitAction) {
			socketioEmit_Events(
				{
					user_id: userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id,
				},
				"10",
			);
		} else {
			socketioEmit_Events(
				{
					user_id: userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id,
				},
				"11",
			);
		}
	};

	const firmwareStatus = (data) => {
		console.log(JSON.stringify(data), "firmwareStatus===========>");
		setOta({
			pending: data?.ota?.pending,
			updating: data?.ota?.flashing,
			success: data?.ota?.success,
			failed: data?.ota?.failed,
			total: data?.old_firmware?.total,
		});
	};

	useEffect(() => {
		getCountListAPI();
		emitActionFirmwareStatus(true);
		appEventEmitter.on("ota_fleet_progress", firmwareStatus);
		return () => {
			emitActionFirmwareStatus(false);
			appEventEmitter.off("ota_fleet_progress", firmwareStatus);
		};
	}, []);

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: bgColor }]}>
			<StatusBar barStyle="dark-content" backgroundColor={bgColor} />
			{skeletonLoader ? (
				<SkeletonLoader type={"ota"} />
			) : (
				<NetworkErrorScreen
					loading={skeletonLoader}
					error={networkError}
					onRetry={() => getCountListAPI()}
					theme={theme}
				>
					<HeaderComponent
						navigation={navigation}
						title={"Firmware Update"}
						menuIcon={KebabMenuIcon}
						menuItems={[]}
					/>

					{ota.total > 0 ? (
						<>
							<ScrollView
								style={styles.scroll}
								contentContainerStyle={styles.scrollContent}
								showsVerticalScrollIndicator={false}
							>
								{/* Firmware Banner */}
								<FirmwareBanner />

								{/* Device Connectivity */}
								<ConnectivitySection
									theme={theme}
									refreshLoader={refreshLoader}
									online={connectivityStatus.online}
									offline={connectivityStatus.offline}
									onRefresh={getCountListAPI}
									onPress={() => navigation.navigate("OTADevicesCard", { status: "offline" })}
								/>

								{/* OTA Status Header */}
								<OTAStatusHeader theme={theme} />

								{/* Available for Update */}
								<AvailableForUpdateCard theme={theme} count={ota.total} />

								{/* OTA Grid */}
								<View style={styles.otaGrid}>
									<OTACard
										theme={theme}
										value={ota.pending}
										label="PENDING"
										valueColor={GOLD}
										sub="Queued to flash"
									/>
									<OTACard
										theme={theme}
										value={ota.updating}
										label="UPDATING"
										valueColor={BLUE}
										sub="In progress now"
									/>
									<OTACard
										theme={theme}
										value={ota.success}
										label="SUCCESS"
										valueColor={GREEN}
										sub="Devices Updated"
									/>
									<OTACard
										theme={theme}
										value={ota.failed}
										label="FAILED"
										valueColor={RED}
										sub="Tap to view"
										tappable
										onPress={() => navigation.navigate("OTADevicesCard", { status: "failed" })}
									/>
								</View>
							</ScrollView>
							{(ota.pending == 0 || ota.updating == 0) && (
								<View style={[styles.ctaWrapper, { backgroundColor: bgColor }]}>
									<TouchableOpacity
										style={[
											styles.ctaButton,
											starting && styles.ctaButtonActive,
											{ opacity: connectivityStatus.online ? 1 : 0.5 },
										]}
										activeOpacity={0.88}
										onPress={handleStartOTA}
										disabled={!connectivityStatus.online}
									>
										<Text style={styles.ctaText}>
											{starting ? "Updating Firmware..." : "Update Firmware"}
										</Text>
									</TouchableOpacity>
								</View>
							)}
						</>
					) : (
						<View
							style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
							{...elementProps("Firmware_UpToDateView")}
						>
							<FirmwareUptoDateSVG />
							<Text
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 18 : 14),
									textAlign: "center",
									color: theme.colors.textSecondary,
								}}
								{...elementProps("Firmware_UpToDateText")}
							>
								Your device is up to date.
							</Text>
							<Text
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 18 : 14),
									textAlign: "center",
									color: theme.colors.textSecondary,
								}}
								{...elementProps("Firmware_UpToDateText")}
							>
								Check again later for new firmware improvements.
							</Text>
						</View>
					)}
				</NetworkErrorScreen>
			)}
		</SafeAreaView>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	scroll: { flex: 1 },
	scrollContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 14 },

	// ── Firmware Banner ──
	firmwareBanner: {
		borderRadius: 30,
		borderWidth: 1.5,
		borderColor: "#C9A35F",
		padding: 16,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 4,
	},
	firmwareBannerLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
	firmwareIconBox: {
		width: 40,
		height: 40,
		borderRadius: 10,
		justifyContent: "center",
		alignItems: "center",
	},
	firmwareBannerTitle: { fontSize: 15, fontWeight: "700", color: GOLD, marginBottom: 2 },
	firmwareBannerSub: { fontSize: 12, color: GOLD, maxWidth: 200 },
	newBadge: {
		borderWidth: 1.5,
		borderColor: GOLD,
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 3,
	},
	newBadgeText: { fontSize: 11, color: GOLD, fontWeight: "600" },

	// ── Device Connectivity Card ──
	connectivityCard: {
		backgroundColor: CARD_BG,
		borderRadius: 24,
		// borderWidth: 1,
		// borderColor: BORDER,
		overflow: "hidden",
	},
	connectivityCardHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: 14,
		paddingBottom: 10,
	},
	connectivityCardTitle: {
		fontSize: 14,
		fontWeight: "700",
		color: "#1C1C1E",
		letterSpacing: 0.8,
	},
	refreshBtn: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 20,
		paddingHorizontal: 12,
		paddingVertical: 8,
		gap: 4,
	},
	refreshIcon: { fontSize: 13, color: GOLD },
	refreshText: { fontSize: 11, color: GOLD, fontWeight: "600" },
	connectivityDivider: { height: 1, backgroundColor: BORDER },
	connectivityRow: { flexDirection: "row" },
	connectivityItem: {
		flex: 1,
		flexDirection: "row",
		// alignItems: "center",
		padding: 16,
		gap: 12,
		// backgroundColor: "red",
	},
	connectivityVerticalDivider: { width: 1, marginVertical: 12 },
	connectivityIconBox: {
		width: 50,
		height: 50,
		borderRadius: 24,
		justifyContent: "center",
		alignItems: "center",
	},
	connectivityIcon: { fontSize: 10, fontWeight: "800", letterSpacing: -0.5 },
	connectivityTextBlock: { flex: 1 },
	connectivityCount: { fontSize: 28, fontWeight: "800", lineHeight: 32 },
	connectivityItemLabel: { fontSize: 11, color: TEXT_SECONDARY, marginTop: 1 },
	connectivityStatus: { fontSize: 12, fontWeight: "700", marginTop: 1 },
	connectivityOfflineRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	connectivityArrow: { fontSize: 16, fontWeight: "700" },

	// ── OTA Status Header ──
	otaStatusHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 4,
	},
	otaStatusHeaderTitle: {
		fontSize: 13,
		fontWeight: "800",
		letterSpacing: 0.8,
	},
	liveBadgeRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		padding: 5,
		paddingHorizontal: 10,
		borderRadius: 10,
	},
	liveDot: { width: 8, height: 8, borderRadius: 4 },
	liveText: { fontSize: 12, fontWeight: "800", letterSpacing: 0.5 },

	// ── Available for Update ──
	availableCard: {
		borderRadius: 24,
		padding: 16,
		borderWidth: 1,
	},
	availableCardLabel: {
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 0.8,
		marginBottom: 6,
	},
	availableCardCount: { fontSize: 36, fontWeight: "800", marginBottom: 4 },
	availableCardSub: { fontSize: 12 },

	// ── OTA Grid ──
	otaGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "space-around" },
	otaCard: {
		width: "48%",
		borderRadius: 24,
		padding: 16,
		borderWidth: 1,
	},
	otaValue: { fontSize: 28, fontWeight: "800", marginBottom: 2 },
	otaLabel: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, marginBottom: 6 },
	otaSub: { fontSize: 12 },
	otaTappableRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	otaSubTappable: { fontSize: 12, color: RED, fontWeight: "600" },
	otaArrowCircle: {
		width: 26,
		height: 26,
		borderRadius: 13,
		borderWidth: 1.5,
		borderColor: RED,
		justifyContent: "center",
		alignItems: "center",
	},
	otaArrowIcon: { fontSize: 16, color: RED, lineHeight: 20 },

	// ── CTA ──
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
	ctaButtonActive: { backgroundColor: "#A86E28" },
	ctaText: { fontSize: 16, fontWeight: "700", color: "#FFFFFF", letterSpacing: 0.3 },
});

export default OnTheAir;
