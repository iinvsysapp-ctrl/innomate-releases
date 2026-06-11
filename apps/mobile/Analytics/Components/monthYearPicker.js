/**
 * MonthYearPicker.js – React Native
 *
 * Month-level date picker. Mirrors the web MonthYearPicker component:
 *  • Year navigation with ChevronLeft / ChevronRight
 *  • 3-column grid of 12 month buttons
 *  • Selected month highlighted with primaryBrand color
 *  • Disabled months outside min/max range
 */

import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { isMonthDisabled, MONTH_NAMES } from "./exportStatisticsUtilss";
import { elementProps } from "@packages/shared";

const ChevronLeft = ({ color = "#78716c", size = 18 }) => (
	<Text style={{ fontSize: size, color, lineHeight: size + 4, fontWeight: "600" }}>{"‹"}</Text>
);
const ChevronRight = ({ color = "#78716c", size = 18 }) => (
	<Text style={{ fontSize: size, color, lineHeight: size + 4, fontWeight: "600" }}>{"›"}</Text>
);

export default function MonthYearPicker({
	value,
	onChange,
	onClose,
	minDate,
	maxDate,
	theme,
}) {
	const initial = value ? new Date(value) : new Date();
	const [viewYear, setViewYear] = useState(initial.getFullYear());

	const selected = value ? new Date(value) : null;
	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const divider = theme?.colors?.divider1 || "#e7e5e4";

	const isSelected = (m) =>
		selected && selected.getFullYear() === viewYear && selected.getMonth() === m;

	const isMthDisabled = (m) => isMonthDisabled(viewYear, m, minDate, maxDate);

	return (
		<View
			{...elementProps("MonthYearPicker_Container")}
			style={[styles.container, { borderColor: divider, backgroundColor: theme.colors.card1 }]}
		>
			{/* ── Year navigation ── */}
			<View style={styles.navRow}>
				<TouchableOpacity
					{...elementProps("MonthYearPicker_Button1")}
					onPress={() => setViewYear((y) => y - 1)}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={styles.navBtn}
				>
					<ChevronLeft color="#78716c" size={18} />
				</TouchableOpacity>
				<Text style={[styles.yearLabel, { color: textPrimary }]}>{viewYear}</Text>
				<TouchableOpacity
					{...elementProps("MonthYearPicker_Button2")}
					onPress={() => setViewYear((y) => y + 1)}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={styles.navBtn}
				>
					<ChevronRight color="#78716c" size={18} />
				</TouchableOpacity>
			</View>

			{/* ── Month grid ── */}
			<View style={styles.grid}>
				{MONTH_NAMES.map((name, i) => {
					const disabled = isMthDisabled(i);
					const sel = isSelected(i);
					return (
						<TouchableOpacity
							{...elementProps("MonthYearPicker_Button3")}
							key={name}
							disabled={disabled}
							onPress={() => {
								if (!disabled) {
									onChange(new Date(viewYear, i, 1));
									onClose();
								}
							}}
							style={[
								styles.monthCell,
								sel && { backgroundColor: primaryBrand },
								disabled && styles.monthCellDisabled,
							]}
							activeOpacity={0.7}
						>
							<Text
								style={[
									styles.monthCellText,
									{ color: textPrimary },
									sel && styles.selectedText,
									disabled && styles.disabledText,
								]}
							>
								{name}
							</Text>
						</TouchableOpacity>
					);
				})}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		backgroundColor: "#fff",
		borderRadius: 16,
		borderWidth: 1,
		padding: 12,
		width: 230,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.13,
		shadowRadius: 16,
		elevation: 8,
	},
	navRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 12,
	},
	navBtn: {
		padding: 4,
		borderRadius: 999,
	},
	yearLabel: {
		fontSize: 14,
		fontWeight: "700",
	},
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: 4,
	},
	monthCell: {
		width: "30%",
		paddingVertical: 8,
		paddingHorizontal: 4,
		borderRadius: 12,
		alignItems: "center",
		marginHorizontal: "1.5%",
		marginVertical: 2,
	},
	monthCellDisabled: {
		opacity: 0.35,
	},
	monthCellText: {
		fontSize: 12,
		fontWeight: "600",
	},
	selectedText: {
		color: "#fff",
	},
	disabledText: {
		color: "#d4d4d4",
	},
});
