import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function RightArrowSVG(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<Svg
			width={wpFromPx(12)}
			height={hpFromPx(12)}
			viewBox="0 0 9 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				fillRule="evenodd"
				clipRule="evenodd"
				d="M8.658 6.68a1.167 1.167 0 010 1.65l-5.833 5.834a1.167 1.167 0 01-1.65-1.65l5.008-5.008-5.008-5.009a1.167 1.167 0 111.65-1.65l5.833 5.834z"
				fill={app_theme.helpPageArrowIcon}
			/>
		</Svg>
	);
}

export default RightArrowSVG;
