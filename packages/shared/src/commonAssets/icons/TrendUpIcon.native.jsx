import * as React from "react";
import Svg, { Path } from "react-native-svg";
const TrendUpIcon = ({ width = 20, height = 12, color = "#4CAF50" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 20 12"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M1.4 12L0 10.6L7.4 3.15L11.4 7.15L16.6 2H14V0H20V6H18V3.4L11.4 10L7.4 6L1.4 12Z"
			fill={color}
		/>
	</Svg>
);
export default TrendUpIcon;
