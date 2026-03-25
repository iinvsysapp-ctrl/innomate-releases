import * as React from "react";

const PaginationArrowIcon = ({ direction = "right", ...props }) => {
	return (
		<svg
			width={46}
			height={35}
			viewBox="0 0 50 39"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{
				transform: direction === "left" ? "rotate(180deg)" : "none",
			}}
			{...props}
		>
			<path
				d="M0 10C0 4.47715 4.47715 0 10 0H40C45.5228 0 50 4.47715 50 10V29C50 34.5228 45.5228 39 40 39H10C4.47715 39 0 34.5228 0 29V10Z"
				// fill="#F4F4F4"
			/>
			<path
				d="M22.6387 23.5752L26.5668 19.5786L22.6387 15.582"
				stroke="#6B6B6B"
				strokeWidth={1.3322}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
};

export default PaginationArrowIcon;
