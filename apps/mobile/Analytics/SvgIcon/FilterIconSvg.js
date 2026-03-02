import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function FliterIcon(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	return (
		<Svg
			width={wpFromPx(20)}
			height={hpFromPx(20)}
			viewBox="0 0 14 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M13.5.5H.5l5 7v6l3-2v-4l5-7z"
				stroke={app_theme.text}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
}

export default FliterIcon;
