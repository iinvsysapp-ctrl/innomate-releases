import { useTheme } from "@packages/shared";
import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function DeviceSVG(props) {
	const { theme } = useTheme();
	return (
		<Svg
			width={48}
			height={48}
			viewBox="0 0 48 48"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Rect width={48} height={48} rx={24} fill={theme.colors.avatarInactive} />
			<Path
				d="M28.166 17.333a1.667 1.667 0 011.663 1.542l.004.125v1.666h.834a1.667 1.667 0 011.662 1.542l.004.125v7.5a1.667 1.667 0 01-1.541 1.663l-.126.004h-3.333a1.667 1.667 0 01-1.372-.722l-.071-.112h-8.557a1.666 1.666 0 01-1.662-1.541L15.666 29V19a1.667 1.667 0 011.542-1.663l.125-.004h10.834zm2.5 5h-3.333v7.5h3.334v-7.5zM28.166 19H17.334v10h8.334v-6.667a1.667 1.667 0 011.666-1.667h.834V19z"
				fill="#C9A35F"
			/>
		</Svg>
	);
}

export default DeviceSVG;
