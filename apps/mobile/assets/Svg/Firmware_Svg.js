import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";

function Firmware_Svg({ color = "#797979", ...props }) {
	return (
		<Svg
			width={wpFromPx(19)}
			height={hpFromPx(20)}
			viewBox="0 0 14 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M10 3H4a1 1 0 00-1 1v6a1 1 0 001 1h6a1 1 0 001-1V4a1 1 0 00-1-1zM5 3V.5M9 3V.5M3 9H.5M3 5H.5M9 11v2.5M5 11v2.5M11 5h2.5M11 9h2.5M8.5 7.5h-2"
				stroke={color}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
}

export default Firmware_Svg;
