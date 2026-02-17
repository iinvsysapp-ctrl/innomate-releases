import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";
import { useSelector } from "react-redux";

function Failure_SVG(props) {
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	return (
		<Svg
			width={isTablet ? 25 : 15}
			height={isTablet ? 25 : 15}
			viewBox="0 0 15 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Rect width={15} height={15} rx={7.5} fill="red" />
			<Path
				d="M3.9 12l-.9-.9 3.6-3.6L3 3.9l.9-.9 3.6 3.6L11.1 3l.9.9-3.6 3.6 3.6 3.6-.9.9-3.6-3.6L3.9 12z"
				fill="#fff"
			/>
		</Svg>
	);
}

export default Failure_SVG;
