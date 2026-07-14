/**
 * RecentAlertScreen — React Native
 * Fixed: bottom sheet detail panel triggered by open icon on each alert card
 */

import React, { useState, useCallback, useEffect, useMemo } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	SectionList,
	TouchableOpacity,
	TextInput,
	SafeAreaView,
	ActivityIndicator,
	Modal,
	Pressable,
	Platform,
} from "react-native";
import Svg, { Path, Circle, Polyline } from "react-native-svg";
import {
	elementProps,
	SearchIcon,
	useTheme,
	updateAlert,
	getAlertsAPI,
	normalizeAlerts,
	LocationIcon,
} from "@packages/shared";
import { useSelector } from "react-redux";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const LIMIT = 20;
const FILTER_TABS = ["All", "Critical", "Warning", "Acknowledged"];
const GROUP_ORDER = ["Today", "Yesterday", "Earlier"];

// normalizeAlerts is imported from @packages/shared — it handles label → type/subtype,
// timestamp formatting, dateGroup, why/actions, device name, voltage/current info.

const _computeTokens = (type, isDark) => {
	switch (type) {
		case "critical":
			return {
				bar: isDark ? "#f87171" : "#DC2626",
				typeBg: isDark ? "rgba(239,68,68,0.22)" : "#FEE2E2",
				typeColor: isDark ? "#fca5a5" : "#DC2626",
				cardBg: isDark ? "rgba(239,68,68,0.08)" : "#FFF5F5",
				border: isDark ? "rgba(239,68,68,0.28)" : "#FECACA",
				dot: isDark ? "#f87171" : "#DC2626",
				titleBadgeBg: isDark ? "rgba(239,68,68,0.15)" : "#FEE2E2",
			};
		case "acknowledged":
			return {
				bar: isDark ? "#6B7280" : "#9CA3AF",
				typeBg: isDark ? "rgba(107,114,128,0.22)" : "#F3F4F6",
				typeColor: isDark ? "#D1D5DB" : "#6B7280",
				cardBg: isDark ? "rgba(107,114,128,0.08)" : "#F9FAFB",
				border: isDark ? "rgba(107,114,128,0.25)" : "#E5E7EB",
				dot: isDark ? "#6B7280" : "#9CA3AF",
				titleBadgeBg: isDark ? "rgba(107,114,128,0.12)" : "#F3F4F6",
			};
		default:
			return {
				bar: isDark ? "#facc15" : "#D97706",
				typeBg: isDark ? "rgba(234,179,8,0.22)" : "#FEF3C7",
				typeColor: isDark ? "#fde047" : "#D97706",
				cardBg: isDark ? "rgba(234,179,8,0.07)" : "#FFFBEB",
				border: isDark ? "rgba(234,179,8,0.28)" : "#FDE68A",
				dot: isDark ? "#facc15" : "#D97706",
				titleBadgeBg: isDark ? "rgba(234,179,8,0.12)" : "#FEF3C7",
			};
	}
};

// There are only 3 types × 2 modes = 6 possible token sets. Cache them so each
// AlertCard doesn't rebuild a ~7-field object on every render.
const _tokenCache = {};
const getTokens = (type, isDark) => {
	const key = `${type}|${isDark}`;
	return _tokenCache[key] || (_tokenCache[key] = _computeTokens(type, isDark));
};

// ─── SVG Icons ────────────────────────────────────────────────────────────────

