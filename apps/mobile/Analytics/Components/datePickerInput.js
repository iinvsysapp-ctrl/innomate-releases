/**
 * DatePickerInput.js – React Native
 *
 * A pressable field that opens either MiniCalendar (day mode) or
 * MonthYearPicker (month mode) in a bottom-anchored overlay Modal.
 *
 * Mirrors the web DatePickerInput exactly:
 *  • Calendar icon + formatted value / placeholder
 *  • Border highlight + background tint when open
 *  • Animated fade-in dropdown
 */

import React, { useRef, useState } from "react";
import {
	Animated,
	Modal,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import MiniCalendar from "./miniCalendar";
import MonthYearPicker from "./monthYearPicker";
import { formatDisplayDate } from "./exportStatisticsUtilss";
import CalenderIcon_SVG from "../SvgIcon/calenderIconSvg";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { rfFromPx } from "../../config/responsiveConvert";
import { elementProps } from "@packages/shared";

// Tiny inline calendar SVG as text replacement
const CalendarIcon = ({ color = "#C9A35F", size = 14 }) => (
	<Text style={{ fontSize: size, color, lineHeight: size + 4 }}>📅</Text>
);

export default function DatePickerInput({
	value,
	onChange,
	placeholder,
	intervalMode, // "day" | "month"
	minDate,
	maxDate,
	theme,
}) {
	const [open, setOpen] = useState(false);
	// Anchor measurement for positioning the picker
	const triggerRef = useRef(null);
	const [triggerLayout, setTriggerLayout] = useState(null);

	// Fade animation for the picker dropdown
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const scaleAnim = useRef(new Animated.Value(0.97)).current;

	const openPicker = () => {
		setOpen(true);
		Animated.parallel([
			Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
			Animated.timing(scaleAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
		]).start();
	};

	const closePicker = () => {
		Animated.parallel([
			Animated.timing(fadeAnim, { toValue: 0, duration: 140, useNativeDriver: true }),
			Animated.timing(scaleAnim, { toValue: 0.97, duration: 140, useNativeDriver: true }),
		]).start(() => setOpen(false));
	};

	const handleMeasure = () => {
		if (triggerRef.current) {
			triggerRef.current.measure((fx, fy, width, height, px, py) => {
				setTriggerLayout({ x: px, y: py, width, height });
				openPicker();
			});
		}
	};

	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const textSecondary = theme?.colors?.textSecondary || "#78716c";
	const card2 = theme?.colors?.card2 || "#f9fafb";
	const divider = theme?.colors?.divider1 || "#e7e5e4";

	const displayText = value ? formatDisplayDate(value, intervalMode) : null;

	return (
		<View {...elementProps("DatePickerInput_Container")} style={styles.wrapper}>
			{/* ── Trigger button ── */}
			<TouchableOpacity
				{...elementProps("DatePickerInput_TriggerButton")}
				ref={triggerRef}
				onPress={handleMeasure}
				activeOpacity={0.8}
				style={[
					styles.trigger,
					{
						borderColor: open ? primaryBrand : divider,
						backgroundColor: open ? "#FFF8EE" : card2,
						shadowColor: open ? primaryBrand : "transparent",
					},
				]}
			>
				<CalenderIcon_SVG color={theme.colors.textSecondary} size={14} />
				<Text
					numberOfLines={1}
					style={[styles.triggerText, { color: displayText ? textPrimary : textSecondary }]}
				>
					{displayText || placeholder}
				</Text>
			</TouchableOpacity>

			{/* ── Picker Modal ── */}
			{open && (
				<Modal
					{...elementProps("DatePickerInput_Modal")}
					visible={open}
					transparent
					animationType="none"
					onRequestClose={closePicker}
					statusBarTranslucent
				>
					{/* Backdrop - dismiss on tap */}
					<TouchableWithoutFeedback onPress={closePicker}>
						<View style={StyleSheet.absoluteFill} />
					</TouchableWithoutFeedback>

					{/* Picker positioned near the trigger */}
					<Animated.View
						style={[
							styles.pickerContainer,
							triggerLayout && {
								top: triggerLayout.y + triggerLayout.height + 6,
								left: Math.min(
									triggerLayout.x,
									// prevent overflow off right edge
									// picker max width ~264, screen width handled by caller
								),
							},
							{
								opacity: fadeAnim,
								transform: [
									{ translateY: fadeAnim.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) },
									{ scale: scaleAnim },
								],
							},
						]}
					>
						{intervalMode === "month" ? (
							<MonthYearPicker
								value={value}
								onChange={onChange}
								onClose={closePicker}
								minDate={minDate}
								maxDate={maxDate}
								theme={theme}
							/>
						) : (
							<MiniCalendar
								value={value}
								onChange={onChange}
								onClose={closePicker}
								minDate={minDate}
								maxDate={maxDate}
								theme={theme}
							/>
						)}
					</Animated.View>
				</Modal>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		flex: 1,
	},
	trigger: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		paddingHorizontal: 12,
		paddingVertical: 12,
		borderRadius: 12,
		borderWidth: 1,
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 0.2,
		shadowRadius: 4,
		elevation: 0,
	},
	triggerText: {
		flex: 1,
		fontSize: rfFromPx(12),
		fontFamily: FONT_FAMILY_REGULAR,
	},
	pickerContainer: {
		position: "absolute",
		zIndex: 999,
	},
});
