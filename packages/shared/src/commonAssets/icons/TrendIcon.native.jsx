// React Native Trend Icon SVG Component
import React from "react";
import Svg, { Path, Rect } from "react-native-svg";

const TrendIcon = ({ size = 64, arrowColor = "#3B3245", barColor = "#F4C430" }) => (
	<Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
		{/* Axes */}
		<Path
			d="M6 4V58H60"
			stroke={arrowColor}
			strokeWidth="3"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>

		{/* Bars */}
		<Rect x="11" y="47" width="6" height="11" fill={barColor} />
		<Rect x="23" y="36" width="6" height="22" fill={barColor} />
		<Rect x="35" y="26" width="6" height="32" fill={barColor} />
		<Rect x="47" y="16" width="6" height="42" fill={barColor} />

		{/* Upward Trend Arrow */}
		<Path
			d="M11 44L28 27L36 35L58 13"
			stroke={arrowColor}
			strokeWidth="5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>

		{/* Arrow Head */}
		<Path
			d="M52 13H58V19"
			stroke={arrowColor}
			strokeWidth="5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

export default TrendIcon;
