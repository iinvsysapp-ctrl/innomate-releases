import * as React from "react";

// Connected device / IoT hub icon: signal arcs above a device body
const TotalDeviceIcon = ({ height = 40, width = 40, color = "#C9A35F" }) => (
	<svg
		width={width}
		height={height}
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		{/* Signal arcs */}
		<path
			d="M4.5 7a10.5 10.5 0 0 1 15 0"
			stroke={color}
			strokeWidth="1.7"
			strokeLinecap="round"
		/>
		<path
			d="M7 10a7 7 0 0 1 10 0"
			stroke={color}
			strokeWidth="1.7"
			strokeLinecap="round"
		/>
		<path
			d="M9.5 13a4 4 0 0 1 5 0"
			stroke={color}
			strokeWidth="1.7"
			strokeLinecap="round"
		/>
		{/* Center dot */}
		<circle cx="12" cy="16" r="1.5" fill={color} />
		{/* Device base */}
		<rect x="4" y="18.5" width="16" height="3" rx="1.5" stroke={color} strokeWidth="1.5" />
	</svg>
);

export default TotalDeviceIcon;
