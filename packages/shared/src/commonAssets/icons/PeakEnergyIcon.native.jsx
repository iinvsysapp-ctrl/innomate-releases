// React Native SVG Component
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

const PeakEnergyIcon = ({ size = 64, color = "#1E1B1B" }) => (
	<Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
		{/* Flame */}
		<Path
			d="M35.5 4C38 13 31 18 31 24C31 28 34 31 38 31C42 31 45 28 45 23C50 27 54 34 54 41C54 52 45 60 32 60C19 60 10 52 10 41C10 29 18 21 25 14C28 11 31 8 35.5 4Z"
			fill={color}
		/>

		{/* Inner Bolt Circle */}
		<Circle cx="32" cy="42" r="11" fill="white" />

		{/* Lightning Bolt */}
		<Path d="M34.5 33L27 43H31L29.5 51L37 40.5H32.5L34.5 33Z" fill={color} />
	</Svg>
);

export default PeakEnergyIcon;
