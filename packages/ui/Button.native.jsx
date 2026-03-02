import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";

/**
 * Customizable Button component for React Native.
 *
 * Reads colors & sizes from the shared theme when provided via the `theme`
 * prop (pass it from useTheme().theme). Falls back to sensible defaults.
 *
 * Responsive: button height, padding, and font size scale automatically
 * when theme.responsive and theme.buttons.responsiveScale are available.
 *
 * @param {Object}  props
 * @param {string}  props.title
 * @param {function} props.onPress
 * @param {boolean} props.loading
 * @param {boolean} props.disabled
 * @param {"primary"|"secondary"|"outline"|"ghost"} props.variant
 * @param {"small"|"medium"|"large"} props.size
 * @param {React.ReactNode} props.icon
 * @param {"left"|"right"} props.iconPosition
 * @param {Object}  props.style         – outer container style
 * @param {Object}  props.buttonStyle   – inner button style
 * @param {Object}  props.textStyle     – text overrides
 * @param {Object}  props.theme         – shared theme from ThemeProvider
 * @param {string}  props.loadingText
 * @param {boolean} props.fullWidth
 */
export default function Button({
	title,
	onPress,
	loading = false,
	disabled = false,
	variant = "primary",
	size = "medium",
	icon,
	iconPosition = "left",
	style = {},
	buttonStyle = {},
	textStyle = {},
	theme = {},
	loadingText = "Loading...",
	fullWidth = true,
	children,
	...rest
}) {
	// ── Resolve colour tokens ──────────────────────────────
	const btnColors = theme?.colors?.button ?? {};

	const colorTokens = {
		primaryBg: btnColors.primaryBg ?? "#007AFF",
		primaryText: btnColors.primaryText ?? "#FFFFFF",
		secondaryBg: btnColors.secondaryBg ?? "#E5E5EA",
		secondaryText: btnColors.secondaryText ?? "#007AFF",
		outlineBg: btnColors.outlineBg ?? "transparent",
		outlineBorder: btnColors.outlineBorder ?? "#007AFF",
		outlineText: btnColors.outlineText ?? "#007AFF",
		ghostBg: btnColors.ghostBg ?? "transparent",
		ghostText: btnColors.ghostText ?? "#007AFF",
		disabledBg: btnColors.disabledBg ?? "#CCCCCC",
		disabledText: btnColors.disabledText ?? "#999999",
	};

	// ── Resolve size tokens (with responsive scaling) ──────
	const btnTokens = theme?.buttons ?? {};
	const baseSizes = btnTokens.sizes ?? {
		small: { height: 40, fontSize: 14, paddingHorizontal: 16, paddingVertical: 8, iconSize: 16 },
		medium: {
			height: 52,
			fontSize: 16,
			paddingHorizontal: 24,
			paddingVertical: 12,
			iconSize: 18,
		},
		large: {
			height: 60,
			fontSize: 18,
			paddingHorizontal: 32,
			paddingVertical: 16,
			iconSize: 20,
		},
	};
	const rawSize = baseSizes[size] ?? baseSizes.medium;

	// Apply responsive scaling if the theme provides it
	const scaleBtn = theme?.responsive?.scaleButtonSize;
	const btnScale = btnTokens.responsiveScale;
	const currentSize = scaleBtn && btnScale ? scaleBtn(rawSize, btnScale) : rawSize;

	// Scale font through typography scale
	const scaleFn = theme?.responsive?.scaleValue;
	const typoScale = theme?.typography?.responsiveScale;
	const fontSize =
		scaleFn && typoScale ? scaleFn(currentSize.fontSize, typoScale) : currentSize.fontSize;

	const borderRadius = btnTokens.borderRadius ?? 10;

	// ── Variant styles ─────────────────────────────────────
	const getVariantStyles = () => {
		if (disabled) {
			return {
				backgroundColor: colorTokens.disabledBg,
				borderWidth: 0,
				borderColor: "transparent",
			};
		}
		switch (variant) {
			case "secondary":
				return {
					backgroundColor: colorTokens.secondaryBg,
					borderWidth: 0,
					borderColor: "transparent",
				};
			case "outline":
				return {
					backgroundColor: colorTokens.outlineBg,
					borderWidth: 1,
					borderColor: colorTokens.outlineBorder,
				};
			case "ghost":
				return {
					backgroundColor: colorTokens.ghostBg,
					borderWidth: 0,
					borderColor: "transparent",
				};
			case "primary":
			default:
				return {
					backgroundColor: colorTokens.primaryBg,
					borderWidth: 0,
					borderColor: "transparent",
				};
		}
	};

	const getTextColor = () => {
		if (disabled) return colorTokens.disabledText;
		switch (variant) {
			case "secondary":
				return colorTokens.secondaryText;
			case "outline":
				return colorTokens.outlineText;
			case "ghost":
				return colorTokens.ghostText;
			case "primary":
			default:
				return colorTokens.primaryText;
		}
	};

	const variantStyles = getVariantStyles();
	const textColor = getTextColor();

	const styles = StyleSheet.create({
		container: {
			width: fullWidth ? "100%" : "auto",
			alignSelf: fullWidth ? "stretch" : "center",
		},
		button: {
			height: currentSize.height,
			paddingHorizontal: currentSize.paddingHorizontal,
			borderRadius,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			opacity: loading || disabled ? 0.6 : 1,
			...variantStyles,
		},
		text: {
			fontSize,
			fontWeight: "600",
			fontFamily: theme?.typography?.fontFamily?.medium ?? undefined,
			color: textColor,
		},
	});

	const buttonContent = children || title;

	return (
		<View style={[styles.container, style]}>
			<TouchableOpacity
				onPress={loading || disabled ? undefined : onPress}
				disabled={loading || disabled}
				activeOpacity={0.7}
				style={[styles.button, buttonStyle]}
				{...rest}
			>
				{loading ? (
					<>
						<ActivityIndicator color={textColor} size="small" />
						{loadingText && <Text style={[styles.text, textStyle]}>{loadingText}</Text>}
					</>
				) : (
					<>
						{icon && iconPosition === "left" && icon}
						{typeof buttonContent === "string" ? (
							<Text style={[styles.text, textStyle]}>{buttonContent}</Text>
						) : (
							buttonContent
						)}
						{icon && iconPosition === "right" && icon}
					</>
				)}
			</TouchableOpacity>
		</View>
	);
}
