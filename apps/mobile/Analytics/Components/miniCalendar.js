/**
 * MiniCalendar.js – React Native
 *
 * Day-level date picker. Mirrors the web MiniCalendar component exactly:
 *  • Month navigation with ChevronLeft / ChevronRight
 *  • 7-column grid of day cells
 *  • Selected day highlighted with primaryBrand color
 *  • Disabled days outside min/max range
 *  • "Today" shortcut at the bottom
 */

import React, { useState } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
	buildCalendarCells,
	DAY_NAMES_SHORT,
	isDateDisabled,
	MONTH_NAMES,
} from "./exportStatisticsUtilss";
import { elementProps } from "@packages/shared";

// ─── Chevron icons (SVG-free, text-based) ─────────────────────────────────────
const ChevronLeft = ({ color = "#78716c", size = 15 }) => (
	<Text style={{ fontSize: size, color, lineHeight: size + 4, fontWeight: "600" }}>{"‹"}</Text>
);
const ChevronRight = ({ color = "#78716c", size = 15 }) => (
	<Text style={{ fontSize: size, color, lineHeight: size + 4, fontWeight: "600" }}>{"›"}</Text>
);

export default function MiniCalendar({ value, onChange, onClose, minDate, maxDate, theme }) {
	const today = new Date();
	const initial = value ? new Date(value) : today;
	const [viewYear, setViewYear] = useState(initial.getFullYear());
	const [viewMonth, setViewMonth] = useState(initial.getMonth());

	const cells = buildCalendarCells(viewYear, viewMonth);
	const selected = value ? new Date(value) : null;

	const isSelected = (d) =>
		selected &&
		selected.getFullYear() === viewYear &&
		selected.getMonth() === viewMonth &&
		selected.getDate() === d;

	const isCellDisabled = (d) => {
		if (!d) return true;
		return isDateDisabled(new Date(viewYear, viewMonth, d), minDate, maxDate);
	};

	const prevMonth = () => {
		if (viewMonth === 0) {
			setViewMonth(11);
			setViewYear((y) => y - 1);
		} else setViewMonth((m) => m - 1);
	};
	const nextMonth = () => {
		if (viewMonth === 11) {
			setViewMonth(0);
			setViewYear((y) => y + 1);
		} else setViewMonth((m) => m + 1);
	};

	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const divider = theme?.colors?.divider1 || "#e7e5e4";

	return (
		<View
			{...elementProps("MiniCalendar_Container")}
			style={[styles.container, { borderColor: divider, backgroundColor: theme.colors.card1 }]}
		>
			{/* ── Month navigation ── */}
			<View style={styles.navRow}>
				<TouchableOpacity
					{...elementProps("MiniCalendar_Button")}
					onPress={prevMonth}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={styles.navBtn}
				>
					<ChevronLeft color="#78716c" size={18} />
				</TouchableOpacity>
				<Text style={[styles.monthLabel, { color: textPrimary }]}>
					{MONTH_NAMES[viewMonth]} {viewYear}
				</Text>
				<TouchableOpacity
					{...elementProps("MiniCalendar_NextButton")}
					onPress={nextMonth}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					style={styles.navBtn}
				>
					<ChevronRight color="#78716c" size={18} />
				</TouchableOpacity>
			</View>

			{/* ── Day-of-week headers ── */}
			<View style={styles.dayHeaderRow}>
				{DAY_NAMES_SHORT.map((d) => (
					<View key={d} style={styles.dayHeaderCell}>
						<Text style={styles.dayHeaderText}>{d}</Text>
					</View>
				))}
			</View>

			{/* ── Calendar grid ── */}
			<View style={styles.grid}>
				{cells.map((d, i) => {
					const disabled = isCellDisabled(d);
					const selected = d && isSelected(d);
					return (
						<TouchableOpacity
							{...elementProps("MiniCalendar_DayButton")}
							key={i}
							disabled={!d || disabled}
							onPress={() => {
								if (d && !disabled) {
									onChange(new Date(viewYear, viewMonth, d));
									onClose();
								}
							}}
							style={[styles.dayCell, selected && { backgroundColor: primaryBrand }]}
							activeOpacity={0.7}
						>
							<Text
								style={[
									styles.dayCellText,
									!d && styles.emptyCellText,
									disabled && styles.disabledCellText,
									selected && styles.selectedCellText,
									!disabled && !selected && d && { color: textPrimary },
								]}
							>
								{d || ""}
							</Text>
						</TouchableOpacity>
					);
				})}
			</View>

			{/* ── Today shortcut ── */}
			<View style={[styles.todayRow, { borderTopColor: divider }]}>
				<TouchableOpacity
					{...elementProps("MiniCalendar_TodayButton")}
					onPress={() => {
						onChange(today);
						onClose();
					}}
				>
					<Text style={[styles.todayText, { color: primaryBrand }]}>Today</Text>
				</TouchableOpacity>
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
		width: 264,
		// Shadow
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
		marginBottom: 8,
	},
	navBtn: {
		padding: 4,
		borderRadius: 999,
	},
	monthLabel: {
		fontSize: 14,
		fontWeight: "700",
	},
	dayHeaderRow: {
		flexDirection: "row",
		marginBottom: 4,
	},
	dayHeaderCell: {
		flex: 1,
		alignItems: "center",
		paddingVertical: 4,
	},
	dayHeaderText: {
		fontSize: 10,
		fontWeight: "600",
		color: "#a8a29e",
	},
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
	},
	dayCell: {
		width: `${100 / 7}%`,
		aspectRatio: 1,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 999,
		marginVertical: 1,
	},
	dayCellText: {
		fontSize: 12,
		fontWeight: "500",
	},
	emptyCellText: {
		color: "transparent",
	},
	disabledCellText: {
		color: "#d4d4d4",
	},
	selectedCellText: {
		color: "#fff",
		fontWeight: "700",
	},
	todayRow: {
		borderTopWidth: 1,
		// marginTop: 8,
		paddingTop: 4,
		alignItems: "center",
	},
	todayText: {
		fontSize: 12,
		fontWeight: "600",
	},
});
