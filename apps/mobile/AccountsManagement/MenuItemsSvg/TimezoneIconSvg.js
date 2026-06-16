import * as React from "react";
import Svg, { Circle, Path } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

const TimezoneIconSvg = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<Svg
			width={wpFromPx(24)}
			height={hpFromPx(24)}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Circle
				cx="12"
				cy="12"
				r="9"
				stroke={app_theme.text}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
			<Path
				d="M12 7v5l3 3"
				stroke={app_theme.text}
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
};

export default TimezoneIconSvg;
