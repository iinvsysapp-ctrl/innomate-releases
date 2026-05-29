// import { View, Text, StyleSheet } from "react-native";
// import React from "react";
// import { FONT_FAMILY_BOLD } from "../../common_constants";
// import { elementProps } from "@packages/shared";

// const TitleDescription = (props) => {
// 	return (
// 		<View
//           {...elementProps("titleDescription_Container")} style={styles.groupStyle}>
// 			<Text style={styles.titleStyle}>{props.Title}</Text>
// 			{props.Description && <Text style={styles.descriptionStyle}>{props.Description}</Text>}
// 			{props.note && (
// 				<Text
// 					style={[styles.descriptionStyle, { fontStyle: "normal", marginTop: 15, fontSize: 14 }]}
// 				>
// 					<Text style={{ fontWeight: "bold", fontSize: 14 }}>NOTE: </Text>
// 					{props.note}
// 				</Text>
// 			)}
// 		</View>
// 	);
// };

// const styles = StyleSheet.create({
// 	groupStyle: {
// 		width: "90%",
// 		marginVertical: "5%",
// 	},
// 	titleStyle: {
// 		color: "black",
// 		fontSize: 19,
// 		fontFamily: FONT_FAMILY_BOLD,
// 		marginBottom: "3%",
// 	},
// 	descriptionStyle: {
// 		fontSize: 16,
// 		color: "#555555",
// 		fontFamily: "ApercuPro-Regular",
// 	},
// });

// export default TitleDescription;
