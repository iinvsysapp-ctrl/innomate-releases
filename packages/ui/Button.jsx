import React from "react";

/**
 * Customizable Button component for web
 * @param {Object} props
 * @param {string} props.title - Button text (alternative to children)
 * @param {React.ReactNode} props.children - Button content
 * @param {function} props.onClick - Click handler
 * @param {boolean} props.loading - Show loading state
 * @param {boolean} props.disabled - Disable button
 * @param {string} props.variant - Button variant ('primary', 'secondary', 'outline', 'ghost')
 * @param {string} props.size - Button size ('small', 'medium', 'large')
 * @param {React.ReactNode} props.icon - Icon to display
 * @param {string} props.iconPosition - Icon position ('left' or 'right')
 * @param {Object} props.style - Custom styles
 * @param {string} props.className - Custom CSS class
 * @param {Object} props.theme - Theme configuration
 * @param {string} props.loadingText - Text to show while loading
 * @param {boolean} props.fullWidth - Whether button should be full width
 * @param {string} props.type - Button type ('button', 'submit', 'reset')
 */
export default function Button({
	title,
	children,
	onClick,
	loading = false,
	disabled = false,
	variant = "primary",
	size = "medium",
	icon,
	iconPosition = "left",
	style = {},
	className = "",
	theme = {},
	loadingText = "Loading...",
	fullWidth = false,
	type = "button",
	...rest
}) {
	const defaultTheme = {
		primaryColor: "#CBAF87",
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
		borderRadius: "10px",
		...theme,
	};

	const sizeConfig = {
		small: { height: "40px", fontSize: "14px", padding: "8px 16px" },
		medium: { height: "50px", fontSize: "16px", padding: "12px 24px" },
		large: { height: "58px", fontSize: "18px", padding: "16px 32px" },
	};

	const currentSize = sizeConfig[size] || sizeConfig.medium;

	const getVariantStyles = () => {
		if (disabled) {
			return {
				backgroundColor: defaultTheme.disabledColor,
				border: "none",
				color: defaultTheme.disabledTextColor,
			};
		}

		switch (variant) {
			case "secondary":
				return {
					backgroundColor: defaultTheme.secondaryColor,
					border: "none",
					color: defaultTheme.secondaryTextColor,
				};
			case "outline":
				return {
					backgroundColor: defaultTheme.outlineColor,
					border: `1px solid ${defaultTheme.outlineBorderColor}`,
					color: defaultTheme.outlineTextColor,
				};
			case "ghost":
				return {
					backgroundColor: defaultTheme.ghostColor,
					border: "none",
					color: defaultTheme.ghostTextColor,
				};
			case "primary":
			default:
				return {
					backgroundColor: defaultTheme.primaryColor,
					border: "none",
					color: defaultTheme.primaryTextColor,
				};
		}
	};

	const variantStyles = getVariantStyles();

	const buttonStyles = {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "8px",
		height: currentSize.height,
		padding: currentSize.padding,
		fontSize: currentSize.fontSize,
		fontWeight: "600",
		borderRadius: defaultTheme.borderRadius,
		cursor: disabled || loading ? "not-allowed" : "pointer",
		opacity: loading || disabled ? 0.6 : 1,
		transition: "all 0.2s ease",
		fontFamily: "inherit",
		width: fullWidth ? "100%" : "auto",
		...variantStyles,
		...style,
	};

	const buttonContent = children || title;

	return (
		<button
			type={type}
			onClick={loading || disabled ? undefined : onClick}
			disabled={loading || disabled}
			style={buttonStyles}
			className={className}
			{...rest}
		>
			{loading ? (
				<>
					<span
						style={{
							width: "16px",
							height: "16px",
							border: "2px solid currentColor",
							borderTopColor: "transparent",
							borderRadius: "50%",
							animation: "spin 1s linear infinite",
						}}
					/>
					{loadingText && <span>{loadingText}</span>}
				</>
			) : (
				<>
					{icon && iconPosition === "left" && icon}
					{buttonContent}
					{icon && iconPosition === "right" && icon}
				</>
			)}
		</button>
	);
}
