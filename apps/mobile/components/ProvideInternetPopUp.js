import React, { useState, useEffect } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	Keyboard,
} from "react-native";
import FeatherIcon from "react-native-vector-icons/Feather";
import Entypo from "react-native-vector-icons/Entypo";
import { useTheme } from "@packages/shared/theme";
import { useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../config/theme";

const KEYBOARD_OVERLAP = 30;

const ProvideInternetPopUp = ({ data, title, onSubmit, onClose }) => {
	const [pwd, setPwd] = useState(data?.input2Value ?? "");
	const [showPassword, setShowPassword] = useState(false);
	const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	useEffect(() => {
		const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

		const showSub = Keyboard.addListener(showEvt, () => setIsKeyboardVisible(true));
		const hideSub = Keyboard.addListener(hideEvt, () => setIsKeyboardVisible(false));

		// handle case where keyboard is already up on mount (e.g. autofocus)
		const metrics = Keyboard.metrics?.();
		if (metrics?.height) setIsKeyboardVisible(true);

		return () => {
			showSub.remove();
			hideSub.remove();
		};
	}, []);

	const handleSubmit = () => {
		onClose?.();
		data?.but2Func?.(pwd);
	};

	const handleCancel = () => {
		onClose?.();
		data?.but1Func?.();
	};

	const s = StyleSheet.create({
		sheet: {
			borderTopLeftRadius: BORDER_RADIUS.lg,
			borderTopRightRadius: BORDER_RADIUS.lg,
			paddingHorizontal: wpFromPx(isTablet ? 60 : 24),
			paddingTop: hpFromPx(isTablet ? 32 : 22),
			paddingBottom: hpFromPx(isTablet ? 36 : 28),
			backgroundColor: theme.colors.card1,
		},
		title: {
			color: theme.colors.textPrimary,
			fontSize: rfFromPx(isTablet ? 22 : 19),
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: "4%",
			textAlign: "center",
		},
		desc: {
			fontSize: rfFromPx(isTablet ? 18 : 15),
			color: theme.colors.textPrimary,
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: "4%",
		},
		inputWrapper: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: theme.colors.card2,
			borderRadius: BORDER_RADIUS.sm,
			marginBottom: BORDER_RADIUS.sm,
			paddingHorizontal: wpFromPx(14),
			height: isTablet ? 60 : 50,
		},
		input: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			color: theme.colors.textPrimary,
			height: "100%",
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "flex-start",
			gap: 8,
			marginBottom: 16,
		},
		infoText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: theme.colors.textSecondary,
			lineHeight: isTablet ? 20 : 17,
		},
		submitBtn: {
			borderRadius: BORDER_RADIUS.lg,
			paddingVertical: hpFromPx(isTablet ? 18 : 14),
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: theme.colors.primaryBrand,
			marginBottom: isKeyboardVisible ? KEYBOARD_OVERLAP : 0,
		},
		submitText: {
			fontWeight: "700",
			fontSize: rfFromPx(isTablet ? 18 : 15),
			color: "#FFFFFF",
		},
		cancelBtn: {
			borderRadius: BORDER_RADIUS.lg,
			paddingVertical: hpFromPx(isTablet ? 16 : 12),
			alignItems: "center",
			justifyContent: "center",
			borderWidth: 1.5,
			borderColor: theme.colors.textSecondary,
		},
		cancelText: {
			fontWeight: "700",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			color: theme.colors.textSecondary,
		},
	});

	return (
		<View style={s.sheet}>
			<ScrollView
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
				bounces={false}
				contentContainerStyle={{ flexGrow: 1 }}
			>
				<Text style={s.title}>{title}</Text>

				{data?.Image && (
					<View
						style={{ alignItems: "center", justifyContent: "center", marginBottom: hpFromPx(10) }}
					>
						{data.Image}
					</View>
				)}

				{data?.desc && <Text style={s.desc}>{data.desc}</Text>}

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
							size={rfFromPx(isTablet ? 24 : 20)}
							color={theme.colors.textSecondary}
						/>
					</TouchableOpacity>
				</View>

				{data?.iconText && (
					<View style={s.infoRow}>
						<Entypo
							name="info-with-circle"
							size={rfFromPx(isTablet ? 18 : 15)}
							color={theme.colors.primaryBrand}
						/>
						<Text style={s.infoText}>{data.iconText}</Text>
					</View>
				)}
				{data?.iconText1 && (
					<View style={s.infoRow}>
						<Entypo
							name="info-with-circle"
							size={rfFromPx(isTablet ? 18 : 15)}
							color={theme.colors.primaryBrand}
						/>
						<Text style={s.infoText}>{data.iconText1}</Text>
					</View>
				)}

				<TouchableOpacity style={s.submitBtn} onPress={handleSubmit}>
					<Text style={s.submitText}>{data?.but2Text || "Submit"}</Text>
				</TouchableOpacity>
			</ScrollView>
		</View>
	);
};

export default ProvideInternetPopUp;
