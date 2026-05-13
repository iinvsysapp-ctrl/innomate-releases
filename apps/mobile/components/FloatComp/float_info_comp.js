import { StyleSheet, Text, View } from "react-native";
import LowWaterLevelSVG from "../../assets/Svg/LowWaterLevelSVG";
import FullWaterLevelSVG from "../../assets/Svg/FullWaterLevelSVG";
import { useTheme, elementProps } from "@packages/shared";
import HighlightedTextSVG from "../../assets/Svg/HighlightedTextSVG";

const FloatInfoComp = () => {
	const { theme } = useTheme();
	const styles = StyleSheet.create({
		mainView: {
			marginTop: 2,
			marginBottom: 5,
			height: "40%",
			width: "100%",
			justifyContent: "space-around",
		},
		cardView: {
			alignItems: "center",
			flexDirection: "row",
			justifyContent: "space-around",
			height: "44%",
			borderRadius: 20,
			backgroundColor: theme.colors.secondary,
		},
		descView: {
			width: "45%",
			gap: 3,
		},
		titleText: {
			color: theme.colors.textPrimary,
			fontSize: 16,
			fontWeight: "600",
		},
		descText: {
			fontSize: 12,
			color: theme.colors.textSecondary,
		},
	});
	return (
		<View
          {...elementProps("float_info_comp_Container")} style={styles.mainView}>
			<View style={styles.cardView}>
				<LowWaterLevelSVG />
				<View style={styles.descView}>
					<Text style={styles.titleText}>Low Water Level</Text>
					<Text style={styles.descText}>
						Water level is below threshold. Motor started to refill tank.
					</Text>
				</View>
				<HighlightedTextSVG />
			</View>
			<View style={styles.cardView}>
				<FullWaterLevelSVG />
				<View style={styles.descView}>
					<Text style={styles.titleText}>Tank Full</Text>
					<Text style={styles.descText}>Tank is filled to maximum capacity. Motor stopped.</Text>
				</View>
				<HighlightedTextSVG text="MOTOR STOPPED" color={"#66BB6A"} />
			</View>
		</View>
	);
};

export default FloatInfoComp;
