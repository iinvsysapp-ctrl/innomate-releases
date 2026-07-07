import React, { useMemo } from "react";
import { View, TextInput, StyleSheet, TouchableOpacity, Keyboard } from "react-native";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { CircleCancelIcon, elementProps } from "@packages/shared";

const HierarchyInputItem = ({
	index,
	value,
	onChangeText,
	enabled,
	inputRef,
	placeholder,
	theme,
	handleRemove,
	onFocus,
	onBlur,
	hasError = false,
	errorMessage,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const errorColor = theme.colors.red;
	const errorBadgeBg = theme.colors.redSubtleBg;
	const brandColor = theme.colors.primaryBrand;

	const dynamicStyles = useMemo(
		() => ({
			inputHeight: hpFromPx(isTablet ? 98 : 68),
			inputBoxHeight: hpFromPx(isTablet ? 70 : 56),
			fontSize: rfFromPx(isTablet ? 18 : 14),
			cardBg: theme.colors.card1,
			shadowColor: theme.colors.shadow8,
		}),
		[isTablet, theme],
	);

	return (
		<View style={styles.inputRow}>
			{/*
			  Shadow wrapper — backgroundColor MUST match card so Android
			  elevation renders correctly. Red border ring applied here.
			*/}
			<View
				style={[
					styles.inputShadowWrapper,
					{
						backgroundColor: dynamicStyles.cardBg,
						shadowColor: dynamicStyles.shadowColor,
						// ── Error ring matches web: 1.5px solid red ──────────
						borderWidth: hasError ? 1.5 : 0,
						borderColor: hasError ? errorColor : "transparent",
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
					{/* ── Number badge — matches web (hidden on mobile too, shown on lg) ── */}
					{/* Shown on tablet to mirror web's lg:flex behaviour */}
					{isTablet && (
						<View
							style={[
								styles.badge,
								{
									width: hpFromPx(36),
									height: hpFromPx(36),
									backgroundColor: hasError ? errorBadgeBg : theme.colors.avatarInactive,
								},
							]}
						>
							<TextInput
								{...elementProps("HierarchyInputComponent_Input")}
								editable={false}
								value={String(index + 1).padStart(2, "0")}
								style={[
									styles.badgeText,
									{
										color: hasError ? errorColor : brandColor,
										fontSize: rfFromPx(13),
									},
								]}
							/>
						</View>
					)}

					<TextInput
						ref={inputRef}
						{...elementProps(`hierarchy_input_${index}`)}
						style={[
							styles.inputBox,
							{
								fontSize: dynamicStyles.fontSize,
								height: dynamicStyles.inputBoxHeight,
								color: theme.colors.text,
							},
						]}
						onFocus={onFocus}
						onBlur={onBlur}
						value={value}
						onChangeText={(text) => onChangeText && onChangeText(text)}
						editable={enabled}
						placeholder={placeholder}
						placeholderTextColor="#999"
						maxLength={15}
					/>

					{/* Remove button */}
					{index > 0 && (
						<TouchableOpacity
							{...elementProps("HierarchyInputComponent_Button")}
							onPress={() => {
								Keyboard.dismiss();
								inputRef?.current?.blur();
								setTimeout(() => handleRemove(), 50);
							}}
							style={styles.removeBtn}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
						>
							<CircleCancelIcon bgColor={theme.colors.redSubtleBg} iconColor={theme.colors.red} />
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
		// iOS shadow
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.18,
		shadowRadius: 14,
		// Android elevation — needs backgroundColor set dynamically above
		elevation: 5,
	},
	inputBoxWrapper: {
		borderRadius: 20,
		overflow: "hidden",
		flexDirection: "row",
		alignItems: "center",
		paddingRight: 10,
		justifyContent: "center",
	},
	badge: {
		borderRadius: 999,
		alignItems: "center",
		justifyContent: "center",
		marginLeft: wpFromPx(12),
		flexShrink: 0,
	},
	badgeText: {
		fontFamily: FONT_FAMILY_REGULAR,
		fontWeight: "600",
		textAlign: "center",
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
