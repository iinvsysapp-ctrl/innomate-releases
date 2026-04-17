import * as React from "react";
import Svg, { Path } from "react-native-svg";
const ValveIcon = ({ width = 11, height = 12, color = "#1E40AF" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 11 12"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M4.66667 3.33333V1.33333H2V0H8.66667V1.33333H6V3.33333H4.66667ZM0 12V6.66667H1.33333V7.33333H3.33333V5.33333H2.66667V4H8V5.33333H7.33333V7.33333H9.33333V6.66667H10.6667V12H9.33333V11.3333H1.33333V12H0ZM1.33333 10H9.33333V8.66667H6V5.33333H4.66667V8.66667H1.33333V10Z"
			fill={color}
		/>
	</Svg>
);
export default ValveIcon;
