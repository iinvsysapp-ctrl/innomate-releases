import * as React from "react";
import Svg, { Path } from "react-native-svg";

function CalenderIcon_SVG(props) {
	return (
		<Svg
			width={19}
			height={20}
			viewBox="0 0 19 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M.75 7.25h17.5M4.861 2.75v-2m9.25 2v-2m.639 2H4.25a3.5 3.5 0 00-3.5 3.5v9.5a3.5 3.5 0 003.5 3.5h10.5a3.5 3.5 0 003.5-3.5v-9.5a3.5 3.5 0 00-3.5-3.5z"
				stroke={props.color || "#CBAF87"}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
}

export default CalenderIcon_SVG;
