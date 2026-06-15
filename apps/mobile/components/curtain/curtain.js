import React, { useRef, useState } from "react";
import { View, TouchableOpacity, Text } from "react-native";
import LottieView from "lottie-react-native";
import { height, width } from "../../config/theme";

const OPEN_SPEED = 0.1; // normal speed
const CLOSE_SPEED = 0.5; // 1.5x faster

const CurtainAnimation = () => {
	const animationRef = useRef(null);
	const [isPaused, setIsPaused] = useState(false);
	const [speed, setSpeed] = useState(OPEN_SPEED);

	const openCurtain = () => {
		console.log("open");
		setIsPaused(false);
		setSpeed(OPEN_SPEED);
		animationRef.current?.play(0, 120);
	};

	const closeCurtain = () => {
		console.log("close");
		setIsPaused(false);
		setSpeed(CLOSE_SPEED);
		animationRef.current?.play(240, 360);
	};

	const togglePause = () => {
		if (isPaused) {
			animationRef.current?.resume();
		} else {
			animationRef.current?.pause();
		}
		setIsPaused(!isPaused);
	};

	return (
		<View>
			<LottieView
				ref={animationRef}
				source={require("../../assets/Lottie/curtain.json")}
				loop={false}
				autoPlay={false}
				speed={speed}
				style={{
					height: height / 2,
					width: width,
					backgroundColor: "transparent",
				}}
			/>

			<View
				style={{ flexDirection: "row", justifyContent: "space-around", backgroundColor: "red" }}
			>
				<TouchableOpacity onPress={openCurtain}>
					<Text>Open Curtain</Text>
				</TouchableOpacity>

				<TouchableOpacity onPress={closeCurtain}>
					<Text>Close Curtain</Text>
				</TouchableOpacity>

				<TouchableOpacity onPress={togglePause}>
					<Text>{isPaused ? "Resume" : "Pause"}</Text>
				</TouchableOpacity>
			</View>
		</View>
	);
};

export default CurtainAnimation;
