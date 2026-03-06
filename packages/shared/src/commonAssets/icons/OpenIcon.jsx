import * as React from "react";
const OpenIcon = ({ width = 14, height = 14, color = "#6B6B6B" }) => (
	<svg
		width={width}
		height={height}
		viewBox="0 0 18 18"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			d="M8.75 2.75H2.75C2.21957 2.75 1.71086 2.96071 1.33579 3.33579C0.960714 3.71086 0.75 4.21957 0.75 4.75V14.75C0.75 15.2804 0.960714 15.7891 1.33579 16.1642C1.71086 16.5393 2.21957 16.75 2.75 16.75H12.75C13.2804 16.75 13.7891 16.5393 14.1642 16.1642C14.5393 15.7891 14.75 15.2804 14.75 14.75V8.75M7.75 9.75L16.75 0.75M16.75 0.75H11.75M16.75 0.75V5.75"
			stroke={color}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
export default OpenIcon;
