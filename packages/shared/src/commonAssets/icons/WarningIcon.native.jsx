import React from "react";
import Svg, { Path, Line, Circle } from "react-native-svg";

const WarningIcon = ({ size = 14, color = "#E05252" }) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
			{/* Triangle */}
			<Path d="M1 21h22L12 2 1 21z" stroke={color} strokeWidth={2} />

			{/* Line */}
			<Line x1="12" y1="9" x2="12" y2="14" stroke={color} strokeWidth={2} />

			{/* Dot */}
			<Circle cx="12" cy="17" r="1" fill={color} />
		</Svg>
	);
};

export default WarningIcon;
