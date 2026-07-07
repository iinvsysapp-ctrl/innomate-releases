import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { hpFromPx, wpFromPx } from "../config/responsiveConvert";
import { elementProps } from "@packages/shared";

const InputWithDropdown = ({ title, onSubmit, onClose }) => {
	const [text, setText] = useState("");
	const [selectedValue, setSelectedValue] = useState("option1");

	const handleSubmit = () => {
		onSubmit?.({ text, selectedValue });
	};

	return (
		<View
          {...elementProps("InputWithDropdown_Container")} style={styles.container}>
			{title && <Text style={styles.title}>{title}</Text>}

			{/* Input Field */}
			<View style={styles.fieldContainer}>
				<Text style={styles.label}>Enter Value</Text>
				<TextInput
					{...elementProps("InputWithDropdown_TypeHere_Input")}
					style={styles.input}
					placeholder="Type here..."
					value={text}
					onChangeText={setText}
				/>
			</View>

			{/* Dropdown */}
			<View style={styles.fieldContainer}>
				<Text style={styles.label}>Select Option</Text>
				<View style={styles.dropdown}>
					<Picker selectedValue={selectedValue} onValueChange={setSelectedValue}>
						<Picker.Item label="Option 1" value="option1" />
						<Picker.Item label="Option 2" value="option2" />
						<Picker.Item label="Option 3" value="option3" />
					</Picker>
				</View>
			</View>

			{/* Buttons */}
			<View style={styles.buttonRow}>
				<TouchableOpacity {...elementProps("InputWithDropdown_Close_Button")} style={styles.cancelBtn} onPress={onClose}>
					<Text style={styles.cancelText}>Cancel</Text>
				</TouchableOpacity>

				<TouchableOpacity {...elementProps("InputWithDropdown_Submit_Button")} style={styles.submitBtn} onPress={handleSubmit}>
					<Text style={styles.submitText}>Submit</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

export default InputWithDropdown;

const styles = StyleSheet.create({
	container: {
		width: "100%",
		paddingHorizontal: wpFromPx(16),
		paddingTop: hpFromPx(40),
		paddingBottom: hpFromPx(25),
	},

	title: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 16,
		textAlign: "center",
	},

	fieldContainer: {
		marginBottom: 16,
		width: "100%",
	},

	label: {
		fontSize: 14,
		marginBottom: 6,
		color: "#333",
	},

	input: {
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
		width: "100%",
	},

	dropdown: {
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		width: "100%",
		overflow: "hidden",
	},

	buttonRow: {
		flexDirection: "row",
		marginTop: 8,
	},

	cancelBtn: {
		flex: 1,
		padding: 12,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#ccc",
		alignItems: "center",
		marginRight: 8,
	},

	submitBtn: {
		flex: 1,
		padding: 12,
		borderRadius: 8,
		backgroundColor: "#007BFF",
		alignItems: "center",
		marginLeft: 8,
	},

	cancelText: {
		color: "#333",
	},

	submitText: {
		color: "#fff",
		fontWeight: "600",
	},
});
