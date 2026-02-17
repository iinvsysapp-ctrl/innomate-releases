import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { useSelector } from "react-redux";

function NewFilterIcon_SVG(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	return (
		<Svg
			width={19}
			height={17}
			viewBox="0 0 19 17"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M17.558 8.289H6.233m-3.998 0H.6m1.635 0c0-.506.211-.991.586-1.35a2.048 2.048 0 011.413-.558c.53 0 1.038.201 1.413.559.375.358.585.843.585 1.349s-.21.99-.585 1.349a2.048 2.048 0 01-1.413.558c-.53 0-1.039-.2-1.413-.558a1.865 1.865 0 01-.586-1.35zm15.323 5.78H12.29m0 0c0 .507-.21.993-.585 1.35a2.048 2.048 0 01-1.414.56c-.53 0-1.038-.203-1.413-.56a1.865 1.865 0 01-.585-1.35m3.997 0c0-.505-.21-.99-.585-1.348a2.048 2.048 0 00-1.414-.559c-.53 0-1.038.201-1.413.559a1.865 1.865 0 00-.585 1.349m0 0H.6M17.558 2.508h-2.846m-3.997 0H.6m10.115 0c0-.506.21-.991.585-1.35A2.048 2.048 0 0112.713.6c.262 0 .522.05.765.145.242.096.462.237.648.414s.333.387.433.619a1.833 1.833 0 010 1.46c-.1.231-.247.441-.433.618a2.008 2.008 0 01-.648.414 2.082 2.082 0 01-.765.145c-.53 0-1.038-.2-1.413-.559a1.864 1.864 0 01-.585-1.348z"
				stroke={app_theme.text}
				strokeWidth={1.2}
				strokeMiterlimit={10}
				strokeLinecap="round"
			/>
		</Svg>
	);
}

export default NewFilterIcon_SVG;
