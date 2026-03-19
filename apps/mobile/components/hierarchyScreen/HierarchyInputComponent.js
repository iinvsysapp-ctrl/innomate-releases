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
	isLast,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const isDark = app_theme?.mode === "dark";

	const wrapperRef = useRef(null);

	const dynamicStyles = useMemo(
		() => ({
			inputHeight: hpFromPx(isTablet ? 98 : 68),
			inputBoxHeight: hpFromPx(isTablet ? 70 : 56),
			fontSize: rfFromPx(isTablet ? 18 : 14),
			inputBoxBackground: isDark ? "#23262A" : "#FFFFFF",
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
							backgroundColor: dynamicStyles.inputBoxBackground,
							flexDirection: "row",
							alignItems: "center",
							paddingRight: 10,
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
								color: isDark ? "#F2F2F2" : "#1C1C1E",
								flex: 1,
							},
						]}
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
									handleRemove(index);
								}, 50);
							}}
							style={styles.removeBtn}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
						>
							<CircleCancelIcon
								bgColor={app_theme.colors.redSubtleBg}
								iconColor={app_theme.colors.red}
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
		shadowColor: "#cfcbcb",
		shadowOffset: { width: 0, height: 10 },
		shadowOpacity: 0.06,
		shadowRadius: 10,
		elevation: 15,
		flex: 1,
		borderRadius: 20,
		backgroundColor: "#fff",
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
		backgroundColor: "rgba(229, 115, 115, 0.1)",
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
