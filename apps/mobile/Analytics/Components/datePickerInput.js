import React, { useRef, useState } from "react";
import {
	Animated,
	Dimensions,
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

const SCREEN_MARGIN = 16; // keep this much clearance from the bottom edge

export default function DatePickerInput({
	value,
	onChange,
	placeholder,
	intervalMode, // "day" | "month"
	minDate,
	maxDate,
	theme,
	onOpen, // (deficit: number) => void — parent scrolls up by exactly this much
}) {
	const [open, setOpen] = useState(false);
	const triggerRef = useRef(null);
	const [triggerLayout, setTriggerLayout] = useState(null);
	const [measuringHeight, setMeasuringHeight] = useState(false);
	const hasMeasuredRef = useRef(false);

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
		]).start(() => {
			setOpen(false);
			setMeasuringHeight(false);
			hasMeasuredRef.current = false;
		});
	};

	const handleMeasure = () => {
		if (!triggerRef.current) return;

		triggerRef.current.measure((fx, fy, width, height, px, py) => {
			setTriggerLayout({ x: px, y: py, width, height });
			hasMeasuredRef.current = false;
			setOpen(true);
			setMeasuringHeight(true); // first render invisibly, to learn the calendar's real height
		});
	};

	// Fires once the invisible calendar has laid out and we know its true height.
	const handleHiddenLayout = (e) => {
		if (hasMeasuredRef.current || !triggerLayout) return;
		hasMeasuredRef.current = true;

		const { height: pickerHeight } = e.nativeEvent.layout;
		const screenHeight = Dimensions.get("window").height;
		const bottomEdge = triggerLayout.y + triggerLayout.height + 6 + pickerHeight;
		const deficit = bottomEdge + SCREEN_MARGIN - screenHeight; // exact amount missing, 0 if it already fits

		setMeasuringHeight(false);

		if (deficit > 0 && onOpen) {
			onOpen(deficit);

			// Wait for the parent's scroll to finish, then re-measure the trigger's
			// real final position before showing the calendar there.
			setTimeout(() => {
				triggerRef.current?.measure((fx2, fy2, width2, height2, px2, py2) => {
					setTriggerLayout({ x: px2, y: py2, width: width2, height: height2 });
					openPicker();
				});
			}, 300);
		} else {
			openPicker();
		}
	};

	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme?.colors?.textPrimary || "#23262A";
	const textSecondary = theme?.colors?.textSecondary || "#78716c";
	const card2 = theme?.colors?.card2 || "#f9fafb";
	const divider = theme?.colors?.divider1 || "#e7e5e4";

	const displayText = value ? formatDisplayDate(value, intervalMode) : null;

	const renderCalendar = () =>
		intervalMode === "month" ? (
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
		);

	return (
		<View {...elementProps("DatePickerInput_Container")} style={styles.wrapper}>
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

			{open && (
				<Modal
					{...elementProps("DatePickerInput_Modal")}
					visible={open}
					transparent
					animationType="none"
					onRequestClose={closePicker}
					statusBarTranslucent
				>
					<TouchableWithoutFeedback onPress={closePicker}>
						<View style={StyleSheet.absoluteFill} />
					</TouchableWithoutFeedback>

					{measuringHeight && (
						// Invisible pass — purely to learn the calendar's real height
						// on this device. Never visible to the user (opacity 0, off-screen).
						<View
							onLayout={handleHiddenLayout}
							style={[styles.pickerContainer, { top: -9999, left: -9999, opacity: 0 }]}
						>
							{renderCalendar()}
						</View>
					)}

					{!measuringHeight && triggerLayout && (
						<Animated.View
							style={[
								styles.pickerContainer,
								{
									top: triggerLayout.y + triggerLayout.height + 6,
									left: triggerLayout.x,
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
							{renderCalendar()}
						</Animated.View>
					)}
				</Modal>
			)}
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: { flex: 1 },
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
