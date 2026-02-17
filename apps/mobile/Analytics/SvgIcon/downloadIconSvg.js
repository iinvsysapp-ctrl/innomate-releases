import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function DownloadIcon_SVG(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { wpFromPx, hpFromPx } = useResponsive();

	return (
		<Svg
			width={wpFromPx(20)}
			height={hpFromPx(20)}
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M14.167 7.502c1.812.01 2.794.09 3.434.73.732.733.732 1.911.732 4.268v.833c0 2.358 0 3.536-.732 4.269-.732.731-1.91.731-4.268.731H6.667c-2.357 0-3.536 0-4.268-.731-.732-.734-.732-1.911-.732-4.269V12.5c0-2.357 0-3.535.732-4.267.64-.64 1.622-.721 3.434-.731"
				stroke={app_theme.text}
				strokeWidth={1.5}
				strokeLinecap="round"
			/>
			<Path
				d="M10 1.667V12.5m0 0L7.5 9.583M10 12.5l2.5-2.917"
				stroke={app_theme.text}
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
}

export default DownloadIcon_SVG;
