// components/dashBoard/costSavings/CostConfigSheet.js

import React, { useEffect, useState, useCallback } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ScrollView,
	KeyboardAvoidingView,
	Platform,
	ActivityIndicator,
	Keyboard,
} from "react-native";
import { useSelector } from "react-redux";
import { useTheme, useHierarchy, elementProps, ArrowIcon } from "@packages/shared";
import { useCostConfig } from "@packages/shared/src/dashboard/src/hooks/useCostConfig";

import TariffReviewStep from "./steps/TariffReviewStep";
import LevelPicker from "./steps/LevelPicker";
import HierarchyPickerForLevel from "./steps/HierarchyPickerForLevel";
import TariffEditor from "./steps/TariffEditor";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { Dimensions } from "react-native";
const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const STEP_LABELS = [
	{ n: 1, label: "Level" },
	{ n: 2, label: "Location" },
	{ n: 3, label: "Tariff" },
];

// ─── Step pills ───────────────────────────────────────────────────────────────

const StepPills = ({ step, theme }) => (
	<View style={[styles.pillsWrap, { backgroundColor: theme.colors.cardPassive }]}>
		{STEP_LABELS.map(({ n, label }) => {
			const isActive = step === n;
			const isDone = step > n;
			return (
				<View
					key={n}
					style={[
						styles.pill,
						{ backgroundColor: isActive ? theme.colors.primaryBrand : "transparent" },
					]}
				>
					<Text
						style={[
							styles.pillText,
							{
								color: isActive
									? "#fff"
									: isDone
									? theme.colors.primaryBrand
									: theme.colors.textSecondary,
							},
						]}
					>
						{isDone ? "✓ " : `${n}. `}
						{label}
					</Text>
				</View>
			);
		})}
	</View>
);

// ─── Header ───────────────────────────────────────────────────────────────────

const Header = ({ theme, title, subtitle, onClose, saving }) => (
	<View style={styles.header}>
		<View style={{ flex: 1 }}>
			<Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
			<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>
		</View>
		<TouchableOpacity
			onPress={onClose}
			disabled={saving}
			hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
			style={[styles.closeBtn, { borderColor: theme.colors.divider1, opacity: saving ? 0.4 : 1 }]}
		>
			<Text
				style={{ color: theme.colors.primaryBrand, fontSize: rfFromPx(15), fontWeight: "600" }}
			>
				✕
			</Text>
		</TouchableOpacity>
	</View>
);

// ─── Main sheet content ───────────────────────────────────────────────────────

