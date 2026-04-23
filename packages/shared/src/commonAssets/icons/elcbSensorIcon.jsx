import * as React from "react";
const ELCBSensor_SVG = (props) => (
	<svg
		width={18}
		height={18}
		viewBox="0 0 18 18"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<path
			d="M7.36875 14.58L13.1906 9H8.69063L9.50625 3.8925L4.30313 9.9H8.2125L7.36875 14.58ZM4.5 18L5.625 11.7H0L10.125 0H12.375L11.25 7.2H18L6.75 18H4.5Z"
			fill={props?.color || "#C9A35F"}
		/>
	</svg>
);
export default ELCBSensor_SVG;
