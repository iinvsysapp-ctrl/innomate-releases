import { ScrollView, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useRef, useState } from "react";
import HeirarchyoneCard from "./HeirarchyoneCard";
import ApartmentSvg from "../assets/Svg/ApartmentSvg";
import { width } from "../config/theme";

import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import {
	removeAsyncStorage,
	setAsyncStorage,
} from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import AddIconSVg from "../assets/Svg/AddIconSVG";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { apiService, elementProps } from "@packages/shared";
const data = ["Apartment 1", "Apartment 2", "Apartment 3"];

const TopHeirarchySection = ({ setHeirarchyName, setHeirarchyId, setRemoveDevice }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);

	const image = ApartmentSvg;
	const add = AddIconSVg;
	const navigation = useNavigation();

	const [containerWidth, setContainerWidth] = useState(0);
	const [contentWidth, setContentWidth] = useState(0);
	const [selectedItemId, setSelectedItemId] = useState(null);

	const [topHeiarchy, setTopHeirarchy] = useState([]);

	const apicall = async () => {
		const payload = {
			method: "get",
			url: "users/get-top-hierarchy",
			data: "",
		};
		const response = await apiService(payload);
		setTopHeirarchy(response.data.topHierarchy);
		setSelectedItemId(response.data?.topHierarchy ? response?.data?.topHierarchy[0]?._id : null);
		setHeirarchyName(response.data?.topHierarchy ? response?.data?.topHierarchy[0]?.name : null);
	};

	useEffect(() => {
		setHeirarchyId(selectedItemId);
	}, [selectedItemId]);

	useEffect(() => {
		const fetchData = async () => {
			await apicall();
		};
		fetchData();
	}, []);

	return (
		<View
          {...elementProps("TopHeirarchy_Container")} style={styles.container}>
			<View style={styles.textbox}>
				<Text
					style={[
						styles.title,
						{
							color: THEME.themeAutoIconSelectedColor,
						},
					]}
				>
					{Globalstrings.Apartment}
				</Text>
			</View>

			<ScrollView
				style={styles.row}
				contentContainerStyle={styles.rowContent}
				horizontal={true}
				showsHorizontalScrollIndicator={false}
				scrollEnabled={contentWidth > containerWidth}
				onContentSizeChange={(w, h) => setContentWidth(w)}
				onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
			>
				{topHeiarchy?.map((item, index) => (
					<View key={index} style={styles.eachCard}>
						<HeirarchyoneCard
							title={item.name}
							Image={image}
							onPress={() => {
								setSelectedItemId(item._id);
								setHeirarchyName(item.name);
								// apicall();
								setRemoveDevice(true);
								removeAsyncStorage("associativeDevices");
							}}
							isSelected={item._id === selectedItemId}
						/>
					</View>
				))}
				<View style={styles.eachCard}>
					<HeirarchyoneCard
						title={"Add"}
						Image={add}
						onPress={() => {
							navigation.navigate("Pairing");
						}}
						isSelected={false}
					/>
				</View>
			</ScrollView>
		</View>
	);
};

export default TopHeirarchySection;

const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	title: {
		fontSize: 16,
		fontFamily: FONT_FAMILY_BOLD,
		textAlign: "left",
	},
	textbox: {
		height: 40,
		justifyContent: "center",
		alignItems: "flex-start",
	},
	row: {
		height: 100,
	},
	rowContent: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-start",
	},
	eachCard: {
		width: width * 0.2,
		marginRight: width * 0.02,
	},
});
