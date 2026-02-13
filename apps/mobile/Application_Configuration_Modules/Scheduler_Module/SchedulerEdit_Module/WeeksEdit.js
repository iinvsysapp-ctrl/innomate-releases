import { View } from "react-native";
import React from "react";
import { FlatList } from "react-native-gesture-handler";
import { DAYS } from "../Schedule_Constant";
import { useSelector } from "react-redux";

const WeeksEdit = ({ Item, width }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	return (
		<View
			style={{
				flexDirection: "row",
				display: "flex",
				justifyContent: "space-around",
				alignItems: "center",
				width: isTablet ? 320 : width || "100%",
			}}
		>
			<FlatList
				data={DAYS}
				horizontal
				scrollEnabled={false}
				showsHorizontalScrollIndicator={false}
				keyExtractor={(item) => item.value.toString()}
				contentContainerStyle={{
					paddingLeft: 2,
					flex: 1,
					justifyContent: "space-around",
					alignItems: "center",
				}}
				renderItem={({ item }) => (
					<Item index={item.value} value={item.value} label={item.label} />
				)}
			/>
		</View>
	);
};

export default WeeksEdit;
