import * as React from "react";
const CircleCancelIcon = ({ size = 25, bgColor = "#FEF2F2", iconColor = "#D92D20" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 50 50"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<rect width={50} height={50} rx={25} fill={bgColor} />

		<path
			d="M32 19.4094L26.4094 25L32 30.5906L30.5906 32L25 26.4094L19.4094 32L18 30.5906L23.5906 25L18 19.4094L19.4094 18L25 23.5906L30.5906 18L32 19.4094Z"
			fill={iconColor}
		/>
	</svg>
);
export default CircleCancelIcon;