const OpenIcon = ({ color, size = 14 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15 3h6v6M10 14L21 3"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

// LocationIcon imported from @packages/shared (LocationIcon.native.jsx)

const _LocalIconPlaceholder = ({ color, size = 11 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Circle cx="12" cy="10" r="3" stroke={color} strokeWidth="2" />
	</Svg>
);

const CheckIcon = ({ color, size = 8 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Polyline points="20 6 9 17 4 12" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
	</Svg>
);

const DotIcon = ({ color, size = 8 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Circle cx="12" cy="12" r="8" stroke={color} strokeWidth="3" />
	</Svg>
);

// ─── Alert Card ───────────────────────────────────────────────────────────────

const AlertCard = React.memo(({ alert, onAcknowledge, acknowledging, onOpen, isDark, theme }) => {
	const tk = getTokens(alert.type, isDark);
	const isAcknowledging = acknowledging === alert.id;

	return (
		<TouchableOpacity
			{...elementProps(`AlertCard_${alert.id}`)}
			style={[styles.card, { backgroundColor: tk.cardBg, borderColor: tk.border }]}
			activeOpacity={0.85}
			onPress={() => onOpen(alert)}
		>
			{/* Row 1 — type pill + subtype + date + open icon */}
			<View style={styles.cardRow1}>
				<View style={[styles.typeBadge, { backgroundColor: tk.typeBg }]}>
					<Text style={[styles.typeText, { color: tk.typeColor }]}>{alert.type.toUpperCase()}</Text>
				</View>
				<View style={[styles.subtypeBadge, { backgroundColor: tk.titleBadgeBg }]}>
					<Text style={[styles.subtypeText, { color: theme.textSecondary }]} numberOfLines={1}>
						{alert.subtype}
					</Text>
				</View>
				<Text style={[styles.dateText, { color: theme.textSecondary }]} numberOfLines={1}>
					{alert.time}
				</Text>
				{/* ── Open detail sheet icon ── */}
				<TouchableOpacity
					{...elementProps(`AlertCard_OpenDetail_${alert.id}`)}
					onPress={() => onOpen(alert)}
					hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
					activeOpacity={0.65}
					style={[
						styles.openBtn,
						{ borderColor: isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.12)" },
					]}
				>
					<OpenIcon color={theme.textSecondary} size={12} />
				</TouchableOpacity>
			</View>

			{/* Row 2 — message */}
			<Text
				style={[styles.cardMessage, { color: theme.textPrimary ?? theme.text }]}
				numberOfLines={2}
			>
				{alert.msg || "No description"}
			</Text>

			{/* Row 3 — location + voltage + acknowledge */}
			<View style={styles.cardFooter}>
				<View style={styles.footerLeft}>
					{alert.loc ? (
						<View style={styles.locRow}>
							<Text style={[styles.locDot, { color: tk.dot }]}>⦁</Text>
							<Text style={[styles.locText, { color: theme.textSecondary }]} numberOfLines={1}>
								{alert.loc}
							</Text>
						</View>
					) : null}
					{alert.info?.voltage ? (
						<View style={[styles.voltChip, { backgroundColor: tk.typeBg }]}>
							<Text style={[styles.voltChipText, { color: tk.typeColor }]}>
								⚡ {alert.info.voltage}
							</Text>
						</View>
					) : null}
				</View>

				{alert.acknowledged ? (
					<View style={styles.ackedBadge}>
						<Text style={styles.ackedText}>✓ Acknowledged</Text>
					</View>
				) : (
					<TouchableOpacity
						{...elementProps(`AlertCard_AcknowledgeButton_${alert.id}`)}
						style={[
							styles.ackBtn,
							{
								backgroundColor: theme.primaryBrand,
								opacity: acknowledging && !isAcknowledging ? 0.45 : 1,
							},
						]}
						activeOpacity={0.85}
						disabled={!!acknowledging}
						onPress={() => onAcknowledge?.(alert.id)}
					>
						{isAcknowledging ? (
							<View style={styles.ackBtnInner}>
								<ActivityIndicator size="small" color="#fff" style={{ transform: [{ scale: 0.7 }] }} />
								<Text style={styles.ackBtnText}>Acknowledging…</Text>
							</View>
						) : (
							<Text style={styles.ackBtnText}>Acknowledge</Text>
						)}
					</TouchableOpacity>
				)}
			</View>
		</TouchableOpacity>
	);
});

// ─── Detail Section Label ─────────────────────────────────────────────────────

const SectionLabel = ({ children, color }) => (
	<Text style={[detailStyles.sectionLabel, { color }]}>{children}</Text>
);

// ─── Bullet Row ───────────────────────────────────────────────────────────────

const BulletRow = ({ text, dotBg, dotColor, isCheck, textColor }) => (
	<View style={detailStyles.bulletRow}>
		<View style={[detailStyles.bulletDot, { backgroundColor: dotBg }]}>
			{isCheck ? <CheckIcon color={dotColor} size={7} /> : <DotIcon color={dotColor} size={6} />}
		</View>
		<Text style={[detailStyles.bulletText, { color: textColor }]}>{text}</Text>
	</View>
);

// ─── Alert Detail Bottom Sheet ────────────────────────────────────────────────

const AlertDetailSheet = ({
	alert,
	visible,
	onClose,
	onAcknowledge,
	acknowledging,
	isDark,
	theme,
}) => {
	// theme here is theme.colors (the t object), isDark is separate
	if (!alert) return null;

	const tk = getTokens(alert.type, isDark);
	const isAcked = alert.acknowledged;
	const isAcking = acknowledging === alert.id;

	const greenColor = theme.green ?? "#16A34A";
	const primaryBrand = theme.primaryBrand;
	const textPrimary = theme.textPrimary ?? theme.text;
	const textSecondary = theme.textSecondary;
	const divider = theme.divider1 ?? theme.border;
	const cardBg = theme.card1 ?? theme.card2 ?? theme.secondary;
	const cellBg = theme.background ?? theme.card2;

	// Info cells
	const infoCells = [
		{ label: "Location", value: alert.loc || "—" },
		...(alert.info?.voltage != null
			? [{ label: "Last Voltage", value: alert.info.voltage, accent: true }]
			: []),
		...(alert.info?.current != null
			? [{ label: "Last Current", value: alert.info.current, accent: true }]
			: []),
	];

	return (
		<Modal
			visible={visible}
			animationType="slide"
			transparent
			onRequestClose={onClose}
			statusBarTranslucent
		>
			{/* Full-screen container so sheet sits at bottom */}
			<View style={detailStyles.modalContainer}>
				{/* Dim overlay — tap to close */}
				<Pressable style={detailStyles.overlay} onPress={onClose} />

				{/* Sheet panel */}
				<View style={[detailStyles.sheet, { backgroundColor: cardBg }]}>
					{/* Drag handle */}
					<View
						style={[
							detailStyles.handle,
							{ backgroundColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)" },
						]}
					/>

					{/* ── Header ── */}
					<View style={[detailStyles.sheetHeader, { borderBottomColor: divider }]}>
						{/* Left: badges + device name + highlighted location */}
						<View style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
							<View style={detailStyles.headerBadges}>
								<View style={[detailStyles.typePill, { backgroundColor: tk.typeBg }]}>
									<Text style={[detailStyles.typePillText, { color: tk.typeColor }]}>
										{alert.type.toUpperCase()}
									</Text>
								</View>
								<View
									style={[
										detailStyles.subtypePill,
										{
											backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
										},
									]}
								>
									<Text style={[detailStyles.subtypePillText, { color: textSecondary }]}>
										{alert.subtype}
									</Text>
								</View>
							</View>

							<Text style={[detailStyles.deviceName, { color: textPrimary }]} numberOfLines={1}>
								{(alert.device?.name ?? alert.device ?? "") !== ""
									? alert.device?.name ?? alert.device
									: alert.subtype}
							</Text>

							{/* Highlighted location */}
							{alert.loc ? (
								<View style={[detailStyles.locationRow, { backgroundColor: `${tk.bar}18` }]}>
									<LocationIcon color={tk.bar} size={11} />
									<Text style={[detailStyles.locationText, { color: tk.bar }]} numberOfLines={1}>
										{alert.loc}
									</Text>
								</View>
							) : null}
						</View>

						{/* Right: date/time stacked above ack + close */}
						<View style={detailStyles.headerRight}>
							<Text style={[detailStyles.headerTime, { color: textSecondary }]}>{alert.time}</Text>

							{isAcked ? (
								<View
									style={[
										detailStyles.ackedBadge,
										{
											backgroundColor: isDark ? `${greenColor}18` : "#DCFCE7",
											borderColor: `${greenColor}33`,
										},
									]}
								>
									<Text style={[detailStyles.ackedText, { color: greenColor }]}>✓ Acknowledged</Text>
								</View>
							) : (
								<TouchableOpacity
									onPress={() => onAcknowledge?.(alert.id)}
									disabled={!!acknowledging}
									activeOpacity={0.85}
									style={[
										detailStyles.ackBtn,
										{
											backgroundColor: isAcking ? `${primaryBrand}99` : primaryBrand,
											opacity: acknowledging && !isAcking ? 0.5 : 1,
										},
									]}
								>
									{isAcking ? (
										<View style={detailStyles.ackBtnInner}>
											<ActivityIndicator
												size="small"
												color="#fff"
												style={{ transform: [{ scale: 0.65 }] }}
											/>
											<Text style={detailStyles.ackBtnText}>Acknowledging…</Text>
										</View>
									) : (
										<Text style={detailStyles.ackBtnText}>Acknowledge</Text>
									)}
								</TouchableOpacity>
							)}
						</View>
					</View>

					{/* ── Scrollable body ── */}
					<ScrollView
						style={{ flex: 1 }}
						contentContainerStyle={detailStyles.body}
						showsVerticalScrollIndicator={false}
						keyboardShouldPersistTaps="handled"
					>
						{/* Alert Message */}
						<View style={[detailStyles.section, { borderBottomColor: divider }]}>
							<SectionLabel color={textSecondary}>ALERT MESSAGE</SectionLabel>
							<Text style={[detailStyles.msgText, { color: textPrimary }]}>
								{alert.msg || "No description available."}
							</Text>
							{alert.loc ? (
								<View style={detailStyles.locRow}>
									<LocationIcon color={textSecondary} size={11} />
									<Text style={[detailStyles.locText, { color: textSecondary }]}>{alert.loc}</Text>
								</View>
							) : null}
						</View>

						{/* Alert Info grid */}
						<View style={[detailStyles.section, { borderBottomColor: divider }]}>
							<SectionLabel color={textSecondary}>ALERT INFO</SectionLabel>
							<View style={detailStyles.infoGrid}>
								{infoCells.map(({ label, value, accent }) => (
									<View
										key={label}
										style={[
											detailStyles.infoCell,
											{
												backgroundColor: cellBg,
												borderColor: accent ? `${tk.bar}44` : divider,
											},
										]}
									>
										<Text style={[detailStyles.infoCellLabel, { color: textSecondary }]}>{label}</Text>
										<Text
											style={[detailStyles.infoCellValue, { color: accent ? tk.typeColor : textPrimary }]}
										>
											{value ?? "—"}
										</Text>
									</View>
								))}
							</View>
						</View>

						{/* Why + Actions */}
						<View style={[detailStyles.section, { borderBottomColor: divider }]}>
							<View style={detailStyles.twoCol}>
								{/* Why */}
								<View style={{ flex: 1 }}>
									<SectionLabel color={textSecondary}>WHY THIS HAPPENS</SectionLabel>
									{(alert.why ?? []).map((w, i) => (
										<BulletRow
											key={i}
											text={w}
											dotBg={`${tk.bar}20`}
											dotColor={tk.bar}
											isCheck={false}
											textColor={textSecondary}
										/>
									))}
								</View>

								<View style={[detailStyles.colDivider, { backgroundColor: divider }]} />

								{/* Actions */}
								<View style={{ flex: 1 }}>
									<SectionLabel color={textSecondary}>RECOMMENDED ACTIONS</SectionLabel>
									{(alert.actions ?? []).map((ac, i) => (
										<BulletRow
											key={i}
											text={ac}
											dotBg={"rgba(34,197,94,0.15)"}
											dotColor={greenColor}
											isCheck
											textColor={textSecondary}
										/>
									))}
								</View>
							</View>
						</View>

						{/* Affected Device */}
						{/* Resolve device name safely — alert.device may be { id, name } or a string */}
						{(() => {
							const devName =
								typeof alert.device === "object" ? alert.device?.name ?? "" : alert.device ?? "";
							if (!devName || devName === "—") return null;
							return (
								<View style={detailStyles.section}>
									<View style={detailStyles.deviceSectionHeader}>
										<SectionLabel color={textSecondary}>AFFECTED DEVICE</SectionLabel>
										<View
											style={[
												detailStyles.deviceCountBadge,
												{
													backgroundColor: `${primaryBrand}18`,
													borderColor: `${primaryBrand}33`,
												},
											]}
										>
											<Text style={[detailStyles.deviceCountText, { color: primaryBrand }]}>1</Text>
										</View>
									</View>
									<View
										style={[
											detailStyles.deviceCard,
											{
												backgroundColor: cellBg,
												borderColor: alert.type === "critical" ? "rgba(220,38,38,0.28)" : divider,
											},
										]}
									>
										<View
											style={[
												detailStyles.deviceDot,
												{
													backgroundColor: alert.type === "critical" ? "#DC2626" : greenColor,
													shadowColor: alert.type === "critical" ? "#DC2626" : greenColor,
												},
											]}
										/>
										<View style={{ flex: 1, minWidth: 0 }}>
											<Text
												style={[detailStyles.deviceCardName, { color: textPrimary }]}
												numberOfLines={1}
											>
												{devName}
											</Text>
											{alert.loc ? (
												<Text
													style={[detailStyles.deviceCardLoc, { color: textSecondary }]}
													numberOfLines={1}
												>
													{alert.loc}
												</Text>
											) : null}
										</View>
										{alert.switchInfo?.type && alert.switchInfo.type !== "Device" && (
											<View
												style={[
													detailStyles.deviceTypePill,
													{
														backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
													},
												]}
											>
												<Text style={[detailStyles.deviceTypePillText, { color: textSecondary }]}>
													{alert.switchInfo.type}
												</Text>
											</View>
										)}
									</View>
								</View>
							);
						})()}

						{/* Bottom safe area padding */}
						<View style={{ height: Platform.OS === "ios" ? 32 : 20 }} />
					</ScrollView>
				</View>
			</View>
		</Modal>
	);
};

// ─── Group Header ─────────────────────────────────────────────────────────────

const GroupHeader = React.memo(({ label, count, theme }) => (
	<View style={styles.groupHeader}>
		<Text style={[styles.groupLabel, { color: theme.textSecondary }]}>{label}</Text>
		<View style={[styles.groupCount, { backgroundColor: `${theme.primaryBrand}18` }]}>
			<Text style={[styles.groupCountText, { color: theme.primaryBrand }]}>{count}</Text>
		</View>
		<View style={[styles.groupLine, { backgroundColor: theme.divider1 ?? theme.border }]} />
	</View>
));

// ─── Filter Chip ──────────────────────────────────────────────────────────────

const FilterChip = React.memo(({ label, active, onPress, theme }) => (
	<TouchableOpacity
		{...elementProps("AlertsScreen_FilterChip")}
		onPress={onPress}
		activeOpacity={0.75}
		style={[
			styles.filterChip,
			active
				? { backgroundColor: theme.primaryBrand, borderColor: theme.primaryBrand }
				: { backgroundColor: "transparent", borderColor: theme.border },
		]}
	>
		<Text
			style={[
				styles.filterChipText,
				{ color: active ? theme.textButton ?? "#fff" : theme.textSecondary },
			]}
		>
			{label}
		</Text>
	</TouchableOpacity>
));

// ─── Loading Skeleton ─────────────────────────────────────────────────────────

const LoadingSkeleton = ({ theme }) => (
	<View style={styles.skeletonWrap}>
		{[1, 2, 3, 4].map((i) => (
			<View
				key={i}
				style={[
					styles.skeletonCard,
					{ backgroundColor: theme.card2 ?? theme.secondary ?? "#f3f4f6" },
				]}
			/>
		))}
	</View>
);

// ─── Error Banner ─────────────────────────────────────────────────────────────

const ErrorBanner = ({ message, onRetry }) => (
	<View style={styles.errorBanner}>
		<Text style={styles.errorText}>{message}</Text>
		{onRetry && (
			<TouchableOpacity onPress={onRetry} style={styles.retryBtn} activeOpacity={0.8}>
				<Text style={styles.retryText}>Retry</Text>
			</TouchableOpacity>
		)}
	</View>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = ({ filter, theme }) => (
	<View style={styles.emptyWrap}>
		<View
			style={[
				styles.emptyIconCircle,
				{
					backgroundColor: theme.card2 ?? theme.secondary,
					borderColor: "rgba(34,197,94,0.25)",
				},
			]}
		>
			<Text style={{ fontSize: 28, color: theme.success ?? "#22c55e" }}>🔔</Text>
		</View>
		<Text style={[styles.emptyTitle, { color: theme.textPrimary ?? theme.text }]}>
			{filter === "All" ? "All clear, no alerts" : "No alerts found"}
		</Text>
		<Text style={[styles.emptySub, { color: theme.textSecondary }]}>
			{filter === "All"
				? "Everything is running smoothly. We'll notify you the moment something needs your attention."
				: `No ${filter.toLowerCase()} alerts at the moment.`}
		</Text>
	</View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const RecentAlertScreen = ({ navigation }) => {
	const { theme } = useTheme();
	const t = theme.colors;
	const isDark = theme.mode === "dark";
	// Try all known store paths; user_id is the field used in dashboardDomain ctx
	const userId = useSelector(
		(s) =>
			s.user_state?.user_id || s.user_state?.profileInfo?._id || s.user_state?.userId || null,
	);

	const [alerts, setAlerts] = useState([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [activeFilter, setActiveFilter] = useState("All");
	const [searchText, setSearchText] = useState("");
	const [acknowledging, setAcknowledging] = useState(null);
	const [ackError, setAckError] = useState(null);
	const [loadingMore, setLoadingMore] = useState(false);
	// detailAlert holds the full alert object to show in bottom sheet
	const [detailAlert, setDetailAlert] = useState(null);

	// ── Fetch ────────────────────────────────────────────────────────────────
	const fetchAlerts = useCallback(
		async (pageNum = 1) => {
			if (!userId) {
				setLoading(false);
				return;
			}
			const isRefresh = pageNum === 1;
			if (isRefresh) {
				setLoading(true);
			} else {
				setLoadingMore(true);
			}
			setError(null);
			try {
				const res = await getAlertsAPI({ userId, limit: LIMIT, page: pageNum });
				if (res?.status >= 200 && res?.status <= 299) {
					const raw = res.data?.data ?? res.data ?? {};
					const normalized = normalizeAlerts(raw);
					setAlerts((prev) => (isRefresh ? normalized.alerts : [...prev, ...normalized.alerts]));
					setTotal(normalized.total);
					setPage(normalized.page ?? pageNum);
					setTotalPages(normalized.totalPages ?? 1);
				} else {
					setError(res?.data?.message ?? "Failed to load alerts.");
				}
			} catch {
				setError("Could not load alerts. Please try again.");
			} finally {
				if (isRefresh) {
					setLoading(false);
				} else {
					setLoadingMore(false);
				}
			}
		},
		[userId],
	);

	// ── Acknowledge ──────────────────────────────────────────────────────────
	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (!alertId || acknowledging) return;
			setAcknowledging(alertId);
			setAckError(null);
			try {
				const res = await updateAlert(alertId);
				if (res?.success) {
					const applyAck = (a) =>
						a.id === alertId
							? {
									...a,
									type: "acknowledged",
									acknowledged: true,
									why: ["Issue has been reviewed and resolved", "Equipment tested and cleared"],
									actions: ["Device restarted", "Connection restored", "System functioning normal"],
							  }
							: a;

					setAlerts((prev) => prev.map(applyAck));
					// Also update the open detail sheet if it shows this alert
					setDetailAlert((prev) => (prev?.id === alertId ? applyAck(prev) : prev));
				} else {
					setAckError(res?.message ?? "Failed to acknowledge alert.");
					setTimeout(() => setAckError(null), 4000);
				}
			} catch {
				setAckError("Network error while acknowledging.");
				setTimeout(() => setAckError(null), 4000);
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging],
	);

	useEffect(() => {
		fetchAlerts(1);
	}, [fetchAlerts]);

	// ── Derived ──────────────────────────────────────────────────────────────
	const filtered = useMemo(() => {
		let result = alerts;
		if (activeFilter === "Critical") result = result.filter((a) => a.type === "critical");
		else if (activeFilter === "Warning") result = result.filter((a) => a.type === "warning");
		else if (activeFilter === "Acknowledged")
			result = result.filter((a) => a.type === "acknowledged");

		if (searchText.trim()) {
			const q = searchText.trim().toLowerCase();
			result = result.filter(
				(a) =>
					a.msg?.toLowerCase().includes(q) ||
					a.subtype?.toLowerCase().includes(q) ||
					a.loc?.toLowerCase().includes(q),
			);
		}
		return result;
	}, [alerts, activeFilter, searchText]);

	const groups = useMemo(() => {
		const map = {};
		filtered.forEach((a) => {
			const g = a.dateGroup ?? "Earlier";
			if (!map[g]) map[g] = [];
			map[g].push(a);
		});
		return GROUP_ORDER.filter((g) => map[g]?.length).map((g) => ({
			label: g,
			items: map[g],
		}));
	}, [filtered]);

	// Open bottom sheet with a given alert
	const handleOpenDetail = useCallback((alert) => {
		setDetailAlert(alert);
	}, []);

	// Close bottom sheet
	const handleCloseDetail = useCallback(() => {
		setDetailAlert(null);
	}, []);

	// ── SectionList data + stable renderers (virtualized alert list) ───────────
	const sections = useMemo(
		() => groups.map((g) => ({ title: g.label, data: g.items })),
		[groups],
	);

	const renderAlertItem = useCallback(
		({ item }) => (
			<AlertCard
				alert={item}
				onAcknowledge={handleAcknowledge}
				acknowledging={acknowledging}
				onOpen={handleOpenDetail}
				isDark={isDark}
				theme={t}
			/>
		),
		[handleAcknowledge, acknowledging, handleOpenDetail, isDark, t],
	);

	const renderSectionHeader = useCallback(
		({ section }) => (
			<GroupHeader label={section.title} count={section.data.length} theme={t} />
		),
		[t],
	);

	const handleEndReached = useCallback(() => {
		if (page < totalPages && !loadingMore && !loading) {
			fetchAlerts(page + 1);
		}
	}, [page, totalPages, loadingMore, loading, fetchAlerts]);

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView
			{...elementProps("AlertsScreen_Container")}
			style={[styles.safeArea, { backgroundColor: t.background }]}
		>
			<HeaderComponent menuAvailable={false} title="Recent Alerts" navigation={navigation} />

			{/* Ack error banner */}
			{ackError ? (
				<View style={styles.ackErrorBanner}>
					<Text style={styles.ackErrorText}>{ackError}</Text>
				</View>
			) : null}

			{/* Search row */}
			<View style={[styles.searchRow, { paddingHorizontal: 16, marginTop: 8 }]}>
				<View
					style={[
						styles.searchBox,
						{ backgroundColor: t.secondary ?? t.card2, borderColor: t.border },
					]}
				>
					<SearchIcon color={t.textSecondary} />
					<TextInput
						{...elementProps("AlertsScreen_SearchInput")}
						placeholder="Search alerts"
						placeholderTextColor={t.textSecondary}
						style={[styles.searchInput, { color: t.textPrimary ?? t.text }]}
						value={searchText}
						onChangeText={setSearchText}
					/>
					{searchText.length > 0 && (
						<TouchableOpacity
							{...elementProps("AlertScreen_ClearButton")}
							onPress={() => setSearchText("")}
							activeOpacity={0.7}
						>
							<Text style={[styles.clearBtn, { color: t.textSecondary }]}>✕</Text>
						</TouchableOpacity>
					)}
				</View>
			</View>

			{/* Filter chips */}
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				style={styles.filterScroll}
				contentContainerStyle={styles.filterScrollContent}
			>
				{FILTER_TABS.map((tab) => (
					<FilterChip
						key={tab}
						label={tab}
						active={activeFilter === tab}
						onPress={() => setActiveFilter(tab)}
						theme={t}
					/>
				))}
			</ScrollView>

			{/* Content */}
			{loading ? (
				<LoadingSkeleton theme={t} />
			) : error ? (
				<ErrorBanner message={error} onRetry={() => fetchAlerts(page)} />
			) : (
				<SectionList
					{...elementProps("AlertsScreen_ScrollView")}
					sections={sections}
					keyExtractor={(item) => item.id}
					renderItem={renderAlertItem}
					renderSectionHeader={renderSectionHeader}
					stickySectionHeadersEnabled={false}
					style={styles.scroll}
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
					onEndReached={handleEndReached}
					onEndReachedThreshold={0.4}
					initialNumToRender={12}
					maxToRenderPerBatch={12}
					windowSize={11}
					ListEmptyComponent={<EmptyState filter={activeFilter} theme={t} />}
					ListFooterComponent={
						<View>
							{loadingMore ? (
								<View style={styles.loadMoreFooter}>
									<ActivityIndicator size="small" color={t.primaryBrand} />
									<Text style={[styles.loadMoreFooterText, { color: t.textSecondary }]}>
										Loading more…
									</Text>
								</View>
							) : page < totalPages ? (
								<Text style={[styles.loadMoreHint, { color: t.textSecondary }]}>
									Scroll down for more
								</Text>
							) : null}
							<View style={{ height: 32 }} />
						</View>
					}
				/>
			)}

			{/* ── Alert detail bottom sheet ── */}
			<AlertDetailSheet
				alert={detailAlert}
				visible={!!detailAlert}
				onClose={handleCloseDetail}
				onAcknowledge={handleAcknowledge}
				acknowledging={acknowledging}
				isDark={isDark}
				theme={t} // pass t (theme.colors), not the whole theme object
			/>
		</SafeAreaView>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	scroll: { flex: 1 },
	scrollContent: { paddingHorizontal: MOBILE_SCREEN_PADDING, paddingTop: 4 },

	ackErrorBanner: {
		marginHorizontal: 16,
		marginTop: 8,
		padding: 10,
		borderRadius: 10,
		backgroundColor: "rgba(217,45,32,0.07)",
		borderWidth: 1,
		borderColor: "rgba(217,45,32,0.22)",
	},
	ackErrorText: { fontSize: 12, color: "#D92D20" },

	searchRow: { flexDirection: "row", alignItems: "center", marginBottom: 10, flexShrink: 0 },
	searchBox: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 50,
		borderWidth: 1.5,
		paddingHorizontal: 14,
		paddingVertical: 10,
		marginRight: 10,
	},
	searchInput: { flex: 1, fontSize: 13, padding: 0, margin: 0, marginLeft: 8 },
	clearBtn: { fontSize: 13, paddingHorizontal: 2 },
	filterIconBtn: {
		width: 42,
		height: 42,
		borderRadius: 12,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},

	filterScroll: { marginBottom: 10, flexShrink: 0, maxHeight: 52 },
	filterScrollContent: { flexDirection: "row", paddingHorizontal: 16, alignItems: "center" },
	filterChip: {
		paddingHorizontal: 18,
		paddingVertical: 8,
		borderRadius: 50,
		borderWidth: 1.5,
		marginRight: 8,
	},
	filterChipText: { fontSize: 13, fontWeight: "500" },

	groupHeader: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 6,
		paddingHorizontal: 2,
		marginBottom: 4,
		gap: 6,
	},
	groupLabel: {
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 0.7,
		textTransform: "uppercase",
	},
	groupCount: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: 99 },
	groupCountText: { fontSize: 9, fontWeight: "700" },
	groupLine: { flex: 1, height: 1 },

	// Card
	card: {
		borderRadius: 12,
		borderWidth: 1,
		paddingTop: 11,
		paddingBottom: 11,
		paddingRight: 12,
		paddingLeft: 12,
		marginBottom: 8,
	},
	cardRow1: { flexDirection: "row", alignItems: "center", marginBottom: 7 },
	typeBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, marginRight: 5 },
	typeText: { fontSize: 9, fontWeight: "800", letterSpacing: 0.7, textTransform: "uppercase" },
	subtypeBadge: {
		paddingHorizontal: 7,
		paddingVertical: 2,
		borderRadius: 5,
		flex: 1,
		marginRight: 5,
	},
	subtypeText: { fontSize: 10, fontWeight: "600" },
	dateText: { fontSize: 9 },
	openBtn: {
		width: 26,
		height: 26,
		borderRadius: 13,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		marginLeft: 6,
	},

	cardMessage: { fontSize: 11.5, fontWeight: "500", lineHeight: 16, marginBottom: 7 },

	cardFooter: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 2,
	},
	footerLeft: { flexDirection: "row", alignItems: "center", flex: 1, flexWrap: "wrap" },
	locRow: { flexDirection: "row", alignItems: "center", marginRight: 6, flexShrink: 1 },
	locDot: { fontSize: 10, marginRight: 3 },
	locText: { fontSize: 10, fontWeight: "600", flex: 1 },
	voltChip: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 99, marginLeft: 4 },
	voltChipText: { fontSize: 9, fontWeight: "700" },

	ackedBadge: {
		paddingHorizontal: 9,
		paddingVertical: 3,
		borderRadius: 99,
		backgroundColor: "rgba(75,85,99,0.1)",
		borderWidth: 1,
		borderColor: "rgba(75,85,99,0.2)",
	},
	ackedText: { fontSize: 9, fontWeight: "600", color: "#6B7280" },
	ackBtn: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 99 },
	ackBtnInner: { flexDirection: "row", alignItems: "center", gap: 4 },
	ackBtnText: { fontSize: 10, fontWeight: "700", color: "#fff" },

	skeletonWrap: { padding: 16 },
	skeletonCard: { height: 90, borderRadius: 14, opacity: 0.6, marginBottom: 10 },

	errorBanner: {
		marginHorizontal: 16,
		marginVertical: 8,
		paddingHorizontal: 14,
		paddingVertical: 12,
		borderRadius: 12,
		backgroundColor: "rgba(217,45,32,0.07)",
		borderWidth: 1,
		borderColor: "rgba(217,45,32,0.22)",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	errorText: { fontSize: 12, color: "#D92D20", flex: 1 },
	retryBtn: {
		marginLeft: 10,
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "rgba(217,45,32,0.3)",
	},
	retryText: { fontSize: 11, fontWeight: "700", color: "#D92D20" },

	emptyWrap: { alignItems: "center", paddingVertical: 56, paddingHorizontal: 32 },
	emptyIconCircle: {
		width: 72,
		height: 72,
		borderRadius: 36,
		borderWidth: 1,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 12,
	},
	emptyTitle: { fontSize: 15, fontWeight: "700", textAlign: "center", marginBottom: 8 },
	emptySub: { fontSize: 12, textAlign: "center", lineHeight: 18, opacity: 0.75 },

	loadMoreFooter: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		paddingVertical: 16,
	},
	loadMoreFooterText: { fontSize: 12 },
	loadMoreHint: { textAlign: "center", fontSize: 11, paddingVertical: 12, opacity: 0.6 },
});

