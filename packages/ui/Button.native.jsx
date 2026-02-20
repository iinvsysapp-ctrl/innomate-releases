import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";

/**
 * Customizable Button component for React Native
 * @param {Object} props
 * @param {string} props.title - Button text
 * @param {function} props.onPress - Press handler
 * @param {boolean} props.loading - Show loading state
 * @param {boolean} props.disabled - Disable button
 * @param {string} props.variant - Button variant ('primary', 'secondary', 'outline', 'ghost')
 * @param {string} props.size - Button size ('small', 'medium', 'large')
 * @param {React.ReactNode} props.icon - Icon to display
 * @param {string} props.iconPosition - Icon position ('left' or 'right')
 * @param {Object} props.style - Custom styles for container
 * @param {Object} props.buttonStyle - Custom styles for button
 * @param {Object} props.textStyle - Custom styles for text
 * @param {Object} props.theme - Theme configuration
 * @param {string} props.loadingText - Text to show while loading
 * @param {boolean} props.fullWidth - Whether button should be full width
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
	const defaultTheme = {
		primaryColor: "#007AFF",
		primaryTextColor: "#FFFFFF",
		secondaryColor: "#E5E5EA",
		secondaryTextColor: "#007AFF",
		outlineColor: "transparent",
		outlineBorderColor: "#007AFF",
		outlineTextColor: "#007AFF",
		ghostColor: "transparent",
		ghostTextColor: "#007AFF",
		disabledColor: "#CCCCCC",
		disabledTextColor: "#999999",
		borderRadius: 10,
		...theme,
	};

	const sizeConfig = {
		small: { height: 40, fontSize: 14, paddingHorizontal: 16 },
		medium: { height: 55, fontSize: 16, paddingHorizontal: 24 },
		large: { height: 62, fontSize: 18, paddingHorizontal: 32 },
	};

	const currentSize = sizeConfig[size] || sizeConfig.medium;

	const getVariantStyles = () => {
		if (disabled) {
			return {
				backgroundColor: defaultTheme.disabledColor,
				borderWidth: 0,
				borderColor: "transparent",
			};
		}

		switch (variant) {
			case "secondary":
				return {
					backgroundColor: defaultTheme.secondaryColor,
					borderWidth: 0,
					borderColor: "transparent",
				};
			case "outline":
				return {
					backgroundColor: defaultTheme.outlineColor,
					borderWidth: 1,
					borderColor: defaultTheme.outlineBorderColor,
				};
			case "ghost":
				return {
					backgroundColor: defaultTheme.ghostColor,
					borderWidth: 0,
					borderColor: "transparent",
				};
			case "primary":
			default:
				return {
					backgroundColor: defaultTheme.primaryColor,
					borderWidth: 0,
					borderColor: "transparent",
				};
		}
	};

	const getTextColor = () => {
		if (disabled) return defaultTheme.disabledTextColor;

		switch (variant) {
			case "secondary":
				return defaultTheme.secondaryTextColor;
			case "outline":
				return defaultTheme.outlineTextColor;
			case "ghost":
				return defaultTheme.ghostTextColor;
			case "primary":
			default:
				return defaultTheme.primaryTextColor;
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
			borderRadius: defaultTheme.borderRadius,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			opacity: loading || disabled ? 0.6 : 1,
			...variantStyles,
		},
		text: {
			fontSize: currentSize.fontSize,
			fontWeight: "600",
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
