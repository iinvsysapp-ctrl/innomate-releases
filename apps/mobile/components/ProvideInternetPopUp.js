import { FONT_FAMILY_REGULAR, FONT_FAMILY_BOLD } from "../config/theme";
import React, { useState, useEffect } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	KeyboardAvoidingView,
	Keyboard,
	Platform,
} from "react-native";
import FeatherIcon from "react-native-vector-icons/Feather";
import Entypo from "react-native-vector-icons/Entypo";
import { useTheme } from "@packages/shared/theme";
import { useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const ProvideInternetPopUp = ({ data, title, onSubmit, onClose }) => {
	const [pwd, setPwd] = useState(data?.input2Value ?? "");
	const [showPassword, setShowPassword] = useState(false);
	const [keyboardHeight, setKeyboardHeight] = useState(0); // ✅
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	// ✅ track keyboard height
	useEffect(() => {
		const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

		const onShow = (e) => setKeyboardHeight(e.endCoordinates.height);
		const onHide = () => setKeyboardHeight(0);

		const showSub = Keyboard.addListener(showEvent, onShow);
		const hideSub = Keyboard.addListener(hideEvent, onHide);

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
			// paddingBottom: hpFromPx(isTablet ? 36 : 28),
			paddingBottom: keyboardHeight > 0 ? 0 : hpFromPx(28),
			backgroundColor: theme.colors.card1,
			marginTop: keyboardHeight > 0 ? keyboardHeight * 0.1 : 0, // ✅ space at top when keyboard opens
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
			marginBottom: 12,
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
			borderColor: theme.colors.primaryBrand,
		},
		cancelText: {
			fontWeight: "700",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			color: theme.colors.primaryBrand,
		},
	});

	return (
		<KeyboardAvoidingView
			behavior={Platform.OS === "ios" ? "padding" : "height"}
			keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
			style={{
				backgroundColor: theme.colors.card1,
				borderTopLeftRadius: BORDER_RADIUS.lg,
				borderTopRightRadius: BORDER_RADIUS.lg,
			}}
		>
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

					<TouchableOpacity style={s.cancelBtn} onPress={handleCancel}>
						<Text style={s.cancelText}>{data?.but1Text || "Cancel"}</Text>
					</TouchableOpacity>
				</ScrollView>
			</View>
		</KeyboardAvoidingView>
	);
};

export default ProvideInternetPopUp;
