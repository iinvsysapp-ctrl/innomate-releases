import React from "react";
import Svg, { Path, Polyline } from "react-native-svg";

const RefreshIcon = ({ size = 13, color = "#000" }) => {
	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
			<Polyline
				points="23 4 23 10 17 10"
				stroke={color}
				strokeWidth={2.2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Polyline
				points="1 20 1 14 7 14"
				stroke={color}
				strokeWidth={2.2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Path
				d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"
				stroke={color}
				strokeWidth={2.2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
};

export default RefreshIcon;
