import * as React from "react";

const CircleCancelIcon = ({ size = 20, bgColor = "#FEF2F2", iconColor = "#D92D20" }) => (
	<svg width={size} height={size} viewBox="0 0 32 32">
		<circle cx="16" cy="16" r="16" fill={bgColor} />
		<line
			x1="10"
			y1="10"
			x2="22"
			y2="22"
			stroke={iconColor}
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
		<line
			x1="22"
			y1="10"
			x2="10"
			y2="22"
			stroke={iconColor}
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
	</svg>
);

export default CircleCancelIcon;
