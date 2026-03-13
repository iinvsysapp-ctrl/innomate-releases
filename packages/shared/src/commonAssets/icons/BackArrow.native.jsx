import * as React from "react";
import Svg, { Path } from "react-native-svg";
const BackArrow = ({ width = 24, height = 24, color = "#6B6B6B" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<Path
			d="M12.001 18.9978L5.00098 11.9978L12.001 4.9978"
			stroke={color}
			strokeWidth={2.06379}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M19.001 12H5.00098"
			stroke={color}
			strokeWidth={2.06379}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default BackArrow;
