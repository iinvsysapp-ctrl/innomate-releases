import { useTheme } from "@packages/shared";
import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function CautionSVG(props) {
	const { theme } = useTheme();
	return (
		<Svg
			width={64}
			height={64}
			viewBox="0 0 64 64"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Rect width={64} height={64} rx={32} fill={theme.colors.card2} />
			<Path
				d="M33.23 35.135v-5.04h-2.46v5.04h2.46zm0 4.98v-2.52h-2.46v2.52h2.46zm-15 3.75L32 20.135l13.77 23.73H18.23z"
				fill="#DC2626"
			/>
		</Svg>
	);
}

export default CautionSVG;
