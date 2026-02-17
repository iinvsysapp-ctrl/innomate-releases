import React from "react";
import { View, StyleSheet } from "react-native";
import Input from "./Input.native";

/**
 * DynamicForm component for React Native that renders inputs dynamically based on configuration
 * @param {Object} props
 * @param {Array} props.fields - Array of field configurations
 * @param {Object} props.values - Form values object
 * @param {Object} props.errors - Form errors object
 * @param {Object} props.touched - Form touched object
 * @param {function} props.handleChange - Formik handleChange or custom handler
 * @param {function} props.handleBlur - Formik handleBlur or custom handler
 * @param {Object} props.theme - Theme configuration passed to all inputs
 * @param {Object} props.inputProps - Common props to pass to all inputs
 * @param {Object} props.containerStyle - Style for the form container
 *
 * Field configuration object:
 * {
 *   name: string (required) - Field name/key
 *   placeholder: string - Placeholder text
 *   label: string - Label text
 *   password: boolean - Whether it's a password field
 *   icon: ReactNode - Icon component (left)
 *   rightIcon: ReactNode - Icon component (right)
 *   showIcon: ReactNode - Custom show password icon
 *   hideIcon: ReactNode - Custom hide password icon
 *   showPasswordToggle: boolean - Show password toggle for password fields
 *   editable: boolean - Whether input is editable (default: true)
 *   keyboardType: string - Keyboard type
 *   autoCapitalize: string - Auto capitalize setting
 *   maxLength: number - Maximum input length
 *   multiline: boolean - Whether input is multiline
 *   numberOfLines: number - Number of lines for multiline
 *   containerStyle: object - Custom container styles
 *   inputContainerStyle: object - Custom input container styles
 *   inputStyle: object - Custom input styles
 *   labelStyle: object - Custom label styles
 *   visible: boolean - Whether to show the field (default: true)
 *   render: function - Custom render function (receives field props)
 * }
 */
export default function DynamicForm({
	fields = [],
	values = {},
	errors = {},
	touched = {},
	handleChange,
	handleBlur,
	theme = {},
	inputProps = {},
	containerStyle = {},
}) {
	const styles = StyleSheet.create({
		container: {},
	});

	// Handle both Formik-style and direct handlers
	const getChangeHandler = (name) => {
		if (typeof handleChange === "function") {
			// Formik style: handleChange returns a function when called with field name
			const handler = handleChange(name);
			if (typeof handler === "function") {
				return handler;
			}
			// Or it might be a direct handler that expects (name, value)
			return (text) => handleChange(name, text);
		}
		return () => {};
	};

	const getBlurHandler = (name) => {
		if (typeof handleBlur === "function") {
			// Formik style: handleBlur returns a function when called with field name
			const handler = handleBlur(name);
			if (typeof handler === "function") {
				return handler;
			}
			// Or it might be a direct handler that expects name
			return () => handleBlur(name);
		}
		return () => {};
	};

	return (
		<View style={[styles.container, containerStyle]}>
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
								onChangeText: getChangeHandler(field.name),
								onBlur: getBlurHandler(field.name),
							})}
						</React.Fragment>
					);
				}

				return (
					<Input
						key={field.name || index}
						name={field.name}
						placeholder={field.placeholder || ""}
						label={field.label}
						value={values[field.name] || ""}
						onChangeText={getChangeHandler(field.name)}
						onBlur={getBlurHandler(field.name)}
						error={errors[field.name]}
						touched={touched[field.name]}
						editable={field.editable !== false}
						secureTextEntry={field.password || false}
						icon={field.icon}
						rightIcon={field.rightIcon}
						showIcon={field.showIcon}
						hideIcon={field.hideIcon}
						showPasswordToggle={field.showPasswordToggle ?? field.password}
						keyboardType={field.keyboardType}
						autoCapitalize={field.autoCapitalize}
						maxLength={field.maxLength}
						multiline={field.multiline}
						numberOfLines={field.numberOfLines}
						containerStyle={field.containerStyle}
						inputContainerStyle={field.inputContainerStyle}
						inputStyle={field.inputStyle}
						labelStyle={field.labelStyle}
						theme={theme}
						{...inputProps}
						{...field.inputProps}
					/>
				);
			})}
		</View>
	);
}
