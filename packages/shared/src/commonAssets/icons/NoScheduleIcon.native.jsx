import React from "react";
import Svg, { Path, Circle, Line } from "react-native-svg";

const NoScheduleIcon = ({ size = 24, color = "black" }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M10.5 21H6C4.89543 21 4 20.1046 4 19V7C4 5.89543 4.89543 5 6 5H18C19.1046 5 20 5.89543 20 7V10.5"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Path d="M16 3V7" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M8 3V7" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Path d="M4 11H20" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Circle cx="18" cy="18" r="4" stroke={color} strokeWidth="2" />
		<Line x1="15.5" y1="15.5" x2="20.5" y2="20.5" stroke={color} strokeWidth="2" />
	</Svg>
);

export default NoScheduleIcon;
