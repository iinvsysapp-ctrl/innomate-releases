import * as React from "react";
import Svg, { Path } from "react-native-svg";

function ELCBSensor_SVG(props) {
	return (
		<Svg
			width={18}
			height={18}
			viewBox="0 0 18 18"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M7.369 14.58L13.19 9h-4.5l.815-5.107L4.303 9.9h3.91l-.844 4.68zM4.5 18l1.125-6.3H0L10.125 0h2.25L11.25 7.2H18L6.75 18H4.5z"
				fill={props?.color || "#C9A35F"}
			/>
		</Svg>
	);
}

export default ELCBSensor_SVG;
