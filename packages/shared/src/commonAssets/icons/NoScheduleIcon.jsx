import React from "react";

const NoScheduleIcon = ({ size = 24, color = "currentColor" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		{/* Calendar Shape */}
		<path d="M10.5 21H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3.5" />
		<path d="M16 3v4" />
		<path d="M8 3v4" />
		<path d="M4 11h16" />
		{/* Prohibition Sign */}
		<circle cx="18" cy="18" r="4" />
		<line x1="15.17" y1="15.17" x2="20.83" y2="20.83" />
	</svg>
);

export default NoScheduleIcon;
