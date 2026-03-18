import * as React from "react";
const ThunderSVG = (props) => (
	<svg
		width={14}
		height={18}
		viewBox="0 0 14 18"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<g clipPath="url(#clip0_10756_6868)">
			<path
				d="M1.06057 8.43569L6.68033 0.860507C7.12069 0.268362 7.94329 0.636579 7.94329 1.42548V7.28884C7.94329 7.76197 8.26656 8.14428 8.66477 8.14428H11.3987C12.0199 8.14428 12.3507 9.01283 11.9403 9.56651L6.32055 17.1407C5.88019 17.7329 5.05755 17.3647 5.05755 16.5758V10.7124C5.05755 10.2392 4.7343 9.85701 4.33611 9.85701H1.60119C0.979994 9.85701 0.650192 8.98846 1.06057 8.43569Z"
				fill={props?.color}
				stroke={props?.color}
				strokeWidth={1.13536}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
		<defs>
			<clipPath id="clip0_10756_6868">
				<rect width={14} height={18} fill={"white"} />
			</clipPath>
		</defs>
	</svg>
);
export default ThunderSVG;
