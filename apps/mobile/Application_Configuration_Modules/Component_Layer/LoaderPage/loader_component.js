import LottieView from "lottie-react-native";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { memo } from "react";
import { elementProps } from "../../../helper/elementid";
import { FONT_FAMILY_BOLD, height } from "../../common_constants";
import { useSelector } from "react-redux";
import { color } from "framer-motion";

const LoaderComponent = memo(({ height, component, theme }) => {
	// useEffect(() => {
	//   setTimeout(() => onAnimationEnd(), 3000);
	// }, []);
	// const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<View style={[Styles.main, { height }]}>
			<View
				style={{
					height: "100%",
					width: "100%",
					alignItems: "center",
					justifyContent: "center",
					backgroundColor: theme.colors.background,
				}}
			>
				{component ? (
					<ActivityIndicator size={30} color={theme.colors.textPrimary} />
				) : (
					<Text
						style={{
							fontFamily: FONT_FAMILY_BOLD,
							fontSize: 18,
							color: theme.colors.textPrimary,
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
