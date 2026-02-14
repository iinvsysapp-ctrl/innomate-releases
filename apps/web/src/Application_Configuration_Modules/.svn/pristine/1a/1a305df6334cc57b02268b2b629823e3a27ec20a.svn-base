import React from "react";
import { View, Text } from "react-native";
import { styles } from "../../../../screens/stylesHome";
import { elementProps } from "../../../../helper/elementid";

const Dashboard = (props) => {
	return (
		<View style={styles.subContainer}>
			<Text {...elementProps(props.elementNameText)} style={styles.heading}>
				{props.label}
			</Text>

			<View {...elementProps(props.elementNameView)} style={styles.box}>
				{props.real_value?.eleTempQueryStatus == true ? (
					<>
						{props.real_value?.[props.variable] !== "" &&
						props.real_value?.[props.variable] !== undefined ? (
							<Text {...elementProps(props.elementNameThird)} style={styles.boxText}>
								{props.real_value?.[props.variable]}
								{props.unit}
							</Text>
						) : (
							<Text style={styles.boxText}>{props.symbol1}</Text>
						)}
					</>
				) : (
					<Text style={styles.boxText}>{props.symbol2}</Text>
				)}
			</View>
		</View>
	);
};

export default Dashboard;
