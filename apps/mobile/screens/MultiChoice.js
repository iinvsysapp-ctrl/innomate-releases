import React, { Component, useRef, useCallback, useState } from "react";
import {
	SafeAreaView,
	StyleSheet,
	ScrollView,
	View,
	Text,
	Pressable,
	FlatList,
} from "react-native";

import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
import LinearGradient from "react-native-linear-gradient";
import ToggleSwitch from "toggle-switch-react-native";
import { width, PADDING, MARGIN, FONT_FAMILY_REGULAR } from "../config/theme";
import { elementProps } from "@packages/shared";
const MultiChoice = ({ route, navigation }) => {
	let pageTitle = route.params.title;
	let choices = route.params.value;
	let description = route.params.description;
	let elementId = route.params.elementId;
	let viewId = route.params.viewId;

	const [data, setData] = useState(choices);

	// render item function

	onUpdateValue = (index, value) => {
		data[index].selected = value;
		setData([...data]);
		route.params.onChangeFunction(data, viewId, elementId);
	};
	renderItem = ({ item, index }) => (
		<ItemRenderer
			key={index}
			index={index}
			selected={item.selected}
			label={item.selectedval}
			onUpdateValue={onUpdateValue}
		/>
	);

	return (
		// Page gradient view
		<LinearGradient
			{...elementProps("MultiChoice_LinearGradient")}
			start={{ x: 0, y: 0 }}
			end={{ x: 1, y: 1 }}
			colors={["#101010", "#101010"]}
			style={{ flex: 1 }}
		>
			{/* page back icon and title */}
			<BackIcon
				title={pageTitle}
				onPress={() => navigation.goBack()}
				{...elementProps(`MultiChoice_BackButton`)}
			/>

			<SafeAreaView {...elementProps("MultiChoice_SafeAreaView")} style={styles.container}>
				<View {...elementProps("MultiChoice_HeaderSpace")} style={{ flex: 0 }}></View>

				<View {...elementProps("MultiChoice_ListContainer")} style={styles.listContainer}>
					<FlatList
						initialNumToRender={10}
						maxToRenderPerBatch={10}
						windowSize={11}
						{...elementProps("MultiChoice_FlatList")}
						data={data}
						renderItem={renderItem}
						keyExtractor={(item) => item.selectedval}
					/>
				</View>
			</SafeAreaView>
			{/* page description on bottom */}
			<View
				{...elementProps("MultiChoice_DescriptionContainer")}
				style={{
					margin: "5%",
				}}
			>
				<Text
					{...elementProps("MultiChoice_DescriptionText")}
					style={{
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: 15,
						color: "#fff",
						textAlign: "center",
					}}
				>
					{description}
				</Text>
			</View>
		</LinearGradient>
	);
};

const ItemRenderer = ({ index, label, selected, onUpdateValue }) => (
	<View {...elementProps(`MultiChoice_Item_${index}`)} style={styles.item}>
		<Text {...elementProps(`MultiChoice_ItemLabel_${index}`)} style={styles.title}>
			{label}
		</Text>
		<ToggleSwitch
			onColor="#39FFE7"
			offColor="#282828"
			size="medium"
			circleColor="#000"
			thumbOnStyle={{ backgroundColor: "#000" }}
			thumbOffStyle={{ backgroundColor: "#39FFE7" }}
			isOn={selected}
			onToggle={(value) => onUpdateValue(index, value)}
			{...elementProps(`MultiChoice_Toggle_${index}`)}
		/>
	</View>
);

const styles = StyleSheet.create({
	item: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		padding: "3%",
		marginHorizontal: "3%",
	},

	title: {
		// textTransform: "capitalize",
		color: "#ffffff",
		fontFamily: FONT_FAMILY_REGULAR,
		fontSize: 15,
	},
});

export default MultiChoice;
