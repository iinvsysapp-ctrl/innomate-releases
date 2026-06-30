import React, { useState } from "react";
import { width, PADDING, MARGIN, PRIMARY, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { View, Text, StyleSheet } from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import DebounceButton from "../DebounceButton";
import { elementProps } from "@packages/shared";

const TouchableSingleChoice = (props) => {
	const [selectedValue, setSelectedValue] = useState("Choose your prefered language");
	const [state, setState] = useState(props.value);
	const [s1, sets1] = useState("");

	const redireactFun = () => {
		// let pageValue = props.value;
		let pageData = {
			title: props.title,
			value: props.value,
			description: props.description,
			viewId: props.viewId,
			elementId: props.elementId,
			onChangeFunction: onChangeFunc,
		};
		// commented for guest user
		// props.navigation.push("SingleChoice", pageData);
	};

	const onChangeFunc = (data, viewId, elementId) => {
		var ind = data?.findIndex(function (item) {
			return item.selected == true;
		});
		var selected = data[ind].selectedval;
		setSelectedValue(selected);
		props.dataUpdate(data, viewId, elementId);
	};
	return (
		<>
			{/* overall view */}
			<View style={{ flexDirection: "column" }}>
				{/* View for pressable and dropdown icon */}
				<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
					{/* Pressable view */}
					<DebounceButton
						style={{
							width: width,
							paddingVertical: 10,
							paddingRight: 15,
							flexDirection: "row",
							justifyContent: "space-between",
							// borderRadius: 25,
						}}
						android_ripple={{ color: "#101010", borderless: false }}
						onPress={() => redireactFun()}
					>
						<View activeOpacity={0.5}>
							<Text
								style={{
									fontFamily: FONT_FAMILY_SEMIBOLD,
									fontSize: 15,
									color: "white",
									marginLeft: 15,
									marginVertical: 5,
								}}
							>
								{props.title}
							</Text>
							<Text
								style={{
									fontFamily: FONT_FAMILY_SEMIBOLD,
									fontSize: 13,
									color: "#9A9A9B",
									marginHorizontal: 15,
									paddingBottom: 5,
									bottom: 6,
								}}
							>
								{selectedValue}
							</Text>
						</View>
						{/* Icon view */}
						<View
							style={{
								flexDirection: "row",
								justifyContent: "flex-end",
								// borderRadius: 100,
								// backgroundColor: "red",
							}}
						>
							<View
								style={{
									flexDirection: "row",
									justifyContent: "flex-end",
									borderRadius: 100,
									// backgroundColor: "red",
								}}
							>
								<Icon
									name="right"
									size={15}
									style={{ padding: 15, zIndex: 0, top: 0 }}
									color={PRIMARY}
								/>
							</View>
						</View>
					</DebounceButton>
				</View>
			</View>
		</>
	);
};

const styles = StyleSheet.create({
	profile: {
		width: width - PADDING * 2 - MARGIN * 2,
		right: 0,
		padding: PADDING,
		paddingTop: 0,
		paddingBottom: 0,
		margin: MARGIN,
		borderRadius: 25,

		fontWeight: "bold",
		flexDirection: "column",
		justifyContent: "flex-start",
	},
	itemText: {
		color: "white",
		textAlign: "left",
		fontSize: 15,
	},
	DropdownButton: {
		fontWeight: "bold",
		flexDirection: "column",
		justifyContent: "center",
		borderRadius: 25,
		paddingBottom: 0,
	},
});

export default TouchableSingleChoice;
