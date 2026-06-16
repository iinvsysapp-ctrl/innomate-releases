import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import FeatherIcon from "react-native-vector-icons/Feather";
import Entypo from "react-native-vector-icons/Entypo";
import { useTheme } from "@packages/shared/theme";
import { useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import CheckBox from "@react-native-community/checkbox";

const ProvideInternetPopUp = ({ data, title, onSubmit, onClose }) => {
	const [pwd, setPwd] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const { wpFromPx, hpFromPx } = useResponsive();
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const s = StyleSheet.create({
		sheet: {
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			paddingHorizontal: wpFromPx(isTablet ? 60 : 24),
			paddingTop: hpFromPx(isTablet ? 32 : 22),
			paddingBottom: hpFromPx(isTablet ? 36 : 28),
			backgroundColor: theme.colors.card1,
		},
		title: {
			color: theme.colors.textPrimary,
			fontSize: 19,
			fontFamily: "OpenSans-Bold",
			marginBottom: "4%",
			textAlign: "center",
		},
		desc: {
			fontSize: 16,
			color: theme.colors.textSecondary,
			fontFamily: "ApercuPro-Regular",
			marginBottom: "4%",
		},
		inputWrapper: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: theme.colors.card2,
			borderRadius: 10,
			marginBottom: 10,
			paddingHorizontal: 14,
			height: isTablet ? 60 : 50,
		},
		input: {
			flex: 1,
			fontSize: isTablet ? 16 : 14,
			color: theme.colors.textPrimary,
			height: "100%",
		},
		checkRow: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			marginBottom: 14,
		},
		checkBox: {
			width: 22,
			height: 22,
			borderRadius: 10,
			borderWidth: 2,
			borderColor: theme.colors.primaryBrand,
			alignItems: "center",
			justifyContent: "center",
		},
		checkBoxText: {
			fontSize: isTablet ? 15 : 13,
			color: theme.colors.textPrimary,
		},
		divider: {
			height: 1,
			backgroundColor: theme.colors.card2,
			marginBottom: 16,
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "flex-start",
			gap: 8,
			marginBottom: 16,
		},
		infoText: {
			flex: 1,
			fontSize: isTablet ? 14 : 12,
			fontWeight: "600",
			color: theme.colors.textPrimary,
			lineHeight: isTablet ? 20 : 17,
		},
		submitBtn: {
			borderRadius: 30,
			paddingVertical: isTablet ? 18 : 14,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: theme.colors.primaryBrand,
			marginBottom: 12,
		},
		submitText: {
			fontWeight: "700",
			fontSize: isTablet ? 18 : 15,
			color: "#FFFFFF",
		},
		cancelBtn: {
			borderRadius: 30,
			paddingVertical: isTablet ? 16 : 12,
			alignItems: "center",
			justifyContent: "center",
			borderWidth: 1.5,
			borderColor: theme.colors.primaryBrand,
		},
		cancelText: {
			fontWeight: "700",
			fontSize: isTablet ? 16 : 14,
			color: theme.colors.primaryBrand,
		},
	});

	return (
		<View style={s.sheet}>
			<ScrollView
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
				bounces={false}
			>
				{/* Title */}
				<Text style={s.title}>{title}</Text>
				<View style={{ alignItems: "center", justifyContent: "center" }}>{data.Image}</View>

				{/* SSID */}
				{data?.desc && <Text style={s.desc}>{data.desc}</Text>}

				{/* Password input */}
				<View style={s.inputWrapper}>
					<TextInput
						style={s.input}
						value={pwd}
						onChangeText={setPwd}
						placeholder={data?.input2Plac || "Enter Password"}
						placeholderTextColor={theme.colors.textSecondary}
						secureTextEntry={!showPassword}
						autoCapitalize="none"
						autoCorrect={false}
					/>
					<TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
						<FeatherIcon
							name={showPassword ? "eye" : "eye-off"}
							size={isTablet ? 24 : 20}
							color={theme.colors.textSecondary}
						/>
					</TouchableOpacity>
				</View>

				{/* Show password checkbox */}
				<View style={s.checkRow}>
					<CheckBox
						value={showPassword}
						tintColors={{
							true: theme.colors.primaryBrand,
							false: theme.colors.avatarActive,
						}}
						onValueChange={(val) => setShowPassword(val)}
					/>
					<Text style={s.checkBoxText}>{data?.checkBoxText || "Show Password"}</Text>
				</View>

				{/* Info hint */}
				{data?.iconText && (
					<View style={s.infoRow}>
						<Entypo
							name="info-with-circle"
							size={isTablet ? 18 : 15}
							color={theme.colors.primaryBrand}
						/>
						<Text style={s.infoText}>{data.iconText}</Text>
					</View>
				)}
				{data?.iconText1 && (
					<View style={s.infoRow}>
						<Entypo
							name="info-with-circle"
							size={isTablet ? 18 : 15}
							color={theme.colors.primaryBrand}
						/>
						<Text style={s.infoText}>{data.iconText1}</Text>
					</View>
				)}

				{/* Submit */}
				<TouchableOpacity style={s.submitBtn} onPress={() => onSubmit?.(pwd)}>
					<Text style={s.submitText}>{data?.but2Text || "Submit"}</Text>
				</TouchableOpacity>

				{/* Cancel */}
				<TouchableOpacity style={s.cancelBtn} onPress={onClose}>
					<Text style={s.cancelText}>{data?.but1Text || "Cancel"}</Text>
				</TouchableOpacity>
			</ScrollView>
		</View>
	);
};

export default ProvideInternetPopUp;
