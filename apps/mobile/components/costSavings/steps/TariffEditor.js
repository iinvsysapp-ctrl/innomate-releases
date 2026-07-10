// components/dashBoard/CostSavings/steps/TariffEditor.jsx

import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";
import { LocationIcon } from "@packages/shared";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const CURRENCIES = [
	{ code: "INR", symbol: "₹" },
	{ code: "USD", symbol: "$" },
	{ code: "EUR", symbol: "€" },
	{ code: "AED", symbol: "د.إ" },
];

// ─── Simple month picker (text input, YYYY-MM format) ────────────────────────
// On real RN, you'd swap this for @react-native-community/datetimepicker or
// a month-picker library. Keeping it simple text-input for now.

const MonthInput = ({ value, onChange, theme }) => (
	<TextInput
		value={value}
		onChangeText={onChange}
		placeholder="YYYY-MM"
		placeholderTextColor={theme.colors.textSecondary}
		style={[
			styles.input,
			{
				backgroundColor: theme.colors.card1,
				borderColor: theme.colors.divider1,
				color: theme.colors.textPrimary,
			},
		]}
	/>
);

// ─── Currency picker (segmented buttons) ─────────────────────────────────────

const CurrencyPicker = ({ value, onChange, theme }) => (
	<View
		style={[
			styles.currencyRow,
			{
				backgroundColor: theme.colors.card2,
				borderColor: theme.colors.divider1,
			},
		]}
	>
		{CURRENCIES.map((c) => {
			const isActive = value === c.code;
			return (
				<TouchableOpacity
					key={c.code}
					onPress={() => onChange(c.code)}
					activeOpacity={0.8}
					style={[
						styles.currencyBtn,
						{
							backgroundColor: isActive ? theme.colors.primaryBrand : "transparent",
						},
					]}
				>
					<Text
						style={{
							color: isActive ? "#fff" : theme.colors.textPrimary,
							fontSize: rfFromPx(11),
							fontWeight: "600",
						}}
					>
						{c.symbol} {c.code}
					</Text>
				</TouchableOpacity>
			);
		})}
	</View>
);

// ─── Slab row ─────────────────────────────────────────────────────────────────

