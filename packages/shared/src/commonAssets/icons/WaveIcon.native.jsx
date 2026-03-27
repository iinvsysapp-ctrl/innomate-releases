import React from "react";
import Svg, { Polyline } from "react-native-svg";

const WaveIcon = ({ color = "#16A34A", size = 16 }) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
			<Polyline
				points="22 12 18 12 15 21 9 3 6 12 2 12"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
};

export default WaveIcon;