export default function CostConfigSheet({ onClose, onSaved }) {
	const { theme } = useTheme();
	const { getHierarchyLevels } = useHierarchy();
	const userId = useSelector((s) => s.user_state.profileInfo?._id);

	const { saveTariff, saving, saveError } = useCostConfig({
		userId,
		onSuccess: () => {
			onSaved?.();
			onClose?.();
		},
	});

	// ── State ────────────────────────────────────────────────────────────────
	const [step, setStep] = useState(0);
	const [refreshKey, setRefreshKey] = useState(0);
	const [levels, setLevels] = useState([]);
	const [selectedLevel, setSelectedLevel] = useState(null);
	const [selectedNode, setSelectedNode] = useState(null);
	const [billMonth, setBillMonth] = useState(() => {
		const d = new Date();
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
	});
	const [currency, setCurrency] = useState("INR");
	const [slabs, setSlabs] = useState([
		{ id: 1, from: 1, to: 100, rate: "" },
		{ id: 2, from: 101, to: 200, rate: "" },
	]);

	// ── Load hierarchy levels once ────────────────────────────────────────────
	useEffect(() => {
		getHierarchyLevels(false).then((res) => {
			const raw = res?.data ?? [];
			setLevels(
				raw.map((item) =>
					typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
				),
			);
		});
	}, []);

	// ── Derived ──────────────────────────────────────────────────────────────
	const canContinue =
		step === 0
			? true
			: step === 1
			? !!selectedLevel
			: step === 2
			? !!selectedNode
			: slabs.every((s) => s.from !== "" && s.to !== "" && s.rate !== "");

	const subtitle =
		step === 0
			? "Your configured tariffs"
			: step === 1
			? "Pick which level your bill applies to"
			: step === 2
			? `Pick the ${selectedLevel?.value ?? "location"} to tariff`
			: "Enter the latest bill slabs";

	const title = step === 0 ? "Electricity Tariffs" : "Set electricity tariff";

	const primaryLabel =
		step === 0 ? "+ Set up tariff" : step < 3 ? "Continue" : saving ? "Saving…" : "Save tariff";

	// ── Edit existing tariff — jump to step 3 pre-filled ─────────────────────
	const handleEditTariff = useCallback((item) => {
		const yr  = item.year  ?? new Date().getFullYear();
		const mon = item.month ?? (new Date().getMonth() + 1);
		setBillMonth(`${yr}-${String(mon).padStart(2, "0")}`);
		setCurrency(item.currency ?? "INR");
		setSlabs(
			(item.slabs ?? []).length > 0
				? item.slabs.map((s, i) => ({
						id:   Date.now() + i,
						from: s.from_kwh ?? 0,
						to:   s.to_kwh === null ? "" : (s.to_kwh ?? ""),
						rate: s.cost_per_kwh ?? "",
				  }))
				: [{ id: Date.now(), from: 1, to: 100, rate: "" }],
		);
		const locPath = Array.isArray(item.location_path)
			? item.location_path.join(" › ")
			: (item.location_path ?? "");
		setSelectedNode({
			id:         item.parent_location_id,
			name:       locPath || item.location_name || "Selected location",
			path:       locPath,
			applyToAll: false,
		});
		setSelectedLevel(null);
		setStep(3);
	}, []);

	// ── Handlers ─────────────────────────────────────────────────────────────
	const handleClose = useCallback(() => {
		if (saving) return;
		Keyboard.dismiss();
		onClose?.();
	}, [saving, onClose]);

	const handleBack = () => {
		// Step 3 always returns to review list (covers both add and edit flows)
		if (step === 1 || step === 3) {
			setStep(0);
			return;
		}
		setStep((s) => Math.max(0, s - 1));
	};

	const handlePrimary = async () => {
		if (step === 0) {
			setStep(1);
			return;
		}
		if (step < 3) {
			setStep((s) => s + 1);
			return;
		}

		// Step 3 → save
		await saveTariff({
			levelType: selectedLevel.value,
			levelIndex: selectedLevel.index,
			locationId: selectedNode.id,
			levelRootId: selectedNode.levelRootId ?? null,
			locationName: selectedNode.name,
			locationPath: selectedNode.path,
			applyToAll: selectedNode.applyToAll ?? false,
			billMonth,
			currency,
			slabs: slabs.map((s) => ({
				from: Number(s.from),
				to: Number(s.to),
				rate: Number(s.rate),
			})),
		});

		setRefreshKey((k) => k + 1);
	};

	return (
		<View
			{...elementProps("CostConfigSheet")}
			style={[styles.container, { backgroundColor: theme.colors.card1 }]}
		>
			<Header
				theme={theme}
				title={title}
				subtitle={subtitle}
				onClose={handleClose}
				saving={saving}
			/>

			{step > 0 && <StepPills step={step} theme={theme} />}

			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				style={{ flex: 1, paddingBottom: 80 }}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
			>
				<ScrollView
					contentContainerStyle={styles.body}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					{step === 0 && (
						<TariffReviewStep
							theme={theme}
							userId={userId}
							refreshKey={refreshKey}
							onEditTariff={handleEditTariff}
						/>
					)}
					{step === 1 && (
						<LevelPicker
							theme={theme}
							levels={levels}
							selected={selectedLevel}
							onSelect={setSelectedLevel}
						/>
					)}
					{step === 2 && (
						<HierarchyPickerForLevel
							theme={theme}
							targetLevel={selectedLevel}
							selected={selectedNode}
							onSelect={setSelectedNode}
						/>
					)}
					{step === 3 && (
						<TariffEditor
							theme={theme}
							location={selectedNode}
							slabs={slabs}
							setSlabs={setSlabs}
							currency={currency}
							setCurrency={setCurrency}
							billMonth={billMonth}
							setBillMonth={setBillMonth}
						/>
					)}
				</ScrollView>

				{/* Footer */}
				<View style={[styles.footer, { borderTopColor: theme.colors.divider1 }]}>
					{step === 3 && saveError && (
						<View style={styles.errorBox}>
							<Text style={styles.errorText}>{saveError}</Text>
						</View>
					)}

					<View style={styles.footerRow}>
						{step > 0 && (
							<TouchableOpacity
								onPress={handleBack}
								disabled={saving}
								activeOpacity={0.7}
								style={[
									styles.backBtn,
									{
										borderColor: theme.colors.divider1,
										backgroundColor: theme.colors.card1,
										opacity: saving ? 0.4 : 1,
									},
								]}
							>
								<ArrowIcon direction="left" color={theme.colors.textPrimary} height={10} />
								<Text style={[styles.backBtnText, { color: theme.colors.textPrimary }]}>Back</Text>
							</TouchableOpacity>
						)}

						<TouchableOpacity
							onPress={handlePrimary}
							disabled={(step > 0 && !canContinue) || saving}
							activeOpacity={0.85}
							style={[
								styles.primaryBtn,
								{
									backgroundColor:
										(canContinue || step === 0) && !saving
											? theme.colors.primaryBrand
											: theme.colors.cardPassive,
								},
							]}
						>
							{saving && step === 3 && (
								<ActivityIndicator size="small" color="#fff" style={{ marginRight: 6 }} />
							)}
							<Text
								style={[
									styles.primaryBtnText,
									{
										color: (canContinue || step === 0) && !saving ? "#fff" : theme.colors.textSecondary,
									},
								]}
							>
								{primaryLabel}
							</Text>
							{step > 0 && step < 3 && (
								<ArrowIcon
									direction="right"
									color={canContinue ? "#fff" : theme.colors.textSecondary}
									height={10}
								/>
							)}
						</TouchableOpacity>
					</View>
				</View>
			</KeyboardAvoidingView>
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	// Container — no border radius or handle; BottomPopup owns those
	container: {
		flex: 1,
		overflow: "hidden",
	},

	header: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingHorizontal: wpFromPx(20),
		paddingTop: hpFromPx(16),
		paddingBottom: hpFromPx(12),
		gap: wpFromPx(12),
	},
	title: {
		fontSize: rfFromPx(17),
		fontWeight: "700",
	},
	subtitle: {
		fontSize: rfFromPx(12),
		marginTop: hpFromPx(3),
	},
	closeBtn: {
		width: wpFromPx(30),
		height: wpFromPx(30),
		borderRadius: wpFromPx(15),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},

	pillsWrap: {
		flexDirection: "row",
		gap: wpFromPx(6),
		padding: wpFromPx(6),
		marginHorizontal: wpFromPx(20),
		borderRadius: wpFromPx(12),
		marginBottom: hpFromPx(10),
	},
	pill: {
		flex: 1,
		paddingVertical: hpFromPx(7),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
	},
	pillText: {
		fontSize: rfFromPx(11),
		fontWeight: "600",
	},

	body: {
		paddingHorizontal: wpFromPx(20),
		paddingBottom: hpFromPx(16),
	},

	footer: {
		paddingHorizontal: wpFromPx(20),
		paddingTop: hpFromPx(12),
		paddingBottom: hpFromPx(20),
		borderTopWidth: StyleSheet.hairlineWidth,
	},
	footerRow: {
		flexDirection: "row",
		gap: wpFromPx(10),
	},
	backBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		paddingHorizontal: wpFromPx(16),
		paddingVertical: hpFromPx(11),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
	},
	backBtnText: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},
	primaryBtn: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: wpFromPx(6),
		paddingVertical: hpFromPx(11),
		borderRadius: wpFromPx(10),
	},
	primaryBtnText: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
	},

	errorBox: {
		backgroundColor: "rgba(217,45,32,0.08)",
		borderColor: "rgba(217,45,32,0.25)",
		borderWidth: 1,
		borderRadius: wpFromPx(9),
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(8),
		marginBottom: hpFromPx(10),
	},
	errorText: {
		fontSize: rfFromPx(12),
		color: "#D92D20",
		lineHeight: rfFromPx(17),
	},
});
