import React, { useMemo, useRef } from "react";
import { View, TextInput, StyleSheet, TouchableOpacity, Keyboard } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { elementProps } from "../../helper/elementid";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { CircleCancelIcon } from "@packages/shared";

const HierarchyInputItem = ({
	index,
	value,
	onChangeText,
	enabled,
	inputRef,
	placeholder,
	app_theme,
	handleRemove,
	onFocus,
	onBlur,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const isDark = app_theme?.mode === "dark";

	const wrapperRef = useRef(null);

	const dynamicStyles = useMemo(
		() => ({
			inputHeight: hpFromPx(isTablet ? 98 : 68),
			inputBoxHeight: hpFromPx(isTablet ? 70 : 56),
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// Card background — must be set on BOTH wrapper and inner view
			cardBg: isDark ? "#23262A" : "#FFFFFF",
			// Warm beige shadow matching the screenshot
			shadowColor: isDark ? "#000000" : "#C4B49A",
		}),
		[isTablet, isDark],
	);

	return (
		<View style={styles.inputRow}>
			{/*
			  Shadow wrapper — backgroundColor MUST match the card so Android
			  elevation renders correctly (elevation ignores transparent bg).
			  iOS shadow props live here too.
			*/}
			<View
				ref={wrapperRef}
				style={[
					styles.inputShadowWrapper,
					{
						backgroundColor: dynamicStyles.cardBg,
						shadowColor: dynamicStyles.shadowColor,
					},
				]}
			>
				<View
					style={[
						styles.inputBoxWrapper,
						{
							height: dynamicStyles.inputHeight,
							backgroundColor: dynamicStyles.cardBg,
						},
					]}
				>
					<TextInput
						ref={inputRef}
						{...elementProps(`hierarchy_input_${index}`)}
						style={[
							styles.inputBox,
							{
								fontSize: dynamicStyles.fontSize,
								height: dynamicStyles.inputBoxHeight,
								color: app_theme.colors.text,
							},
						]}
						onFocus={onFocus}
						onBlur={onBlur}
						value={value}
						onChangeText={onChangeText}
						editable={enabled}
						placeholder={placeholder}
						placeholderTextColor="#999"
						maxLength={15}
					/>

					{/* Remove button — only for index > 0 */}
					{index > 0 && (
						<TouchableOpacity
							onPress={() => {
								Keyboard.dismiss();
								inputRef?.current?.blur();
								setTimeout(() => handleRemove(), 50);
							}}
							style={styles.removeBtn}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
						>
							<CircleCancelIcon
								bgColor={app_theme?.colors?.redSubtleBg}
								iconColor={app_theme?.colors?.red}
							/>
						</TouchableOpacity>
					)}
				</View>
			</View>
		</View>
	);
};

export default HierarchyInputItem;

const styles = StyleSheet.create({
	inputRow: {
		flexDirection: "row",
		alignItems: "center",
	},
	inputShadowWrapper: {
		marginHorizontal: 16,
		flex: 1,
		borderRadius: 20,
		// ── iOS shadow ──────────────────────────────────────────────────────
		// shadowColor set dynamically above
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.18,
		shadowRadius: 14,
		// ── Android elevation ───────────────────────────────────────────────
		// elevation works only when backgroundColor is set (done dynamically above)
		elevation: 5,
	},
	inputBoxWrapper: {
		borderRadius: 20,
		overflow: "hidden", // clips inner content to rounded corners
		flexDirection: "row",
		alignItems: "center",
		paddingRight: 10,
		justifyContent: "center",
	},
	inputBox: {
		flex: 1,
		paddingHorizontal: wpFromPx(24),
		fontFamily: FONT_FAMILY_REGULAR,
		fontWeight: "400",
		fontSize: rfFromPx(16),
	},
	removeBtn: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 8,
	},
});
