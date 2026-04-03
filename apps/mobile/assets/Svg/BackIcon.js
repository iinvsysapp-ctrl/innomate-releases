import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import { useTheme } from "@packages/shared";

function BackIcon(props) {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	return (
		<Svg
			width={wpFromPx(isTablet ? 9 : 8)}
			height={hpFromPx(isTablet ? 20 : 14)}
			viewBox="0 0 8 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M7 1L1.707 6.293a1 1 0 000 1.414L7 13"
				stroke={theme.colors.textPrimary}
				strokeWidth={2}
				strokeLinecap="round"
			/>
		</Svg>
	);
}

export default BackIcon;
