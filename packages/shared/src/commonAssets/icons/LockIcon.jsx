import * as React from "react";
const LockIcon = ({ width = 18, height = 19, color = "#C9A35F", strokeWidth = 1.5 }) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={width}
		height={height}
		viewBox="0 0 18 19"
		fill="none"
	>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={strokeWidth}
			d="M14.25 8.71H3.75c-.828 0-1.5.71-1.5 1.584v5.542c0 .874.672 1.583 1.5 1.583h10.5c.828 0 1.5-.709 1.5-1.583v-5.542c0-.874-.672-1.583-1.5-1.583ZM5.25 8.71V5.545c0-1.05.395-2.056 1.098-2.799A3.653 3.653 0 0 1 9 1.585c.995 0 1.948.418 2.652 1.16a4.073 4.073 0 0 1 1.098 2.8V8.71"
		/>
	</svg>
);
export default LockIcon;
