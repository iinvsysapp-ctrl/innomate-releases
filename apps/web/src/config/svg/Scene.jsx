import * as React from "react";
const SceneIcon = (props) => (
	<svg
		width={16}
		height={16}
		viewBox="0 0 16 16"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<g clipPath="url(#clip0_93_6746)">
			<path
				d="M7.99999 11.3333C9.84094 11.3333 11.3333 9.84094 11.3333 7.99999C11.3333 6.15904 9.84094 4.66666 7.99999 4.66666C6.15904 4.66666 4.66666 6.15904 4.66666 7.99999C4.66666 9.84094 6.15904 11.3333 7.99999 11.3333Z"
				stroke={props.color || "#797979"}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M7.99999 0.666656V1.99999M7.99999 14V15.3333M2.79999 2.79999L3.73332 3.73332M12.2667 12.2667L13.2 13.2M0.666656 7.99999H1.99999M14 7.99999H15.3333M2.79999 13.2L3.73332 12.2667M12.2667 3.73332L13.2 2.79999"
				stroke={props.color || "#797979"}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
		<defs>
			<clipPath id="clip0_93_6746">
				<rect width={16} height={16} fill={props.color || "#FFFFFF"} />
			</clipPath>
		</defs>
	</svg>
);
export default SceneIcon;
