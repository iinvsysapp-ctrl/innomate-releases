import * as React from "react";
const HomeIcon = (props) => (
	<svg
		width={16}
		height={16}
		viewBox="0 0 16 16"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<g clipPath="url(#clip0_93_6700)">
			<path
				d="M0.571625 9.14342L8.0002 1.71484L15.4288 9.14342"
				stroke={props.color || "rgba(107, 107, 107, 1)"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M2.85678 6.85808V14.2866H13.1425V6.85808"
				stroke={props.color || "rgba(107, 107, 107, 1)"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
		<defs>
			<clipPath id="clip0_93_6700">
				<rect width={16} height={16} fill={props.color || "rgba(107, 107, 107, 1)"} />
			</clipPath>
		</defs>
	</svg>
);

export default HomeIcon;
