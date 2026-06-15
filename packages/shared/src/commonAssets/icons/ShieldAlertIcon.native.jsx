// React Native Component
// npm install react-native-svg

import React from "react";
import Svg, { Path, Line, Circle } from "react-native-svg";

const ShieldAlertIcon = ({ size = 20, color = "#000" }) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
			<Path
				d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			<Line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth={2} strokeLinecap="round" />

			<Circle cx="12" cy="16.5" r="0.6" fill={color} />
		</Svg>
	);
};

export default ShieldAlertIcon;
