import React from "react";
import Svg, { Polyline, Circle } from "react-native-svg";

const VoltageFluctuationIcon = ({
	size = 24,
	color = "#1C1C1E",
	strokeWidth = 1.8,
	style,
	...rest
}) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		accessibilityLabel="Voltage Fluctuations"
		accessibilityRole="image"
		style={style}
		{...rest}
	>
		<Polyline
			points="2,12 7,12 9,4 11,17 13,12 15,10 17,14 19,12 22,12"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			fill="none"
		/>

		{/* Accent dot at peak */}
		<Circle cx="9" cy="2.5" r="1.1" fill={color} />
	</Svg>
);

export default VoltageFluctuationIcon;
