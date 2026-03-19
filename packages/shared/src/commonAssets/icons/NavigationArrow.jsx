import * as React from "react";
const BackArrow = (props) => (
	<svg
		width={24}
		height={24}
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<path
			d="M12.0005 18.9961L5.00049 11.9961L12.0005 4.99609"
			stroke="#6B6B6B"
			strokeWidth={2.06379}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<path
			d="M19.0005 12H5.00049"
			stroke="#6B6B6B"
			strokeWidth={2.06379}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);
export default BackArrow;
