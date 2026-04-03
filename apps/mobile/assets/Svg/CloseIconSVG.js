import { useTheme } from "@packages/shared";
import * as React from "react";
import Svg, { Path } from "react-native-svg";

function CloseIconSVG(props) {
	const { theme } = useTheme();
	return (
		<Svg
			width={18}
			height={18}
			viewBox="0 0 14 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M13.999 1.41L12.589 0l-5.59 5.59L1.41 0 0 1.41 5.59 7 0 12.588l1.41 1.41L7 8.409 12.588 14l1.41-1.41-5.59-5.59L14 1.41z"
				fill={theme.colors.textPrimary}
			/>
		</Svg>
	);
}

export default CloseIconSVG;
