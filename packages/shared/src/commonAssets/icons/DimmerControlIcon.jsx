import * as React from "react";
const DimmerControlIcon = (props) => (
	<svg xmlns="http://www.w3.org/2000/svg" width={31} height={31} fill="none" {...props}>
		<path
			fill="#FFF5E3"
			d="M0 15.5C0 6.94 6.94 0 15.5 0 24.06 0 31 6.94 31 15.5 31 24.06 24.06 31 15.5 31 6.94 31 0 24.06 0 15.5Z"
		/>
		<path
			stroke="#C9A35F"
			strokeWidth={1.8}
			d="M15.499 11.125h7.5m-15 0h3.125m0 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Zm-3.125 8.75h7.5m4.375 0h3.125m-3.125 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"
		/>
	</svg>
);
export default DimmerControlIcon;
