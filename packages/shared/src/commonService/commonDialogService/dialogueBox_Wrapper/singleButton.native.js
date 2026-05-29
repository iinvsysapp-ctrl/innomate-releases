import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { PRIMARY } from "@packages/shared";
import { elementProps } from "../../helper";

const SingleButton = (props) => {
	return (
		<View {...elementProps("Single_Button_container")} style={styles.buttonView}>
			<TouchableOpacity {...elementProps("Single_Button")} onPress={() => props.onClick()}>
				<Text style={styles.buttonStyle}>{props.text}</Text>
			</TouchableOpacity>
		</View>
	);
};

const styles = StyleSheet.create({
	buttonView: {
		marginRight: "5%",
		marginBottom: "4%",
	},
	buttonStyle: {
		color: PRIMARY,
		fontSize: 15,
		padding: "2%",
	},
});

export default SingleButton;
