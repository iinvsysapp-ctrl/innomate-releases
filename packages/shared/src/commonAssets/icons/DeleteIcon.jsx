import * as React from "react";
const DeleteIcon = ({ width = 12, height = 17, color = "#FF6B6B" }) => (
	<svg
		width={width}
		height={height}
		viewBox="0 0 11 15"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			d="M8.25 4.75V12.6667H2.25V4.75H8.25ZM7.125 0H3.375L2.625 0.791667H0V2.375H10.5V0.791667H7.875L7.125 0ZM9.75 3.16667H0.75V12.6667C0.75 13.5375 1.425 14.25 2.25 14.25H8.25C9.075 14.25 9.75 13.5375 9.75 12.6667V3.16667Z"
			fill={color}
		/>
	</svg>
);
export default DeleteIcon;
