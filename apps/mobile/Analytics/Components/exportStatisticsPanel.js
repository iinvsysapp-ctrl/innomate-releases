import React, { useCallback, useMemo, useRef, useState } from "react";
import {
	Animated,
	Dimensions,
	FlatList,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useTheme } from "@innomate/theme";
import DatePickerInput from "./datePickerInput";
import { getDurationLabel, getDeviceBadge, toYMD } from "./exportStatisticsUtilss";
import StatisticsTabSelector from "./statisticsTabSelector";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";
import { ViewAllDrawer } from "../../components/user-share/SelectedDevicesPanel";
import { ENERGY, elementProps, getDayEndEpoch } from "@packages/shared";
import { RootSiblingParent } from "react-native-root-siblings";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// ─── Device Badge Row ─────────────────────────────────────────────────────────
function DeviceBadgeRow({ device, onRemove, theme }) {
	return (
		<View style={styles.deviceRowOuter}>
			<View style={[styles.deviceRowInner, { backgroundColor: theme.colors.primaryLight }]}>
				<View style={[styles.deviceAvatar, { backgroundColor: theme.colors.primaryBrand }]}>
					<Text style={styles.deviceAvatarText}>{getDeviceBadge(device)}</Text>
				</View>
				<View style={styles.deviceTextBlock}>
					<Text numberOfLines={1} style={[styles.deviceName, { color: theme.colors.textPrimary }]}>
						{device.name}
					</Text>
					<Text numberOfLines={1} style={[styles.deviceSub, { color: theme.colors.textSecondary }]}>
						{device.breadcrumb || device.type}
					</Text>
				</View>
				<TouchableOpacity
					{...elementProps("ExportStatisticsPanel_Button1")}
					onPress={() => onRemove?.(device)}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={styles.removeBtn}
				>
					<Text style={[styles.removeX, { color: theme.colors.textPrimary }]}>✕</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ExportStatisticsPanel({
	selectedDevices = [],
	onRemove,
	onDownload, // (formData) => void  — parent owns API + file save
	downloading = false,
	onCancel,
	downloadTabs = [],
	isMobileSheet = false,
	deviceTimeZone,
}) {
	const { theme } = useTheme();
	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const textSecondary = theme?.colors?.textSecondary || "#78716c";
	const card1 = theme?.colors?.card1 || "#fff";
	const card2 = theme?.colors?.card2 || "#f9fafb";
	const dividerColor = theme?.colors?.divider1 || "#e7e5e4";
	const btnRadius = theme?.buttons?.borderRadius || 999;

	// ── Local form state ──────────────────────────────────────────────────────
	const [activeTab, setActiveTab] = useState(downloadTabs[0]?.key || ENERGY);
	const [intervalMode, setIntervalMode] = useState("day"); // "day" | "month"
	const [fromDate, setFromDate] = useState(null);
	const [toDate, setToDate] = useState(null);
	const [showAllDevices, setShowAllDevices] = useState(false);
	const scrollRef = useRef(null);
	const fromRowRef = useRef(null);
	const toRowRef = useRef(null);

	const scrollFieldIntoView = useCallback((rowRef, deficit) => {
		if (!rowRef.current || !scrollRef.current) return;

		rowRef.current.measureLayout(
			scrollRef.current.getInnerViewNode(),
			(x, y) => {
				const target = y - 12 + deficit;
				scrollRef.current.scrollTo({ y: Math.max(0, target), animated: true });
			},
			() => {},
		);
	}, []);

	// Duration badge animation
	const durationAnim = useRef(new Animated.Value(0)).current;
	const durationHeightAnim = useRef(new Animated.Value(0)).current;

	const durationLabel = useMemo(
		() => getDurationLabel(fromDate, toDate, intervalMode),
		[fromDate, toDate, intervalMode],
	);

	React.useEffect(() => {
		Animated.parallel([
			Animated.timing(durationAnim, {
				toValue: durationLabel ? 1 : 0,
				duration: 200,
				useNativeDriver: true,
			}),
			Animated.timing(durationHeightAnim, {
				toValue: durationLabel ? 1 : 0,
				duration: 200,
				useNativeDriver: false,
			}),
		]).start();
	}, [durationLabel]);

	// ── Interval mode change ──────────────────────────────────────────────────
	const handleIntervalMode = useCallback((mode) => {
		setIntervalMode(mode);
		setFromDate(null);
		setToDate(null);
	}, []);

	// ── Download readiness ────────────────────────────────────────────────────
	const isReady = selectedDevices.length > 0 && fromDate && toDate;

	// ── Submit ────────────────────────────────────────────────────────────────
	const handleDownload = useCallback(() => {
		if (!isReady || downloading) return;

		let resolvedFrom = fromDate;
		let resolvedTo = toDate;

		if (intervalMode == "month") {
			resolvedFrom = new Date(fromDate.getFullYear(), fromDate.getMonth(), 1);

			const lastDayOfMonth = new Date(toDate.getFullYear(), toDate.getMonth() + 1, 0);
			const today = getDayEndEpoch(Date.now(), deviceTimeZone?.timezone);
			// Cap to today if the selected to-month is the current month
			resolvedTo = lastDayOfMonth > today ? today : lastDayOfMonth;
		}

		onDownload?.({
			from_formatted: toYMD(resolvedFrom),
			to_formatted: toYMD(resolvedTo),
			export_for: activeTab,
			interval: intervalMode,
		});
	}, [isReady, downloading, onDownload, fromDate, toDate, activeTab, intervalMode]);
	// ─── Render ───────────────────────────────────────────────────────────────
	return (
		<View
			style={[
				styles.panel,
				isMobileSheet ? styles.panelSheet : styles.panelDesktop,
				{ backgroundColor: card1, borderColor: dividerColor },
			]}
		>
			<RootSiblingParent>
				{/* ── Header ── */}
				<View style={styles.header}>
					<Text style={[styles.headerTitle, { color: textPrimary }]}>Report Configuration</Text>
					<View style={styles.badgeWrap}>
						<Text
							style={[
								styles.badgeText,
								{ color: primaryBrand, backgroundColor: theme.colors.primaryLight },
							]}
						>
							{selectedDevices.length} Devices Selected
						</Text>
					</View>
				</View>

				<View style={[styles.divider, { backgroundColor: dividerColor }]} />

				{/* ── Scrollable Body ── */}
				<ScrollView
					ref={scrollRef}
					style={styles.scrollBody}
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					nestedScrollEnabled
				>
					{/* ── Statistics Tab (Energy / Water) ── */}
					{downloadTabs.length > 0 && (
						<View style={styles.section}>
							<StatisticsTabSelector
								tabs={[downloadTabs[0]]}
								activeTab={activeTab}
								onTabChange={setActiveTab}
								theme={theme}
							/>
						</View>
					)}

					{/* ── Selected Devices ── */}
					<View style={styles.section}>
						<View style={styles.sectionRow}>
							<Text style={[styles.sectionLabel, { color: textPrimary }]}>
								Selected Devices ({selectedDevices.length})
							</Text>
							{selectedDevices.length > 0 && (
								<TouchableOpacity
									{...elementProps("ExportStatisticsPanel_Button2")}
									onPress={() => setShowAllDevices(true)}
								>
									<Text style={[styles.viewAllLink, { color: primaryBrand }]}>View All</Text>
								</TouchableOpacity>
							)}
						</View>

						<View style={[styles.deviceListCard, { borderColor: dividerColor }]}>
							{selectedDevices.length === 0 ? (
								<Text style={[styles.emptyText, { color: textSecondary }]}>
									No devices selected yet.
								</Text>
							) : (
								<ScrollView
									nestedScrollEnabled
									showsVerticalScrollIndicator={false}
									style={{ maxHeight: 176, backgroundColor: theme.colors.divider1 }}
								>
									{selectedDevices.map((device) => (
										<DeviceBadgeRow key={device._id} device={device} onRemove={onRemove} theme={theme} />
									))}
								</ScrollView>
							)}
						</View>
					</View>

					{/* ── Select Interval ── */}
					<View style={styles.section}>
						<Text style={[styles.sectionLabel, { color: textPrimary }]}>Select Interval</Text>

						{/* Day / Month pill toggle */}
						<View style={[styles.pillToggle, { backgroundColor: card2 }]}>
							{["day", "month"].map((mode) => {
								const isActive = intervalMode === mode;
								return (
									<TouchableOpacity
										{...elementProps("ExportStatisticsPanel_Button3")}
										key={mode}
										onPress={() => handleIntervalMode(mode)}
										activeOpacity={0.8}
										style={[
											styles.pillTab,
											isActive && {
												backgroundColor: primaryBrand,
												shadowColor: primaryBrand,
												shadowOpacity: 0.25,
												shadowRadius: 4,
												shadowOffset: { width: 0, height: 2 },
												elevation: 2,
											},
										]}
									>
										<Text style={[styles.pillTabText, { color: isActive ? "#fff" : textSecondary }]}>
											{mode === "day" ? "By Day" : "By Month"}
										</Text>
									</TouchableOpacity>
								);
							})}
						</View>

						{/* ── From / To date pickers ── */}
						<View style={styles.datePickerBlock}>
							{/* From */}
							<View ref={fromRowRef} style={styles.datePickerRow}>
								<Text style={[styles.dateLabel, { color: textPrimary }]}>From</Text>
								<DatePickerInput
									value={fromDate}
									onChange={(d) => {
										setFromDate(d);
										if (toDate && d > toDate) setToDate(null);
									}}
									onOpen={(deficit) => scrollFieldIntoView(fromRowRef, deficit)}
									placeholder={intervalMode === "month" ? "Start month" : "Start date"}
									intervalMode={intervalMode}
									minDate={
										deviceTimeZone?.installationEpoch
											? new Date(deviceTimeZone.installationEpoch)
											: undefined
									}
									maxDate={
										new Date(
											new Date().toLocaleDateString("en-CA", { timeZone: deviceTimeZone?.timezone }),
										)
									}
									theme={theme}
								/>
							</View>

							{/* Connecting line */}
							<View style={styles.dateConnector}>
								<View style={styles.dateConnectorLine} />
							</View>

							{/* To */}
							<View ref={toRowRef} style={styles.datePickerRow}>
								<Text style={[styles.dateLabel, { color: textPrimary }]}>To</Text>
								<DatePickerInput
									value={toDate}
									onChange={setToDate}
									onOpen={(deficit) => scrollFieldIntoView(toRowRef, deficit)}
									placeholder={intervalMode === "month" ? "End month" : "End date"}
									intervalMode={intervalMode}
									minDate={fromDate || undefined}
									maxDate={
										new Date(
											new Date().toLocaleDateString("en-CA", { timeZone: deviceTimeZone?.timezone }),
										)
									}
									theme={theme}
								/>
							</View>
						</View>

						{/* ── Duration summary badge (animated) ── */}
						<Animated.View
							style={[
								styles.durationBadgeWrap,
								{
									opacity: durationAnim,
									// maxHeight: durationHeightAnim.interpolate({
									// 	inputRange: [0, 1],
									// 	outputRange: [0, 48],
									// }),
									overflow: "hidden",
									marginTop: durationLabel ? 10 : 0,
								},
							]}
						>
							<View style={[styles.durationBadge, { backgroundColor: theme.colors.primaryLight }]}>
								<Text style={[styles.durationText, { color: primaryBrand }]}>{durationLabel}</Text>
								<TouchableOpacity
									{...elementProps("ExportStatisticsPanel_Button4")}
									onPress={() => {
										setFromDate(null);
										setToDate(null);
									}}
									hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
								>
									<Text style={[styles.removeX, { color: primaryBrand, fontSize: 11 }]}>✕</Text>
								</TouchableOpacity>
							</View>
						</Animated.View>
					</View>

					{/* ── File Format ── */}
					<View style={[styles.section, { marginBottom: 40 }]}>
						<Text style={[styles.sectionLabel, { color: textPrimary }]}>File Format</Text>
						<View
							style={[styles.fileFormatCard, { backgroundColor: card2, borderColor: dividerColor }]}
						>
							<View style={styles.fileFormatLeft}>
								<View style={styles.xlsBadge}>
									<Text style={styles.xlsBadgeText}>XLS</Text>
								</View>
								<Text style={[styles.fileFormatText, { color: textPrimary }]}>Excel (.xlsx)</Text>
							</View>
							{/* Radio - always selected */}
							<View style={[styles.radioOuter, { borderColor: primaryBrand }]}>
								<View style={[styles.radioInner, { backgroundColor: primaryBrand }]} />
							</View>
						</View>
					</View>
				</ScrollView>

				{/* ── Footer ── */}
				<View style={[styles.divider, { backgroundColor: dividerColor }]} />
				<View style={[styles.footer, isMobileSheet && styles.footerMobile]}>
					{/* Cancel (always shown on mobile sheet) */}
					{isMobileSheet && (
						<TouchableOpacity
							{...elementProps("ExportStatisticsPanel_Cancel_Button")}
							onPress={onCancel}
							disabled={downloading}
							style={[
								styles.cancelBtn,
								{ borderColor: dividerColor, borderRadius: btnRadius, opacity: downloading ? 0.5 : 1 },
							]}
						>
							<Text style={[styles.cancelBtnText, { color: textPrimary }]}>Cancel</Text>
						</TouchableOpacity>
					)}

					{/* Download */}
					<TouchableOpacity
						{...elementProps("ExportStatisticsPanel_Download_Button")}
						onPress={handleDownload}
						disabled={!isReady || downloading}
						activeOpacity={isReady && !downloading ? 0.85 : 1}
						style={[
							styles.downloadBtn,
							{
								backgroundColor: isReady ? primaryBrand : "#e7e5e4",
								borderRadius: btnRadius,
								opacity: downloading ? 0.7 : 1,
								flex: isMobileSheet ? 1 : undefined,
							},
						]}
					>
						{downloading && <DownloadSpinner color={isReady ? "#fff" : "#a8a29e"} />}
						<Text style={[styles.downloadBtnText, { color: isReady ? "#fff" : "#a8a29e" }]}>
							{downloading ? "Downloading…" : "Download"}
						</Text>
					</TouchableOpacity>
				</View>

				{/* ── View All Modal ── */}
				<ViewAllDrawer
					visible={showAllDevices}
					onClose={() => setShowAllDevices(false)}
					selectedDevices={selectedDevices}
					onRemove={onRemove}
					primaryBrand={primaryBrand}
					textPrimary={textPrimary}
					textSecondary={textSecondary}
					card2={card2}
					theme={theme}
				/>
			</RootSiblingParent>
		</View>
	);
}

// ─── Spinning indicator (no external lib) ─────────────────────────────────────
function DownloadSpinner({ color = "#fff" }) {
	const rotation = useRef(new Animated.Value(0)).current;
	React.useEffect(() => {
		Animated.loop(
			Animated.timing(rotation, {
				toValue: 1,
				duration: 700,
				useNativeDriver: true,
			}),
		).start();
	}, []);

	const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

	return (
		<Animated.View style={{ transform: [{ rotate: spin }], marginRight: 6 }}>
			<Text style={{ fontSize: 13, color }}>◌</Text>
		</Animated.View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	panel: {
		flex: 1,
		overflow: "hidden",
	},
	panelDesktop: {
		borderRadius: BORDER_RADIUS.md,
		borderWidth: 1,
	},
	panelSheet: {
		// No extra border for sheet mode — already inside the Viewdevices modal
	},

	// ── Header ─────────────────────────────────────────────────────────────────
	header: {
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 14,
	},
	headerTitle: {
		fontSize: rfFromPx(22),
		fontFamily: FONT_FAMILY_BOLD,
	},
	badgeWrap: {
		marginTop: 8,
		flexDirection: "row",
	},
	badgeText: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		paddingHorizontal: 12,
		paddingVertical: 4,
		borderRadius: 999,
		overflow: "hidden",
	},

	// ── Divider ─────────────────────────────────────────────────────────────────
	divider: {
		height: 1,
		marginHorizontal: 20,
	},

	// ── Scroll body ─────────────────────────────────────────────────────────────
	scrollBody: {
		flex: 1,
		paddingHorizontal: 20,
	},
	scrollContent: {
		paddingTop: 16,
		paddingBottom: 20,
		gap: 20,
	},

	// ── Section ─────────────────────────────────────────────────────────────────
	section: {
		gap: 10,
	},
	sectionRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	sectionLabel: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_REGULAR,
		// textTransform: "uppercase",
		// letterSpacing: 0.5,
	},
	viewAllLink: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_BOLD,
	},

	// ── Device list card ─────────────────────────────────────────────────────────
	deviceListCard: {
		borderRadius: BORDER_RADIUS.sm,
		borderWidth: 1,
		overflow: "hidden",
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 2 },
				shadowOpacity: 0.06,
				shadowRadius: 6,
			},
			android: { elevation: 1 },
		}),
	},

	// ── Device row ─────────────────────────────────────────────────────────────
	deviceRowOuter: {
		paddingHorizontal: 8,
		paddingVertical: 4,
	},
	deviceRowInner: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 8,
		paddingHorizontal: 10,
		borderRadius: 999,
		gap: 10,
	},
	deviceAvatar: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	deviceAvatarText: {
		fontSize: 11,
		fontWeight: "700",
		color: "#fff",
	},
	deviceTextBlock: {
		flex: 1,
		minWidth: 0,
	},
	deviceName: {
		fontSize: 13,
		fontWeight: "600",
	},
	deviceSub: {
		fontSize: 11,
		marginTop: 1,
	},
	removeBtn: {
		padding: 4,
		flexShrink: 0,
	},
	removeX: {
		fontSize: 13,
		color: "#78716c",
	},

	// ── Pill toggle ─────────────────────────────────────────────────────────────
	pillToggle: {
		flexDirection: "row",
		borderRadius: 999,
		padding: 4,
	},
	pillTab: {
		flex: 1,
		paddingVertical: 10,
		paddingHorizontal: 12,
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	pillTabText: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_REGULAR,
	},

	// ── Date pickers ─────────────────────────────────────────────────────────────
	datePickerBlock: {
		gap: 4,
	},
	datePickerRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	dateLabel: {
		width: 32,
		fontSize: rfFromPx(12),
		fontFamily: FONT_FAMILY_REGULAR,
		flexShrink: 0,
	},
	dateConnector: {
		flexDirection: "row",
		alignItems: "center",
		paddingLeft: 40, // aligns with the picker, past the label width
		height: 16,
	},
	dateConnectorLine: {
		width: 1,
		height: 16,
		backgroundColor: "#e7e5e4",
	},

	// ── Duration badge ──────────────────────────────────────────────────────────
	durationBadgeWrap: {},
	durationBadge: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: BORDER_RADIUS.md,
	},
	durationText: {
		fontSize: 12,
		fontWeight: "600",
	},

	// ── File format card ─────────────────────────────────────────────────────────
	fileFormatCard: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 14,
		borderRadius: BORDER_RADIUS.sm,
		borderWidth: 1,
	},
	fileFormatLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
	},
	xlsBadge: {
		backgroundColor: "#16a34a",
		paddingHorizontal: 6,
		paddingVertical: 3,
		borderRadius: 4,
	},
	xlsBadgeText: {
		color: "#fff",
		fontSize: rfFromPx(12),
		fontFamily: FONT_FAMILY_BOLD,
	},
	fileFormatText: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_BOLD,
	},
	radioOuter: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
	},
	radioInner: {
		width: 10,
		height: 10,
		borderRadius: 5,
	},

	// ── Footer ───────────────────────────────────────────────────────────────────
	footer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		paddingHorizontal: 20,
		paddingTop: 14,
		paddingBottom: Platform.OS === "ios" ? 24 : 16,
	},
	footerMobile: {
		paddingBottom: Platform.OS === "ios" ? 32 : 20,
	},
	cancelBtn: {
		flex: 1,
		borderWidth: 1,
		paddingVertical: 12,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelBtnText: {
		fontSize: 14,
		fontWeight: "600",
	},
	downloadBtn: {
		flex: 1,
		flexDirection: "row",
		paddingVertical: 13,
		alignItems: "center",
		justifyContent: "center",
	},
	downloadBtnText: {
		fontSize: 14,
		fontWeight: "700",
	},

	// ── Empty state ──────────────────────────────────────────────────────────────
	emptyText: {
		fontSize: rfFromPx(12),
		textAlign: "center",
		paddingVertical: 20,
		fontFamily: FONT_FAMILY_REGULAR,
	},

	// ── View All modal ────────────────────────────────────────────────────────────
	modalBackdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.4)",
	},
	viewAllPanel: {
		position: "absolute",
		top: 0,
		right: 0,
		bottom: 0,
		width: Math.min(Dimensions.get("window").width, 512),
		backgroundColor: "#fff",
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: -4, height: 0 },
				shadowOpacity: 0.2,
				shadowRadius: 16,
			},
			android: { elevation: 12 },
		}),
	},
	viewAllHeader: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 14,
	},
	viewAllTitle: {
		fontSize: 20,
		fontWeight: "700",
	},
	viewAllSub: {
		fontSize: 13,
		marginTop: 2,
	},
	searchBar: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		borderRadius: 999,
		paddingHorizontal: 16,
		paddingVertical: 12,
		marginHorizontal: 16,
		marginVertical: 12,
	},
	searchIcon: {
		fontSize: 16,
	},
	searchInput: {
		flex: 1,
		fontSize: 14,
		padding: 0,
	},
	viewAllList: {
		paddingHorizontal: 16,
		paddingBottom: 32,
		gap: 4,
	},
	viewAllDeviceRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderRadius: 999,
	},
	viewAllDeviceLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		flex: 1,
		minWidth: 0,
	},
});
