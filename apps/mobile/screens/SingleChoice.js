import { FONT_FAMILY_REGULAR } from "../config/theme";
import React, { useState } from "react";
import { SafeAreaView, StyleSheet, View, Text, FlatList } from "react-native";
import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
import LinearGradient from "react-native-linear-gradient";
import ToggleSwitch from "toggle-switch-react-native";
import { elementProps } from "@packages/shared";
const SingleChoice = ({ route, navigation }) => {
	let pageTitle = route.params.title;
	let choices = route.params.value;
	let description = route.params.description;
	let elementId = route.params.elementId;
	let viewId = route.params.viewId;

	const [data, setData] = useState(choices);
	const [local_info, setLocal_info] = useState({});

	// useEffect(() => {
	//   BackHandler.addEventListener("hardwareBackPress", props.dataUpdate(data));
	//   return () => {
	//     BackHandler.removeEventListener(
	//       "hardwareBackPress",
	//       props.dataUpdate(data)
	//     );
	//   };
	// }, []);

	// render item function

	const onUpdateValue = (index, value) => {
		data[index].selected = value;
		if (value == true) {
			data.forEach((el) => (el.selected = !value));
			data[index].selected = value;
			route.params.onChangeFunction(data, viewId, elementId);
			setData([...data]);
		} else if (value == false) {
			data[0].selected = true;
			// data[index].selected = value;
			route.params.onChangeFunction(data);
			setData([...data]);
		}
		route.params.onChangeFunction(data, viewId, elementId);
	};
	const renderItem = ({ item, index }) => (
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
			{...elementProps("SingleChoice_LinearGradient")}
			start={{ x: 0, y: 0 }}
			end={{ x: 1, y: 1 }}
			colors={["#101010", "#101010"]}
			style={{ flex: 1 }}
		>
			{/* page back icon and title */}
			<BackIcon
				{...elementProps(`SingleChoice_BackButton`)}
				title={pageTitle}
				onPress={() => {
					navigation.goBack();
				}}
			/>

			<SafeAreaView {...elementProps("SingleChoice_SafeAreaView")} style={styles.container}>
				<View {...elementProps("SingleChoice_HeaderSpace")} style={{ flex: 0 }}></View>

				<View {...elementProps("SingleChoice_ListContainer")} style={styles.listContainer}>
					<FlatList
						initialNumToRender={10}
						maxToRenderPerBatch={10}
						windowSize={11}
						{...elementProps("SingleChoice_FlatList")}
						data={data}
						renderItem={renderItem}
						keyExtractor={(item) => item.selectedval}
					/>
				</View>
			</SafeAreaView>

			{/* page description on bottom */}
			<View
				{...elementProps("SingleChoice_DescriptionContainer")}
				style={{
					margin: "5%",
				}}
			>
				<Text
					{...elementProps("SingleChoice_DescriptionText")}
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
	<View {...elementProps(`SingleChoice_Item_${index}`)} style={styles.item}>
		<Text {...elementProps(`SingleChoice_ItemLabel_${index}`)} style={styles.title}>
			{label}
		</Text>
		<ToggleSwitch
			{...elementProps(`SingleChoice_Toggle_${index}`)}
			onColor="#39FFE7"
			offColor="#282828"
			size="medium"
			circleColor="#000"
			thumbOnStyle={{ backgroundColor: "#000" }}
			thumbOffStyle={{ backgroundColor: "#39FFE7" }}
			isOn={selected}
			onToggle={(value) => onUpdateValue(index, value)}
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
		justifyContent: "center",
		fontSize: 15,
	},
});

export default SingleChoice;
