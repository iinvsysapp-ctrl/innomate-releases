import LottieView from "lottie-react-native";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { memo } from "react";
import { elementProps } from "../../../helper/elementid";
import { FONT_FAMILY_BOLD, height } from "../../common_constants";
import { useSelector } from "react-redux";

const LoaderComponent = memo(({ height, component }) => {
	// useEffect(() => {
	//   setTimeout(() => onAnimationEnd(), 3000);
	// }, []);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<View style={[Styles.main, { height }]}>
			<View
				style={{
					height: "80%",
					width: "80%",
					alignItems: "center",
					justifyContent: "center",
					// backgroundColor: "red",
				}}
			>
				{component ? (
					<ActivityIndicator size={30} color={app_theme?.mode == "dark" ? "#ffff" : "#000"} />
				) : (
					<Text
						style={{
							fontFamily: FONT_FAMILY_BOLD,
							fontSize: 18,
							color: app_theme?.mode == "dark" ? "white" : "black",
						}}
					>
						Loading ...
					</Text>
				)}

				{/* <LottieView
          {...elementProps("SplashLottie")}
          source={require("../../commonAssets/lottie/lottie_loading 2.json")}
          autoPlay
          loop={true}
          // onAnimationFinish={onAnimationEnd}
          style={{
            alignItems: "center",
            justifyContent: "center",
          }}
        /> */}
			</View>
		</View>
	);
});

const Styles = StyleSheet.create({
	main: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0, 0, 0, 0.2)", // optional dim effect
		zIndex: 200,
		alignItems: "center",
		justifyContent: "center",
	},
});

export default LoaderComponent;
