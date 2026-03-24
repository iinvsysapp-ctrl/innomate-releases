import React, { useEffect, useMemo, useRef } from "react";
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
			cardBg: isDark ? "#23262A" : "#FFFFFF",

			inputBoxBackground: isDark ? "#23262A" : "#FFFFFF",
			shadowColor: isDark ? "#000000" : "#b0a89e",
		}),
		[isTablet, isDark],
	);

	return (
		<View style={styles.inputRow}>
			<View ref={wrapperRef} style={styles.inputShadowWrapper}>
				<View
					style={[
						styles.inputBoxWrapper,
						{
							height: dynamicStyles.inputHeight,
							backgroundColor: dynamicStyles.cardBg,
							flexDirection: "row",
							alignItems: "center",
							paddingRight: 10,
							shadowColor: dynamicStyles.shadowColor,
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
								flex: 1,
							},
						]}
						onFocus={onFocus} // ← use parent callbacks directly
						onBlur={onBlur}
						value={value}
						onChangeText={onChangeText}
						editable={enabled}
						placeholder={placeholder}
						placeholderTextColor="#999"
						maxLength={15}
					/>

					{/* Remove button */}
					{index > 0 && (
						<TouchableOpacity
							onPress={() => {
								Keyboard.dismiss();
								inputRef?.current?.blur();
								setTimeout(() => {
									handleRemove();
								}, 50);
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
		// shadowColor set dynamically above
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.18,
		shadowRadius: 12,
		elevation: 15,
		flex: 1,
		borderRadius: 20,
		// backgroundColor set dynamically above ← critical for Android elevation
	},
	inputBoxWrapper: {
		borderRadius: 20,
		overflow: "hidden",
		justifyContent: "center",
	},
	inputBox: {
		paddingHorizontal: wpFromPx(24),
		fontFamily: FONT_FAMILY_REGULAR,

		fontWeight: "400",
		fontSize: rfFromPx(16),
	},
	disabledInput: {
		opacity: 0.4,
	},
	removeBtn: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 8,
	},
	closeIcon: {
		width: 12,
		height: 12,
		position: "relative",
	},
	closeLine1: {
		position: "absolute",
		width: 12,
		height: 2,
		backgroundColor: "#E57373",
		transform: [{ rotate: "45deg" }],
		top: 5,
	},
	closeLine2: {
		position: "absolute",
		width: 12,
		height: 2,
		backgroundColor: "#E57373",
		transform: [{ rotate: "-45deg" }],
		top: 5,
	},
});
