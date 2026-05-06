import * as React from "react";
import Svg, { Path, Circle } from "react-native-svg";
import { useResponsive } from "../../config/responsiveConvert";

function SceneSVG(props) {
	const { wpFromPx, hpFromPx } = useResponsive();

	return (
		<Svg width={wpFromPx(28)} height={hpFromPx(28)} viewBox="0 0 24 24" fill="none" {...props}>
			{/* Center circle */}
			<Circle cx="12" cy="12" r="4" stroke={props.Colorvalue} strokeWidth="2" />

			{/* Rays */}
			<Path
				d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
				stroke={props.Colorvalue}
				strokeWidth="2"
				strokeLinecap="round"
			/>
		</Svg>
	);
}

export default SceneSVG;