const SlabRow = ({ slab, idx, theme, canRemove, onUpdate, onRemove }) => (
	<View
		style={[
			styles.slabRow,
			{
				backgroundColor: theme.colors.card1,
				borderColor: theme.colors.divider1,
			},
		]}
	>
		<View style={[styles.slabNum, { backgroundColor: "rgba(201,146,42,0.1)" }]}>
			<Text
				style={{
					color: theme.colors.primaryBrand,
					fontSize: rfFromPx(10),
					fontWeight: "700",
				}}
			>
				{idx + 1}
			</Text>
		</View>

		<TextInput
			value={String(slab.from)}
			onChangeText={(v) => onUpdate("from", v)}
			placeholder="1"
			placeholderTextColor={theme.colors.textSecondary}
			keyboardType="numeric"
			style={[
				styles.slabInput,
				{
					backgroundColor: theme.colors.card2,
					borderColor: theme.colors.divider1,
					color: theme.colors.textPrimary,
				},
			]}
		/>
		<Text style={[styles.slabSep, { color: theme.colors.textSecondary }]}>to</Text>
		<TextInput
			value={String(slab.to)}
			onChangeText={(v) => onUpdate("to", v)}
			placeholder="100"
			placeholderTextColor={theme.colors.textSecondary}
			keyboardType="numeric"
			style={[
				styles.slabInput,
				{
					backgroundColor: theme.colors.card2,
					borderColor: theme.colors.divider1,
					color: theme.colors.textPrimary,
				},
			]}
		/>
		<Text style={[styles.slabSep, { color: theme.colors.textSecondary }]}>@</Text>
		<TextInput
			value={String(slab.rate)}
			onChangeText={(v) => onUpdate("rate", v)}
			placeholder="2.25"
			placeholderTextColor={theme.colors.textSecondary}
			keyboardType="decimal-pad"
			style={[
				styles.slabInput,
				styles.slabRate,
				{
					backgroundColor: theme.colors.card2,
					borderColor: theme.colors.divider1,
					color: theme.colors.textPrimary,
				},
			]}
		/>

		{canRemove && (
			<TouchableOpacity
				onPress={onRemove}
				hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
				style={styles.removeBtn}
			>
				<Text style={{ color: "#D92D20", fontSize: rfFromPx(13), fontWeight: "700" }}>×</Text>
			</TouchableOpacity>
		)}
	</View>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function TariffEditor({
	theme,
	location,
	slabs,
	setSlabs,
	currency,
	setCurrency,
	billMonth,
	setBillMonth,
}) {
	const updateSlab = (id, field, value) =>
		setSlabs(slabs.map((s) => (s.id === id ? { ...s, [field]: value } : s)));

	const addSlab = () => {
		const last = slabs[slabs.length - 1];
		const nextFrom = last ? Number(last.to) + 1 : 1;
		setSlabs([...slabs, { id: Date.now(), from: nextFrom, to: nextFrom + 99, rate: "" }]);
	};

	const removeSlab = (id) => setSlabs(slabs.filter((s) => s.id !== id));

	return (
		<View>
			{/* Location chip */}
			<View
				style={[
					styles.locationChip,
					{
						backgroundColor: "rgba(201,146,42,0.08)",
						borderColor: "rgba(201,146,42,0.25)",
					},
				]}
			>
				<View style={[styles.locationIcon, { backgroundColor: "rgba(201,146,42,0.18)" }]}>
					<LocationIcon color={theme.colors.primaryBrand} size={10} />
				</View>
				<View style={{ flex: 1 }}>
					<Text
						style={[styles.locationName, { color: theme.colors.textPrimary }]}
						numberOfLines={1}
					>
						{location?.name ?? "—"}
					</Text>
					<Text
						style={[styles.locationPath, { color: theme.colors.textSecondary }]}
						numberOfLines={1}
					>
						{location?.path ?? location?.type ?? ""}
					</Text>
				</View>
			</View>

			{/* Bill month + currency */}
			<View style={{ marginBottom: hpFromPx(14) }}>
				<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>BILL MONTH</Text>
				<MonthInput value={billMonth} onChange={setBillMonth} theme={theme} />
			</View>

			<View style={{ marginBottom: hpFromPx(14) }}>
				<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>CURRENCY</Text>
				<CurrencyPicker value={currency} onChange={setCurrency} theme={theme} />
			</View>

			{/* Slabs */}
			<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
				CONSUMPTION SLABS
			</Text>
			<View style={{ gap: hpFromPx(8), marginBottom: hpFromPx(10) }}>
				{slabs.map((s, idx) => (
					<SlabRow
						key={s.id}
						slab={s}
						idx={idx}
						theme={theme}
						canRemove={slabs.length > 1}
						onUpdate={(field, value) => updateSlab(s.id, field, value)}
						onRemove={() => removeSlab(s.id)}
					/>
				))}
			</View>

			<TouchableOpacity
				onPress={addSlab}
				activeOpacity={0.8}
				style={[styles.addBtn, { borderColor: theme.colors.primaryBrand }]}
			>
				<Text
					style={{ color: theme.colors.primaryBrand, fontSize: rfFromPx(12), fontWeight: "700" }}
				>
					＋ Add slab
				</Text>
			</TouchableOpacity>

			{/* Hint */}
			<View style={[styles.hintBox, { backgroundColor: theme.colors.card2 }]}>
				<Text style={{ color: theme.colors.primaryBrand, fontSize: rfFromPx(13) }}>⚡</Text>
				<Text style={[styles.hintText, { color: theme.colors.textSecondary }]}>
					Enter ranges from your latest bill — units 1–100 at ₹2.25, 101–200 at ₹4.50, etc.
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	locationChip: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
		padding: wpFromPx(10),
		borderWidth: 1,
		borderRadius: wpFromPx(10),
		marginBottom: hpFromPx(14),
	},
	locationIcon: {
		width: wpFromPx(30),
		height: wpFromPx(30),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
	},
	locationName: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
	},
	locationPath: {
		fontSize: rfFromPx(10),
		marginTop: hpFromPx(1),
	},

	fieldLabel: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		letterSpacing: 0.4,
		marginBottom: hpFromPx(4),
	},
	input: {
		height: hpFromPx(40),
		paddingHorizontal: wpFromPx(10),
		borderRadius: wpFromPx(8),
		borderWidth: 1,
		fontSize: rfFromPx(12),
	},
	currencyRow: {
		flexDirection: "row",
		padding: wpFromPx(4),
		borderRadius: wpFromPx(8),
		borderWidth: 1,
	},
	currencyBtn: {
		flex: 1,
		paddingVertical: hpFromPx(8),
		borderRadius: BORDER_RADIUS.sm,
		alignItems: "center",
	},

	slabRow: {
		flexDirection: "row",
		alignItems: "center",
		padding: wpFromPx(10),
		borderRadius: wpFromPx(10),
		borderWidth: 1,
		gap: wpFromPx(6),
	},
	slabNum: {
		width: wpFromPx(22),
		height: wpFromPx(22),
		borderRadius: wpFromPx(11),
		alignItems: "center",
		justifyContent: "center",
	},
	slabInput: {
		flex: 1,
		minWidth: 0,
		height: hpFromPx(40),
		paddingHorizontal: wpFromPx(8),
		borderWidth: 1,
		borderRadius: wpFromPx(7),
		fontSize: rfFromPx(12),
	},
	slabRate: {
		maxWidth: wpFromPx(70),
	},
	slabSep: {
		fontSize: rfFromPx(11),
	},
	removeBtn: {
		width: wpFromPx(26),
		height: wpFromPx(26),
		borderRadius: wpFromPx(7),
		backgroundColor: "rgba(217,45,32,0.08)",
		alignItems: "center",
		justifyContent: "center",
	},

	addBtn: {
		alignSelf: "flex-start",
		paddingHorizontal: wpFromPx(14),
		paddingVertical: hpFromPx(7),
		borderWidth: 1,
		borderStyle: "dashed",
		borderRadius: wpFromPx(999),
		marginBottom: hpFromPx(14),
	},

	hintBox: {
		flexDirection: "row",
		gap: wpFromPx(8),
		padding: wpFromPx(12),
		borderRadius: wpFromPx(10),
		alignItems: "flex-start",
	},
	hintText: {
		flex: 1,
		fontSize: rfFromPx(11),
		lineHeight: rfFromPx(16),
	},
});
