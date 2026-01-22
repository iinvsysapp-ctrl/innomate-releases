import * as React from "react";
const CausionSVG = (props) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 31 27"
		width="100%"
		height="100%"
		fill="none"
		{...props}
	>
		<path
			stroke={props?.color || "#DC3545"}
			d="M13.335 1.75c.962-1.667 3.368-1.667 4.33 0l12.124 21c.962 1.667-.24 3.75-2.165 3.75H3.376c-1.864 0-3.052-1.955-2.249-3.593l.084-.157 12.124-21Z"
		/>
		<path
			stroke={props?.color || "#DC3545"}
			strokeLinecap="round"
			strokeLinejoin="round"
			d="M16.389 9v5.385H19.5L14.611 23v-5.385H11.5L16.389 9Z"
		/>
	</svg>
);
export default CausionSVG;
