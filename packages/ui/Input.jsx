import React, { useState } from "react";
import { useTheme } from "@innomate/theme";

/**
 * Customizable Input component for web � themed via useTheme()
 * @param {string} props.name - Input field name
 * @param {string} props.type - Input type (text, password, email, number, etc.)
 * @param {string} props.placeholder - Placeholder text
 * @param {string} props.label - Label text
 * @param {string} props.value - Input value
 * @param {function} props.onChange - Change handler
 * @param {function} props.onBlur - Blur handler
 * @param {string} props.error - Error message
 * @param {boolean} props.touched - Whether field has been touched
 * @param {boolean} props.disabled - Whether input is disabled
 * @param {React.ReactNode} props.icon - Icon to display
 * @param {string} props.iconPosition - Icon position ('left' or 'right')
 * @param {Object} props.style - Custom styles for container
 * @param {Object} props.inputStyle - Custom styles for input
 * @param {Object} props.labelStyle - Custom styles for label
 * @param {string} props.className - Custom CSS class for container
 * @param {string} props.inputClassName - Custom CSS class for input
 * @param {boolean} props.showPasswordToggle - Show password visibility toggle
 */
export default function Input({
	name,
	type = "text",
	placeholder = "",
	label,
	value,
	onChange,
	onBlur,
	error,
	touched,
	disabled = false,
	icon,
	iconPosition = "left",
	style = {},
	inputStyle = {},
	labelStyle = {},
	className = "",
	inputClassName = "",
	showPasswordToggle = false,
	...rest
}) {
	const [showPassword, setShowPassword] = useState(false);
	const { theme } = useTheme();

	const isPasswordField = type === "password";
	const inputType = isPasswordField && showPassword ? "text" : type;
	const hasError = error && touched;

	// Theme-driven values � mirrors Login.jsx input styling
	const inputBg = theme?.colors?.card1 ?? "#ffffff";
	const inputColor = theme?.colors?.text ?? "#08100C";
	const iconColor = theme?.colors?.textSecondary ?? "#6B6B6B";
	const borderR = theme?.buttons?.inputsField?.radius ?? 20;
	const borderColor = hasError ? "#D32F2F" : (theme?.colors?.border ?? "#E0E0E0");
	const labelColor = theme?.colors?.text ?? "#333333";

	const containerStyles = {
		marginTop: "20px",

		...style,
	};

	const labelStyles = {
		display: "block",
		fontSize: "14px",
		fontWeight: "400",
		marginBottom: "8px",
		color: labelColor,
		...labelStyle,
	};

	const inputContainerStyles = {
		position: "relative",
		display: "flex",
		alignItems: "center",
		backgroundColor: inputBg,
		borderRadius: borderR,
		// border: `1px solid ${borderColor}`,
		opacity: disabled ? 0.5 : 1,
	};

	const inputStyles = {
		width: "100%",
		padding: "10px 20px",
		paddingLeft: icon && iconPosition === "left" ? "50px" : "20px",
		paddingRight:
			(icon && iconPosition === "right") || (isPasswordField && showPasswordToggle)
				? "50px"
				: "20px",
		fontSize: "16px",
		color: inputColor,
		backgroundColor: "transparent",
		border: "none",
		outline: "none",
		fontFamily: "inherit",
		"--placeholder-color": theme.colors.textSecondary,

		...inputStyle,
	};

	const iconStyles = {
		position: "absolute",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: "50px",
		color: iconColor,
		...(iconPosition === "left"
			? { left: 0 }
			: { right: isPasswordField && showPasswordToggle ? "40px" : 0 }),
	};

	const toggleStyles = {
		position: "absolute",
		right: "12px",
		background: "none",
		border: "none",
		cursor: "pointer",
		padding: "8px",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		color: iconColor,
	};

	const errorStyles = {
		color: "#D32F2F",
		fontSize: "12px",
		marginTop: "8px",
	};

	return (
		<div style={containerStyles} className={className}>
			{label && <label style={labelStyles}>{label}</label>}
			<div style={inputContainerStyles}>
				{icon && iconPosition === "left" && <span style={iconStyles}>{icon}</span>}
				<input
					name={name}
					type={inputType}
					placeholder={placeholder}
					value={value}
					onChange={onChange}
					onBlur={onBlur}
					disabled={disabled}
					style={inputStyles}
					className={inputClassName}
					autoComplete="off"
					autoCorrect="off"
					{...rest}
				/>
				{icon && iconPosition === "right" && <span style={iconStyles}>{icon}</span>}
				{isPasswordField && showPasswordToggle && (
					<button
						type="button"
						onClick={() => setShowPassword(!showPassword)}
						style={toggleStyles}
						tabIndex={-1}
					>
						{showPassword ? (
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
								<circle cx="12" cy="12" r="3" />
							</svg>
						) : (
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
							>
								<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
								<line x1="1" y1="1" x2="23" y2="23" />
							</svg>
						)}
					</button>
				)}
			</div>
			{hasError && <div style={errorStyles}>{error}</div>}
		</div>
	);
}
