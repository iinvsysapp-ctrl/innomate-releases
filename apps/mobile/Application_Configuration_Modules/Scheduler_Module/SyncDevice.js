import { View } from "react-native";
import React from "react";
import LottieView from "lottie-react-native";
import { BlurView } from "@react-native-community/blur";
import { elementProps } from "@packages/shared";

const SyncDevice = () => {
	return (
		<>
			<BlurView
				style={{
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
					zIndex: 1,
					position: "absolute",
				}}
				blurAmount={10}
				overlayColor={"rgba(0, 0, 0, .72)"}
				reducedTransparency
				FallbackColor="black"
			/>
			<View
				style={{
					position: "absolute",
					justifyContent: "center",
					alignItems: "center",
					alignSelf: "center",
					zIndex: 4,
				}}
			>
				<LottieView
					style={{ width: 500, height: 500 }}
					source={require("../commonAssets/lottie/sync.json")}
					autoPlay
					resizeMode="contain"
				/>
			</View>
		</>
	);
};

export default SyncDevice;
