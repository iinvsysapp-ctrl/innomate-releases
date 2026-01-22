import React from "react";

export default function CheckBox({ color }) {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 30 30"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="15" cy="15" r="15" fill={color} />
			<line x1="5.23503" y1="14.322" x2="12.5691" y2="22.2726" stroke="black" strokeWidth="2" />
			<line x1="25.6803" y1="9.73279" x2="11.6803" y2="22.7328" stroke="black" strokeWidth="2" />
		</svg>
	);
}
