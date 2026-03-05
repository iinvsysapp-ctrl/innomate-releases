import * as React from "react";
import Svg, { Path } from "react-native-svg";

function ActivePowerIcon(props) {
	return (
		<Svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="22"
			fill="none"
			viewBox="0 0 24 22"
			{...props}
		>
			<Path
				fill="#FFC107"
				d="m0 0 10.73 8.479H4.492l5.686 4.092H3.345l11.402 8.207-4.12-5.473 3.36.007 9.054 6.516-8.69-11.542h4.274L11.03 0z"
			></Path>
		</Svg>
	);
}

export default ActivePowerIcon;
