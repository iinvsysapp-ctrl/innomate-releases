import * as React from "react";

// Currency-neutral "money" icon — a coin with a universal currency symbol.
// Used in place of region-specific glyphs (e.g. the rupee CostIcon).
const MoneyIcon = ({ width, height = 22, color = "#C8922A" }) => {
	const w = width ?? height;
	return (
		<svg
			width={w}
			height={height}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<circle cx="12" cy="12" r="9.25" stroke={color} strokeWidth="1.6" />
			<path
				d="M14.5 8.8C14.5 7.6 13.34 7 12 7C10.66 7 9.5 7.55 9.5 8.9C9.5 10.45 11 10.72 12 11C13 11.28 14.5 11.6 14.5 13.1C14.5 14.45 13.34 15 12 15C10.66 15 9.5 14.4 9.5 13.2"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M12 5.6V7M12 15V16.4"
				stroke={color}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>
	);
};

export default MoneyIcon;
