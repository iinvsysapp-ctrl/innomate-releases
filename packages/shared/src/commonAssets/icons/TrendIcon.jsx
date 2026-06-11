import React from "react";

const TrendIcon = ({ size = 200, color = "#C8CED8" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 512 512"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		{/* Container Background */}
		<rect x="25" y="25" width="462" height="462" rx="30" fill="#363945" />

		{/* Axes */}
		<path
			d="M80 80V432H432"
			stroke={color}
			strokeWidth="8"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>

		{/* Non-Overlapping Bars */}
		<rect x="110" y="340" width="40" height="92" rx="4" fill={color} />
		<rect x="190" y="280" width="40" height="152" rx="4" fill={color} />
		<rect x="270" y="310" width="40" height="122" rx="4" fill={color} />
		<rect x="350" y="220" width="40" height="212" rx="4" fill={color} />

		{/* Zig-Zag Arrow (Positioned higher to avoid overlap) */}
		<path
			d="M100 220 L180 140 L260 180 L360 80 L420 120"
			stroke={color}
			strokeWidth="12"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		{/* Arrow Tip */}
		<path
			d="M380 85 L420 80 L415 120"
			stroke={color}
			strokeWidth="12"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

export default TrendIcon;
