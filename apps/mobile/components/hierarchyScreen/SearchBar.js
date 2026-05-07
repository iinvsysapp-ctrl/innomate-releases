// SearchBar.js
import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { SearchIcon, elementProps } from "@packages/shared";

const SearchBar = ({ value, onChange }) => {
	return (
		<View
          {...elementProps("SearchBar_Container")} style={styles.wrapper}>
			<View style={styles.bar}>
				<SearchIcon />
				<TextInput
					{...elementProps("SearchBar_SearchRooms_Input")}
					style={styles.input}
					placeholder="Search rooms"
					placeholderTextColor="#6B6B6B"
					value={value}
					onChangeText={onChange}
				/>
			</View>
		</View>
	);
};

export default SearchBar;

const styles = StyleSheet.create({
	wrapper: {
		marginBottom: 16,
	},
	bar: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFF",
		borderRadius: 50,
		paddingHorizontal: 16,
		height: 50,
	},
	input: {
		flex: 1,
		marginLeft: 8,
	},
});
