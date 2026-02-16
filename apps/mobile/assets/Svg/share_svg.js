import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function ShareIconSVG(props) {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	return (
		<Svg
			width={wpFromPx(isTablet ? 24 : 20)}
			height={hpFromPx(isTablet ? 24 : 20)}
			viewBox="0 0 14 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<G
				clipPath="url(#clip0_1003_11358)"
				stroke={props?.color || "#FFFFFF"}
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<Path d="M2.75 9.75a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM11.25 14a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM11.25 5.5a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM4.76 6.5l4.48-2.25M4.76 8.5l4.48 2.25" />
			</G>
			<Defs>
				<ClipPath id="clip0_1003_11358">
					<Path fill="#fff" transform="translate(0 .5)" d="M0 0H14V14H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default ShareIconSVG;
