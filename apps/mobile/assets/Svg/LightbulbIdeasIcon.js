import React from "react";
import { View } from "react-native";
import Svg, { Circle, Path, Line, G, Rect } from "react-native-svg";

const LightbulbIdeasIcon = ({
	size = 64,
	color = "#000000ff",
	stroke = "#000",
	strokeWidth = 4,
}) => {
	return (
		<View style={{ width: size, height: size }}>
			<Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
				{/* House outline */}
				<Path
					d="M32 8L10 26V56C10 57.1046 10.8954 58 12 58H52C53.1046 58 54 57.1046 54 56V26L32 8Z"
					stroke={color}
					strokeWidth={strokeWidth}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>

				{/* Roof */}
				<Path
					d="M8 28L32 8L56 28"
					stroke={color}
					strokeWidth={strokeWidth}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>

				{/* Chimney */}
				<Rect x="44" y="12" width="6" height="10" fill={color} />

				{/* Top slider line */}
				<Line
					x1="20"
					y1="30"
					x2="44"
					y2="30"
					stroke={color}
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<Circle cx="38" cy="30" r="3" fill={color} />

				{/* Middle slider line */}
				<Line
					x1="20"
					y1="40"
					x2="44"
					y2="40"
					stroke={color}
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<Circle cx="28" cy="40" r="3" fill={color} />

				{/* Bottom slider line */}
				<Line
					x1="20"
					y1="50"
					x2="44"
					y2="50"
					stroke={color}
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<Circle cx="35" cy="50" r="3" fill={color} />
			</Svg>
		</View>
	);
};

export default LightbulbIdeasIcon;
