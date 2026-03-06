import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";

function User_SVG(props) {
	return (
		<Svg
			{...elementProps("User_Svg")}
			width={wpFromPx(18)}
			height={hpFromPx(22)}
			viewBox="0 0 18 23"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M6 13.5a5 5 0 00-5 5 3 3 0 003 3h10a3 3 0 003-3 5 5 0 00-5-5H6z"
				stroke={props.color || "#797979"}
				strokeWidth={2}
				strokeLinecap="round"
			/>
			<Path
				d="M9 1.5a5 5 0 100 10 5 5 0 000-10z"
				stroke={props.color || "#797979"}
				strokeWidth={2}
			/>
		</Svg>
	);
}

export default User_SVG;
