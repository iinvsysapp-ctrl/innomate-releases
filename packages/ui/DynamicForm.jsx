import React from "react";
import Input from "./Input";

/**
 * DynamicForm component that renders inputs dynamically based on configuration
 * @param {Object} props
 * @param {Array} props.fields - Array of field configurations
 * @param {Object} props.values - Form values object
 * @param {Object} props.errors - Form errors object
 * @param {Object} props.touched - Form touched object
 * @param {function} props.onChange - Change handler (receives name and value)
 * @param {function} props.onBlur - Blur handler (receives name)
 * @param {Object} props.theme - Theme configuration passed to all inputs
 * @param {Object} props.inputProps - Common props to pass to all inputs
 * @param {Object} props.containerStyle - Style for the form container
 * @param {string} props.className - CSS class for the form container
 *
 * Field configuration object:
 * {
 *   name: string (required) - Field name/key
 *   type: string - Input type (text, password, email, number, etc.)
 *   placeholder: string - Placeholder text
 *   label: string - Label text
 *   icon: ReactNode - Icon component
 *   iconPosition: 'left' | 'right'
 *   showPasswordToggle: boolean - For password fields
 *   disabled: boolean
 *   style: object - Custom styles for this input
 *   inputStyle: object - Custom input styles
 *   labelStyle: object - Custom label styles
 *   validation: object - Validation rules
 *   visible: boolean - Whether to show the field (default: true)
 *   render: function - Custom render function (receives field props)
 * }
 */
export default function DynamicForm({
	fields = [],
	values = {},
	errors = {},
	touched = {},
	onChange,
	onBlur,
	theme = {},
	inputProps = {},
	containerStyle = {},
	className = "",
}) {
	const handleChange = (name) => (e) => {
		const value = e.target ? e.target.value : e;
		if (onChange) {
			onChange(name, value);
		}
	};

	const handleBlur = (name) => (e) => {
		if (onBlur) {
			onBlur(name);
		}
	};

	// Alternative handler for Formik-style onChange
	const handleFormikChange = (name) => (e) => {
		if (onChange && typeof onChange === "function") {
			// If onChange is a Formik handleChange that returns a function
			if (typeof onChange(name) === "function") {
				onChange(name)(e);
			} else {
				// Direct onChange(name, value) style
				const value = e.target ? e.target.value : e;
				onChange(name, value);
			}
		}
	};

	const formStyles = {
		...containerStyle,
	};

	return (
		<div style={formStyles} className={className}>
			{fields.map((field, index) => {
				// Skip hidden fields
				if (field.visible === false) {
					return null;
				}

				// Custom render function
				if (field.render) {
					return (
						<React.Fragment key={field.name || index}>
							{field.render({
								value: values[field.name],
								error: errors[field.name],
								touched: touched[field.name],
								onChange: handleChange(field.name),
								onBlur: handleBlur(field.name),
							})}
						</React.Fragment>
					);
				}

				return (
					<Input
						key={field.name || index}
						name={field.name}
						type={field.type || "text"}
						placeholder={field.placeholder || ""}
						label={field.label}
						value={values[field.name] || ""}
						onChange={handleFormikChange(field.name)}
						onBlur={handleBlur(field.name)}
						error={errors[field.name]}
						touched={touched[field.name]}
						disabled={field.disabled}
						icon={field.icon}
						iconPosition={field.iconPosition}
						showPasswordToggle={field.showPasswordToggle ?? field.type === "password"}
						style={field.style}
						inputStyle={field.inputStyle}
						labelStyle={field.labelStyle}
						theme={theme}
						{...inputProps}
						{...field.inputProps}
					/>
				);
			})}
		</div>
	);
}
