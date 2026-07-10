import React, { useCallback, useEffect, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ActivityIndicator,
	Modal,
	ScrollView,
	TextInput,
	SafeAreaView,
	Platform,
} from "react-native";
import { getEnergyCost, LocationIcon } from "@packages/shared";
import Svg, { Path, Circle, Polyline, Line } from "react-native-svg";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";

// ── Icons ─────────────────────────────────────────────────────────────────────

const EditPencilIcon = ({ color = "#C9A35F", size = 11 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.2"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
		<Path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
	</Svg>
);

const CalendarIcon = ({ color = "#C9A35F", size = 13 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
	</Svg>
);

const ChevronDownIcon = ({ color = "#888", size = 12 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Polyline points="6 9 12 15 18 9" />
	</Svg>
);

const ChevronUpIcon = ({ color = "#888", size = 12 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Polyline points="18 15 12 9 6 15" />
	</Svg>
);

const ChevronLeftIcon = ({ color = "#888", size = 14 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Polyline points="15 18 9 12 15 6" />
	</Svg>
);

const ChevronRightIcon = ({ color = "#C9A35F", size = 12 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Polyline points="9 18 15 12 9 6" />
	</Svg>
);

const SearchIcon = ({ color = "#888", size = 14 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Circle cx="11" cy="11" r="8" />
		<Line x1="21" y1="21" x2="16.65" y2="16.65" />
	</Svg>
);

const CloseIcon = ({ color = "#888", size = 12 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		pointerEvents="none"
	>
		<Line x1="18" y1="6" x2="6" y2="18" />
		<Line x1="6" y1="6" x2="18" y2="18" />
	</Svg>
);

// ── Helpers ───────────────────────────────────────────────────────────────────

const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };
const sym = (c) => CURRENCY_SYMBOL[c] ?? c;

const MONTH_NAMES_SHORT = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];
const MONTH_NAMES_FULL = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

const getTariffMonthMeta = (item) => {
	if (item.month && item.year) {
		const m = Number(item.month),
			y = Number(item.year);
		return { sortKey: y * 100 + m, label: `${MONTH_NAMES_FULL[(m - 1) % 12]} ${y}` };
	}
	const d = new Date(item.updatedAt ?? item.createdAt);
	if (!isNaN(d)) {
		return {
			sortKey: d.getFullYear() * 100 + d.getMonth() + 1,
			label: `${MONTH_NAMES_FULL[d.getMonth()]} ${d.getFullYear()}`,
		};
	}
	return { sortKey: 0, label: "Unknown period" };
};

const buildGroups = (items) => {
	const map = new Map();
	for (const item of items) {
		const meta = getTariffMonthMeta(item);
		if (!map.has(meta.sortKey))
			map.set(meta.sortKey, { sortKey: meta.sortKey, label: meta.label, items: [] });
		map.get(meta.sortKey).items.push(item);
	}
	return [...map.values()].sort((a, b) => b.sortKey - a.sortKey);
};

// ── Shared TariffCard ─────────────────────────────────────────────────────────

const TariffCard = ({ item, expanded, onToggle, onEdit, theme }) => {
	const { currency, slabs = [], location_name, location_path } = item;
	const loc = Array.isArray(location_path)
		? location_path.join(" › ")
		: location_path ?? location_name ?? "All locations";

	return (
		<View
			style={[
				s.card,
				{ backgroundColor: theme.colors.card2, borderColor: theme.colors.divider1 },
			]}
		>
			<View style={s.cardRow}>
				<View style={[s.iconBox, { backgroundColor: "rgba(201,146,42,0.12)" }]}>
					<Text style={{ fontSize: rfFromPx(14), color: theme.colors.primaryBrand }}>⚡</Text>
				</View>
				<View style={{ flex: 1, minWidth: 0 }}>
					<View style={s.locRow}>
						<LocationIcon color={theme.colors.primaryBrand} size={10} />
						<Text style={[s.locText, { color: theme.colors.textPrimary }]} numberOfLines={1}>
							{loc}
						</Text>
					</View>
					<View style={s.metaRow}>
						<View style={[s.currPill, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
							<Text style={[s.currText, { color: theme.colors.primaryBrand }]}>
								{sym(currency)} {currency}
							</Text>
						</View>
						<Text style={[s.metaText, { color: theme.colors.textSecondary }]}>
							{slabs.length} slab{slabs.length !== 1 ? "s" : ""}
						</Text>
						{slabs[0] && (
							<Text style={[s.metaText, { color: theme.colors.textSecondary }]}>
								from {sym(currency)}
								{Number(slabs[0].cost_per_kwh).toFixed(2)}/kWh
							</Text>
						)}
					</View>
				</View>
				<TouchableOpacity
					onPress={() => onEdit?.(item)}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={[
						s.actionBtn,
						{
							borderColor: `${theme.colors.primaryBrand}55`,
							backgroundColor: `${theme.colors.primaryBrand}12`,
						},
					]}
				>
					<EditPencilIcon size={11} color={theme.colors.primaryBrand} />
				</TouchableOpacity>
				<TouchableOpacity
					onPress={onToggle}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={[
						s.actionBtn,
						{ borderColor: theme.colors.divider1, backgroundColor: theme.colors.card1 },
					]}
				>
					{expanded ? (
						<ChevronUpIcon color={theme.colors.textSecondary} size={12} />
					) : (
						<ChevronDownIcon color={theme.colors.textSecondary} size={12} />
					)}
				</TouchableOpacity>
			</View>

			{/* Slab table */}
			{expanded && (
				<View style={[s.slabTable, { borderTopColor: theme.colors.divider1 }]}>
					<View style={s.slabHead}>
						{["FROM (kWh)", "TO (kWh)", `RATE (${sym(currency)}/kWh)`].map((h) => (
							<Text key={h} style={[s.slabHeadText, { color: theme.colors.textSecondary }]}>
								{h}
							</Text>
						))}
					</View>
					{slabs.map((sl, idx) => (
						<View key={idx} style={[s.slabRow, { borderTopColor: theme.colors.divider1 }]}>
							<Text style={[s.slabCell, { color: theme.colors.textPrimary }]}>
								{sl.from_kwh ?? 0}
							</Text>
							<Text style={[s.slabCell, { color: theme.colors.textPrimary }]}>
								{sl.to_kwh === null ? "∞" : sl.to_kwh}
							</Text>
							<Text style={[s.slabCell, { color: theme.colors.primaryBrand, fontWeight: "700" }]}>
								{sym(currency)} {Number(sl.cost_per_kwh).toFixed(2)}
							</Text>
						</View>
					))}
				</View>
			)}
		</View>
	);
};

// ── Month group header ────────────────────────────────────────────────────────

const MonthHeader = ({ label, count, collapsed, onToggle, theme }) => (
	<TouchableOpacity onPress={onToggle} style={s.monthHeader} activeOpacity={0.7}>
		<View style={[s.monthIconBox, { backgroundColor: "rgba(201,146,42,0.14)" }]}>
			<CalendarIcon color={theme.colors.primaryBrand} size={12} />
		</View>
		<Text style={[s.monthLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
		<View
			style={[
				s.monthPill,
				{ backgroundColor: "rgba(201,146,42,0.1)", borderColor: "rgba(201,146,42,0.25)" },
			]}
		>
			<Text style={[s.monthPillText, { color: theme.colors.primaryBrand }]}>
				{count} {count === 1 ? "tariff" : "tariffs"}
			</Text>
		</View>
		<View style={[s.monthLine, { backgroundColor: "rgba(201,146,42,0.18)" }]} />
		{collapsed ? (
			<ChevronDownIcon color={theme.colors.textSecondary} size={12} />
		) : (
			<ChevronUpIcon color={theme.colors.textSecondary} size={12} />
		)}
	</TouchableOpacity>
);

// ── All Tariffs Modal ─────────────────────────────────────────────────────────

const AllTariffsModal = ({ visible, tariffs, theme, onClose, onEditTariff }) => {
	const [search, setSearch] = useState("");
	const [expandedId, setExpandedId] = useState(null);
	const [collapsedMonths, setCollapsedMonths] = useState({});

	const filtered = tariffs.filter((t) => {
		if (!search.trim()) return true;
		const q = search.toLowerCase();
		const loc = Array.isArray(t.location_path)
			? t.location_path.join(" ").toLowerCase()
			: (t.location_path ?? t.location_name ?? "").toLowerCase();
		return (
			loc.includes(q) ||
			getTariffMonthMeta(t).label.toLowerCase().includes(q) ||
			(t.currency ?? "").toLowerCase().includes(q)
		);
	});
	const groups = buildGroups(filtered);
	const allGroupsMeta = buildGroups(tariffs);

	const toggleMonth = (key) => setCollapsedMonths((prev) => ({ ...prev, [key]: !prev[key] }));

	return (
		<Modal
			visible={visible}
			animationType="slide"
			presentationStyle="pageSheet"
			onRequestClose={onClose}
		>
			<SafeAreaView style={[s.modalRoot, { backgroundColor: theme.colors.card1 }]}>
				{/* Header */}
				<View style={[s.modalHeader, { borderBottomColor: theme.colors.divider1 }]}>
					<TouchableOpacity
						onPress={onClose}
						hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}
						style={[
							s.backBtn,
							{ borderColor: theme.colors.divider1, backgroundColor: theme.colors.card2 },
						]}
					>
						<ChevronLeftIcon color={theme.colors.textPrimary} size={14} />
					</TouchableOpacity>
					<View style={{ flex: 1 }}>
						<Text style={[s.modalTitle, { color: theme.colors.textPrimary }]}>All Tariffs</Text>
						<Text style={[s.modalSub, { color: theme.colors.textSecondary }]}>
							{tariffs.length} tariff{tariffs.length !== 1 ? "s" : ""} across {allGroupsMeta.length}{" "}
							month{allGroupsMeta.length !== 1 ? "s" : ""}
						</Text>
					</View>
				</View>

				{/* Search bar */}
				<View style={[s.searchWrap, { borderBottomColor: theme.colors.divider1 }]}>
					<View
						style={[
							s.searchBar,
							{ backgroundColor: theme.colors.card2, borderColor: theme.colors.divider1 },
						]}
					>
						<SearchIcon color={theme.colors.textSecondary} size={14} />
						<TextInput
							value={search}
							onChangeText={setSearch}
							placeholder="Search location, month or currency…"
							placeholderTextColor={theme.colors.textSecondary}
							style={[s.searchInput, { color: theme.colors.textPrimary }]}
							returnKeyType="search"
							autoCorrect={false}
						/>
						{search.length > 0 && (
							<TouchableOpacity
								onPress={() => setSearch("")}
								hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
							>
								<CloseIcon color={theme.colors.textSecondary} size={12} />
							</TouchableOpacity>
						)}
					</View>
					{search.trim() !== "" && (
						<Text style={[s.searchCount, { color: theme.colors.textSecondary }]}>
							{filtered.length} of {tariffs.length} tariff{tariffs.length !== 1 ? "s" : ""} match
						</Text>
					)}
				</View>

				{/* Grouped list */}
				<ScrollView
					style={{ flex: 1 }}
					contentContainerStyle={s.modalBody}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
				>
					{groups.length === 0 && (
						<View style={s.noResults}>
							<Text style={[s.noResultsText, { color: theme.colors.textPrimary }]}>
								No tariffs match "{search}"
							</Text>
							<TouchableOpacity onPress={() => setSearch("")}>
								<Text
									style={{
										fontSize: rfFromPx(12),
										color: theme.colors.primaryBrand,
										marginTop: hpFromPx(4),
									}}
								>
									Clear search
								</Text>
							</TouchableOpacity>
						</View>
					)}

					{groups.map((group, gi) => {
						const collapsed = !!collapsedMonths[group.sortKey];
						return (
							<View
								key={group.sortKey}
								style={{ marginBottom: gi < groups.length - 1 ? hpFromPx(20) : 0 }}
							>
								<MonthHeader
									label={group.label}
									count={group.items.length}
									collapsed={collapsed}
									onToggle={() => toggleMonth(group.sortKey)}
									theme={theme}
								/>
								{!collapsed && (
									<View style={{ gap: hpFromPx(6), marginTop: hpFromPx(6) }}>
										{group.items.map((item) => (
											<TariffCard
												key={item._id}
												item={item}
												expanded={expandedId === item._id}
												onToggle={() => setExpandedId(expandedId === item._id ? null : item._id)}
												onEdit={(t) => {
													onEditTariff?.(t);
													onClose();
												}}
												theme={theme}
											/>
										))}
									</View>
								)}
							</View>
						);
					})}
				</ScrollView>
			</SafeAreaView>
		</Modal>
	);
};

// ── Main Component ────────────────────────────────────────────────────────────

export default function TariffReviewStep({ theme, userId, refreshKey, onEditTariff }) {
	const [tariffs, setTariffs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [expandedId, setExpandedId] = useState(null);
	const [showAll, setShowAll] = useState(false);
	const [collapsedMonths, setCollapsedMonths] = useState({});

	const toggleMonth = (key) => setCollapsedMonths((prev) => ({ ...prev, [key]: !prev[key] }));

	const fetchTariffs = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const response = await getEnergyCost(userId);
			if (response?.success === true) {
				const raw = response?.data ?? [];
				setTariffs(Array.isArray(raw) ? raw : raw ? [raw] : []);
			} else {
				setError(response?.data?.message ?? "Failed to load tariffs.");
			}
		} catch {
			setError("Could not load tariffs. Tap refresh to try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchTariffs();
	}, [fetchTariffs, refreshKey]);

	const PREVIEW_MONTHS = 2;
	const allGroups = buildGroups(tariffs);
	const previewGroups = allGroups.slice(0, PREVIEW_MONTHS);
	const hiddenMonthCount = allGroups.length - PREVIEW_MONTHS;
	const hiddenTariffCount =
		tariffs.length - previewGroups.reduce((s, g) => s + g.items.length, 0);

	return (
		<View>
			{/* All Tariffs full-screen modal */}
			<AllTariffsModal
				visible={showAll}
				tariffs={tariffs}
				theme={theme}
				onClose={() => setShowAll(false)}
				onEditTariff={onEditTariff}
			/>

			{/* Section header */}
			<View style={s.sectionHeader}>
				<View style={{ flexDirection: "row", alignItems: "center", gap: wpFromPx(7) }}>
					<Text style={[s.sectionLabel, { color: theme.colors.textSecondary }]}>SAVED TARIFFS</Text>
					{!loading && tariffs.length > 0 && (
						<View
							style={[
								s.countPill,
								{
									backgroundColor: `${theme.colors.primaryBrand}18`,
									borderColor: `${theme.colors.primaryBrand}33`,
								},
							]}
						>
							<Text style={[s.countPillText, { color: theme.colors.primaryBrand }]}>
								{tariffs.length}
							</Text>
						</View>
					)}
				</View>
				<TouchableOpacity
					onPress={fetchTariffs}
					disabled={loading}
					style={[
						s.refreshBtn,
						{
							borderColor: theme.colors.divider1,
							backgroundColor: theme.colors.card2,
							opacity: loading ? 0.5 : 1,
						},
					]}
				>
					{loading ? (
						<ActivityIndicator size="small" color={theme.colors.textSecondary} />
					) : (
						<Text style={{ color: theme.colors.textSecondary, fontSize: rfFromPx(13) }}>↻</Text>
					)}
				</TouchableOpacity>
			</View>

			{/* Loading */}
			{loading && (
				<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(12) }}>
					{[1, 2].map((i) => (
						<View key={i} style={[s.skeleton, { backgroundColor: theme.colors.card2 }]} />
					))}
				</View>
			)}

			{/* Error */}
			{!loading && error && (
				<View style={[s.errorBox, { borderColor: "rgba(217,45,32,0.2)" }]}>
					<Text style={s.errorText}>{error}</Text>
				</View>
			)}

			{/* Empty */}
			{!loading && !error && tariffs.length === 0 && (
				<View style={[s.emptyBox, { backgroundColor: theme.colors.card2 }]}>
					<View style={[s.emptyIcon, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
						<Text style={{ fontSize: rfFromPx(18), color: theme.colors.primaryBrand }}>⚡</Text>
					</View>
					<Text style={[s.emptyTitle, { color: theme.colors.textPrimary }]}>No tariffs yet</Text>
					<Text style={[s.emptySub, { color: theme.colors.textSecondary }]}>
						Add your first electricity tariff to start tracking energy costs.
					</Text>
				</View>
			)}

			{/* Preview: most recent month groups */}
			{!loading && !error && previewGroups.length > 0 && (
				<View style={{ marginBottom: hpFromPx(10) }}>
					{previewGroups.map((group, gi) => {
						const collapsed = !!collapsedMonths[group.sortKey];
						return (
							<View
								key={group.sortKey}
								style={{ marginBottom: gi < previewGroups.length - 1 ? hpFromPx(14) : hpFromPx(8) }}
							>
								<MonthHeader
									label={group.label}
									count={group.items.length}
									collapsed={collapsed}
									onToggle={() => toggleMonth(group.sortKey)}
									theme={theme}
								/>
								{!collapsed && (
									<View style={{ gap: hpFromPx(6) }}>
										{group.items.map((item) => (
											<TariffCard
												key={item._id}
												item={item}
												expanded={expandedId === item._id}
												onToggle={() => setExpandedId(expandedId === item._id ? null : item._id)}
												onEdit={onEditTariff}
												theme={theme}
											/>
										))}
									</View>
								)}
							</View>
						);
					})}

					{/* "View all" banner when there are more months */}
					{hiddenMonthCount > 0 ? (
						<TouchableOpacity
							onPress={() => setShowAll(true)}
							activeOpacity={0.75}
							style={[
								s.viewAllBanner,
								{ backgroundColor: "rgba(201,146,42,0.06)", borderColor: "rgba(201,146,42,0.3)" },
							]}
						>
							<View style={[s.viewAllIconBox, { backgroundColor: "rgba(201,146,42,0.12)" }]}>
								<CalendarIcon color={theme.colors.primaryBrand} size={13} />
							</View>
							<View style={{ flex: 1 }}>
								<Text style={[s.viewAllTitle, { color: theme.colors.textPrimary }]}>
									+{hiddenTariffCount} more tariff{hiddenTariffCount !== 1 ? "s" : ""}
								</Text>
								<Text style={[s.viewAllSub, { color: theme.colors.textSecondary }]}>
									across {hiddenMonthCount} older month{hiddenMonthCount !== 1 ? "s" : ""}
								</Text>
							</View>
							<View style={{ flexDirection: "row", alignItems: "center", gap: wpFromPx(3) }}>
								<Text style={[s.viewAllLink, { color: theme.colors.primaryBrand }]}>View all</Text>
								<ChevronRightIcon color={theme.colors.primaryBrand} size={13} />
							</View>
						</TouchableOpacity>
					) : (
						/* View all link even when <= 2 months */
						<TouchableOpacity
							onPress={() => setShowAll(true)}
							activeOpacity={0.7}
							style={{
								flexDirection: "row",
								alignItems: "center",
								gap: wpFromPx(3),
								paddingVertical: hpFromPx(4),
								paddingHorizontal: wpFromPx(2),
							}}
						>
							<Text style={[s.viewAllLink, { color: theme.colors.primaryBrand }]}>
								View all in full screen
							</Text>
							<ChevronRightIcon color={theme.colors.primaryBrand} size={12} />
						</TouchableOpacity>
					)}
				</View>
			)}

			{/* Divider + hint */}
			<View style={s.divider}>
				<View style={[s.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
				<Text style={[s.dividerLabel, { color: theme.colors.textSecondary }]}>ADD NEW</Text>
				<View style={[s.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
			</View>
			<Text style={[s.hint, { color: theme.colors.textSecondary }]}>
				Tap{" "}
				<Text style={{ fontWeight: "700", color: theme.colors.textPrimary }}>Set up tariff</Text>{" "}
				below to add a new electricity tariff for a location.
			</Text>
		</View>
	);
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: hpFromPx(10),
	},
	sectionLabel: { fontSize: rfFromPx(11), fontWeight: "700", letterSpacing: 0.8 },
	countPill: {
		borderWidth: 1,
		borderRadius: 999,
		paddingHorizontal: wpFromPx(6),
		paddingVertical: hpFromPx(1),
	},
	countPillText: { fontSize: rfFromPx(10), fontWeight: "700" },
	refreshBtn: {
		width: wpFromPx(28),
		height: wpFromPx(28),
		borderRadius: wpFromPx(7),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},

	skeleton: {
		height: hpFromPx(64),
		borderRadius: wpFromPx(12),
		marginBottom: hpFromPx(6),
		opacity: 0.6,
	},

	errorBox: {
		padding: wpFromPx(12),
		backgroundColor: "rgba(217,45,32,0.06)",
		borderWidth: 1,
		borderRadius: wpFromPx(10),
		marginBottom: hpFromPx(12),
	},
	errorText: { fontSize: rfFromPx(12), color: "#D92D20" },

	emptyBox: {
		alignItems: "center",
		padding: wpFromPx(20),
		borderRadius: wpFromPx(14),
		marginBottom: hpFromPx(12),
		gap: hpFromPx(8),
	},
	emptyIcon: {
		width: wpFromPx(40),
		height: wpFromPx(40),
		borderRadius: wpFromPx(12),
		alignItems: "center",
		justifyContent: "center",
	},
	emptyTitle: { fontSize: rfFromPx(13), fontWeight: "600" },
	emptySub: { fontSize: rfFromPx(11), textAlign: "center", lineHeight: rfFromPx(16) },

	card: { borderWidth: 1, borderRadius: wpFromPx(12), overflow: "hidden", marginBottom: 0 },
	cardRow: {
		flexDirection: "row",
		alignItems: "center",
		padding: wpFromPx(11),
		gap: wpFromPx(9),
	},
	iconBox: {
		width: wpFromPx(30),
		height: wpFromPx(30),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
	},
	locRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		marginBottom: hpFromPx(2),
	},
	locText: { fontSize: rfFromPx(12), fontWeight: "700", flex: 1 },
	metaRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		flexWrap: "wrap",
		marginTop: hpFromPx(2),
	},
	currPill: { paddingHorizontal: wpFromPx(7), paddingVertical: hpFromPx(1), borderRadius: 999 },
	currText: { fontSize: rfFromPx(10), fontWeight: "700" },
	metaText: { fontSize: rfFromPx(10) },
	actionBtn: {
		width: wpFromPx(27),
		height: wpFromPx(27),
		borderRadius: wpFromPx(7),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},

	slabTable: {
		paddingHorizontal: wpFromPx(12),
		paddingBottom: hpFromPx(10),
		borderTopWidth: 1,
	},
	slabHead: { flexDirection: "row", paddingTop: hpFromPx(8), paddingBottom: hpFromPx(4) },
	slabHeadText: { flex: 1, fontSize: rfFromPx(8.5), fontWeight: "700", letterSpacing: 0.4 },
	slabRow: { flexDirection: "row", paddingVertical: hpFromPx(5), borderTopWidth: 1 },
	slabCell: { flex: 1, fontSize: rfFromPx(11) },

	previewMonthHeader: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(7),
		marginBottom: hpFromPx(8),
	},
	monthHeader: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(7),
		paddingVertical: hpFromPx(6),
	},
	monthIconBox: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	monthLabel: { fontSize: rfFromPx(13), fontWeight: "700" },
	monthPill: {
		borderWidth: 1,
		borderRadius: 999,
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(1),
	},
	monthPillText: { fontSize: rfFromPx(10), fontWeight: "700" },
	monthLine: { flex: 1, height: 1 },

	viewAllBanner: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(12),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
		borderStyle: "dashed",
	},
	viewAllIconBox: {
		width: wpFromPx(28),
		height: wpFromPx(28),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	viewAllTitle: { fontSize: rfFromPx(12), fontWeight: "700" },
	viewAllSub: { fontSize: rfFromPx(10.5), marginTop: hpFromPx(1) },
	viewAllLink: { fontSize: rfFromPx(11), fontWeight: "600" },

	divider: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		marginBottom: hpFromPx(4),
	},
	dividerLine: { flex: 1, height: 1 },
	dividerLabel: { fontSize: rfFromPx(10), fontWeight: "600", letterSpacing: 0.6 },
	hint: { fontSize: rfFromPx(11), lineHeight: rfFromPx(16), marginTop: hpFromPx(8) },

	// Modal styles
	modalRoot: { flex: 1 },
	modalHeader: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		paddingHorizontal: wpFromPx(16),
		paddingVertical: hpFromPx(12),
		borderBottomWidth: 1,
	},
	backBtn: {
		width: wpFromPx(32),
		height: wpFromPx(32),
		borderRadius: wpFromPx(9),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	modalTitle: { fontSize: rfFromPx(16), fontWeight: "700" },
	modalSub: { fontSize: rfFromPx(11), marginTop: hpFromPx(1) },
	searchWrap: {
		paddingHorizontal: wpFromPx(16),
		paddingVertical: hpFromPx(10),
		borderBottomWidth: 1,
	},
	searchBar: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		paddingHorizontal: wpFromPx(10),
		paddingVertical: hpFromPx(8),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
	},
	searchInput: { flex: 1, fontSize: rfFromPx(13), padding: 0, margin: 0 },
	searchCount: { fontSize: rfFromPx(10.5), marginTop: hpFromPx(5) },
	modalBody: { padding: wpFromPx(16), paddingBottom: hpFromPx(32) },
	noResults: { alignItems: "center", paddingTop: hpFromPx(40) },
	noResultsText: { fontSize: rfFromPx(13), fontWeight: "600" },
});
