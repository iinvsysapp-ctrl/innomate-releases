import React, { useState } from "react";

/**
 * Customizable Input component for web
 * @param {Object} props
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
 * @param {string} props.className - Custom CSS class
 * @param {string} props.inputClassName - Custom CSS class for input
 * @param {boolean} props.showPasswordToggle - Show password visibility toggle
 * @param {Object} props.theme - Theme configuration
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
	theme = {},
	...rest
}) {
	const [showPassword, setShowPassword] = useState(false);

	const defaultTheme = {
		backgroundColor: "#ffffff",
		backgroundColorDark: "#23262A",
		textColor: "#262626",
		textColorDark: "#DDDDDD",
		placeholderColor: "#797979",
		borderColor: "#DDDDDD",
		borderColorError: "#FF3B30",
		errorColor: "#FF3B30",
		labelColor: "#333333",
		borderRadius: "10px",
		...theme,
	};

	const isPasswordField = type === "password";
	const inputType = isPasswordField && showPassword ? "text" : type;

	const containerStyles = {
		marginBottom: "8px",
		...style,
	};

	const labelStyles = {
		display: "block",
		fontSize: "16px",
		fontWeight: "400",
		marginBottom: "11px",
		color: defaultTheme.labelColor,
		...labelStyle,
	};

	const inputContainerStyles = {
		position: "relative",
		display: "flex",
		alignItems: "center",
		backgroundColor: defaultTheme.backgroundColor,
		borderRadius: defaultTheme.borderRadius,
		border: `1px solid ${error && touched ? defaultTheme.borderColorError : defaultTheme.borderColor}`,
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
		color: defaultTheme.textColor,
		backgroundColor: "transparent",
		border: "none",
		outline: "none",
		fontFamily: "inherit",
		...inputStyle,
	};

	const iconStyles = {
		position: "absolute",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: "50px",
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
		color: defaultTheme.placeholderColor,
	};

	const errorStyles = {
		color: defaultTheme.errorColor,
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
			{error && touched && <div style={errorStyles}>{error}</div>}
		</div>
	);
}
