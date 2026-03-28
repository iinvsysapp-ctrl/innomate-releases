import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
const BackIcon_SVG = (props) => {
	return (
		<Svg
			width={wpFromPx(21)}
			height={hpFromPx(21)}
			viewBox="0 0 8 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M7 1L1.70711 6.29289C1.31658 6.68342 1.31658 7.31658 1.70711 7.70711L7 13"
				stroke={props.color}
				strokeWidth={2}
				strokeLinecap="round"
			/>
		</Svg>
	);
};
export default BackIcon_SVG;
