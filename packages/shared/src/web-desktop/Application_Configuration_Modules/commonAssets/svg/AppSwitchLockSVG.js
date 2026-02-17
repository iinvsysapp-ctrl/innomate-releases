import React from "react";
import Svg, { Rect, Circle, Line } from "react-native-svg";

const AppSwitchLockIconDetailed = ({ size = 22, color = "#797979" }) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
			{/* Outer phone */}
			<Rect
				x="6"
				y="1"
				width="15"
				height="22"
				rx="2"
				stroke={color}
				strokeWidth="1.5"
				fill="none"
			/>

			{/* Screen area */}
			<Rect
				x="7.5"
				y="3.5"
				width="12"
				height="15"
				rx="0.5"
				stroke={color}
				strokeWidth="0.5"
				fill="none"
			/>

			{/* Three lines inside phone (representing app switches) */}
			<Line x1="9" y1="7" x2="18" y2="7" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
			<Line
				x1="9"
				y1="10"
				x2="18"
				y2="10"
				stroke={color}
				strokeWidth="1.2"
				strokeLinecap="round"
			/>
			<Line
				x1="9"
				y1="13"
				x2="18"
				y2="13"
				stroke={color}
				strokeWidth="1.2"
				strokeLinecap="round"
			/>

			{/* Home button */}
			<Circle cx="14" cy="20.5" r="1" stroke={color} strokeWidth="0.8" fill="none" />
		</Svg>
	);
};

export default AppSwitchLockIconDetailed;
