import * as React from "react";
const HierarchyIcon = ({ width = 20, height = 20, color = "#C9A35F" }) => (
	<svg
		width={20}
		height={20}
		viewBox="0 0 20 20"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path
			d="M4.17629 13.3214V9.89286H15.6049V13.3214M9.89286 9.89286V6.46429M6.46429 0.75H13.3214V6.46429H6.46429V0.75ZM12.1786 13.3214H19.0357V19.0357H12.1786V13.3214ZM0.75 13.3214H7.60714V19.0357H0.75V13.3214Z"
			stroke={color}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
export default HierarchyIcon;
