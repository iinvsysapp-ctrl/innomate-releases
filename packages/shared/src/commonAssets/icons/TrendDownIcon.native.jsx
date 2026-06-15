import * as React from "react";
import Svg, { Path } from "react-native-svg";
const TrendDownIcon = ({ width = 20, height = 12, color = "#4CAF50" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 12 20"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M1.66948e-08 1.4L1.4 1.26404e-07L8.85 7.4L4.85 11.4L10 16.6L10 14L12 14L12 20L6 20L6 18L8.6 18L2 11.4L6 7.4L1.66948e-08 1.4Z"
			fill={color}
		/>
	</Svg>
);
export default TrendDownIcon;