// ─── Detail Sheet Styles ──────────────────────────────────────────────────────

const detailStyles = StyleSheet.create({
	// KEY FIX: wrap overlay + sheet in a flex column container
	// so the sheet anchors to the bottom naturally
	modalContainer: {
		flex: 1,
		justifyContent: "flex-end", // push sheet to bottom
	},
	overlay: {
		// Fill remaining space above the sheet (acts as the dim backdrop)
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.5)",
	},
	sheet: {
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		paddingTop: 8,
		height: "85%",
		// Shadow for iOS
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.12,
		shadowRadius: 16,
		// Elevation for Android
		elevation: 20,
	},

	handle: {
		alignSelf: "center",
		width: 40,
		height: 4,
		borderRadius: 2,
		marginBottom: 10,
	},

	// Header
	sheetHeader: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingHorizontal: 16,
		paddingBottom: 14,
		gap: 0,
		borderBottomWidth: StyleSheet.hairlineWidth,
		gap: 0,
	},
	headerBar: {
		width: 4,
		borderRadius: 99,
		alignSelf: "stretch",
		marginRight: 10,
		minHeight: 36,
	},
	headerRight: {
		alignItems: "flex-end",
		gap: 6,
		flexShrink: 0,
	},
	locationRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 6,
		marginTop: 5,
		alignSelf: "flex-start",
		gap: 4,
	},
	locationText: {
		fontSize: 10,
		fontWeight: "700",
	},
	headerBadges: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		marginBottom: 5,
		gap: 5,
	},
	typePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
	typePillText: {
		fontSize: 9,
		fontWeight: "800",
		letterSpacing: 0.5,
		textTransform: "uppercase",
	},
	subtypePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
	subtypePillText: { fontSize: 10, fontWeight: "600" },
	headerTime: { fontSize: 9 },
	deviceName: { fontSize: 14, fontWeight: "700" },

	ackedBadge: {
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 99,
		borderWidth: 1,
		alignSelf: "center",
		marginLeft: 8,
	},
	ackedText: { fontSize: 11, fontWeight: "600" },
	ackBtn: {
		paddingHorizontal: 14,
		paddingVertical: 6,
		borderRadius: 99,
		alignSelf: "center",
		marginLeft: 8,
	},
	ackBtnInner: { flexDirection: "row", alignItems: "center", gap: 4 },
	ackBtnText: { fontSize: 11, fontWeight: "700", color: "#fff" },
	closeBtn: { alignSelf: "center", paddingLeft: 8, marginLeft: 4 },
	closeBtnText: { fontSize: 16, fontWeight: "500" },

	// Body
	body: { paddingBottom: 16 },
	section: {
		paddingHorizontal: 16,
		paddingVertical: 14,
		borderBottomWidth: StyleSheet.hairlineWidth,
	},
	sectionLabel: {
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 0.8,
		textTransform: "uppercase",
		marginBottom: 10,
	},

	msgText: { fontSize: 13, fontWeight: "500", lineHeight: 19 },
	locRow: { flexDirection: "row", alignItems: "center", marginTop: 7, gap: 5 },
	locText: { fontSize: 11, flex: 1 },

	// Info grid
	infoGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
	infoCell: {
		borderRadius: 10,
		borderWidth: 1,
		padding: 10,
		flexBasis: "47%",
		flexGrow: 1,
		marginHorizontal: 4,
		marginBottom: 8,
	},
	infoCellLabel: { fontSize: 10, marginBottom: 4 },
	infoCellValue: { fontSize: 16, fontWeight: "800" },

	// Two column layout
	twoCol: { flexDirection: "row" },
	colDivider: { width: StyleSheet.hairlineWidth, alignSelf: "stretch", marginHorizontal: 8 },

	// Bullets
	bulletRow: { flexDirection: "row", marginBottom: 8, alignItems: "flex-start" },
	bulletDot: {
		width: 16,
		height: 16,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 8,
		marginTop: 1,
		flexShrink: 0,
	},
	bulletText: { fontSize: 11.5, lineHeight: 16, flex: 1 },

	// Device card
	deviceSectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 10,
	},
	deviceCountBadge: {
		paddingHorizontal: 8,
		paddingVertical: 2,
		borderRadius: 99,
		borderWidth: 1,
	},
	deviceCountText: { fontSize: 10, fontWeight: "700" },
	deviceCard: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 10,
		borderWidth: 1,
		padding: 10,
		gap: 10,
	},
	deviceDot: {
		width: 8,
		height: 8,
		borderRadius: 4,
		shadowOffset: { width: 0, height: 0 },
		shadowRadius: 3,
		shadowOpacity: 0.35,
		elevation: 2,
		flexShrink: 0,
	},
	deviceCardName: { fontSize: 12, fontWeight: "700" },
	deviceCardLoc: { fontSize: 10, marginTop: 1 },
	deviceTypePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, marginLeft: 8 },
	deviceTypePillText: { fontSize: 9, fontWeight: "600" },
});

export default RecentAlertScreen;
