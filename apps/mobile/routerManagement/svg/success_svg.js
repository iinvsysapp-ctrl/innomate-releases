import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";
import { useSelector } from "react-redux";

function Success_SVG(props) {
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
			<Rect width={15} height={15} rx={7.5} fill="#49C240" />
			<Path
				d="M3.209 6.63a.727.727 0 01.504-.202c.19 0 .37.072.504.201L6.74 9.058 11.782 4.2A.715.715 0 0112.286 4a.738.738 0 01.505.201.687.687 0 01.209.486.666.666 0 01-.209.486L6.74 11 3.21 7.6A.674.674 0 013 7.115c0-.182.075-.357.209-.486z"
				fill="#fff"
			/>
		</Svg>
	);
}

export default Success_SVG;
