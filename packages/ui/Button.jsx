import React from "react";

/**
 * Customizable Button component for web / desktop.
 *
 * Reads colors & sizes from the shared theme when provided via the `theme` prop
 * (or via useTheme from ThemeProvider). Falls back to sensible defaults so it
 * works standalone too.
 *
 * Responsive: button height, padding, and font size scale automatically
 * when `theme.responsive` and `theme.buttons.responsiveScale` are available.
 *
 * @param {Object}  props
 * @param {string}  props.title          – Button text (alternative to children)
 * @param {React.ReactNode} props.children – Button content
 * @param {function} props.onClick       – Click handler
 * @param {boolean} props.loading        – Show loading state
 * @param {boolean} props.disabled       – Disable button
 * @param {"primary"|"secondary"|"outline"|"ghost"} props.variant
 * @param {"small"|"medium"|"large"} props.size
 * @param {React.ReactNode} props.icon   – Icon element
 * @param {"left"|"right"} props.iconPosition
 * @param {Object}  props.style          – Custom inline styles
 * @param {string}  props.className
 * @param {Object}  props.theme          – Shared theme object from ThemeProvider
 * @param {string}  props.loadingText
 * @param {boolean} props.fullWidth
 * @param {string}  props.type           – "button" | "submit" | "reset"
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
	// ── Resolve colour tokens ──────────────────────────────
	const btnColors = theme?.colors?.button ?? {};

	const colorTokens = {
		primaryBg: btnColors.primaryBg ?? "#CBAF87",
		primaryText: btnColors.primaryText ?? "#FFFFFF",
		secondaryBg: btnColors.secondaryBg ?? "#E5E5EA",
		secondaryText: btnColors.secondaryText ?? "#007AFF",
		outlineBg: btnColors.outlineBg ?? "transparent",
		outlineBorder: btnColors.outlineBorder ?? "#CBAF87",
		outlineText: btnColors.outlineText ?? "#CBAF87",
		ghostBg: btnColors.ghostBg ?? "transparent",
		ghostText: btnColors.ghostText ?? "#CBAF87",
		disabledBg: btnColors.disabledBg ?? "#CCCCCC",
		disabledText: btnColors.disabledText ?? "#999999",
	};

	// ── Resolve size tokens (with responsive scaling) ──────
	const btnTokens = theme?.buttons ?? {};
	const baseSizes = btnTokens.sizes ?? {
		small: { height: 38, fontSize: 14, paddingHorizontal: 16, paddingVertical: 8, iconSize: 16 },
		medium: {
			height: 48,
			fontSize: 16,
			paddingHorizontal: 24,
			paddingVertical: 12,
			iconSize: 18,
		},
		large: {
			height: 56,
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

	// Scale button font too through the typography scale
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
				border: "none",
				color: colorTokens.disabledText,
			};
		}
		switch (variant) {
			case "secondary":
				return {
					backgroundColor: colorTokens.secondaryBg,
					border: "none",
					color: colorTokens.secondaryText,
				};
			case "outline":
				return {
					backgroundColor: colorTokens.outlineBg,
					border: `1px solid ${colorTokens.outlineBorder}`,
					color: colorTokens.outlineText,
				};
			case "ghost":
				return {
					backgroundColor: colorTokens.ghostBg,
					border: "none",
					color: colorTokens.ghostText,
				};
			case "primary":
			default:
				return {
					backgroundColor: colorTokens.primaryBg,
					border: "none",
					color: colorTokens.primaryText,
				};
		}
	};

	const variantStyles = getVariantStyles();

	const buttonStyles = {
		display: "inline-flex",
		alignItems: "center",
		justifyContent: "center",
		gap: "8px",
		height: `${currentSize.height}px`,
		padding: `${currentSize.paddingVertical}px ${currentSize.paddingHorizontal}px`,
		fontSize: `${fontSize}px`,
		fontWeight: "600",
		borderRadius: `${borderRadius}px`,
		cursor: disabled || loading ? "not-allowed" : "pointer",
		opacity: loading || disabled ? 0.6 : 1,
		transition: "all 0.2s ease",
		fontFamily: theme?.typography?.fontFamily?.medium ?? "inherit",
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
