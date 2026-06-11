// React JS Component

import React from "react";

const ShieldAlertIcon = ({ size = 20, color = "currentColor" }) => {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<path
				d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
				stroke={color}
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			<line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="2" strokeLinecap="round" />

			<circle cx="12" cy="16.5" r="0.6" fill={color} />
		</svg>
	);
};

export default ShieldAlertIcon;
