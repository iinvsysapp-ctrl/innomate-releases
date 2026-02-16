import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";

function HierarchyIcon(props) {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	return (
		<Svg
			width={wpFromPx(24)}
			height={hpFromPx(24)}
			viewBox="0 0 18 18"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<G
				clipPath="url(#clip0_1603_6249)"
				stroke={app_theme.text}
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<Path d="M4.821 7.071V1.928c0-.71.576-1.285 1.286-1.285h5.786c.71 0 1.286.575 1.286 1.285v5.143c0 .71-.576 1.286-1.286 1.286H6.107c-.71 0-1.286-.576-1.286-1.286zM9 8.357V13.5M2.571 13.5v-1.287c0-.71.576-1.285 1.286-1.285h10.286c.71 0 1.286.575 1.286 1.285V13.5M.643 16.071v-1.285c0-.71.575-1.286 1.286-1.286h1.285c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.576 1.286-1.286 1.286H1.93c-.71 0-1.286-.575-1.286-1.286zM7.071 16.071v-1.285c0-.71.576-1.286 1.286-1.286h1.286c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.576 1.286-1.286 1.286H8.357c-.71 0-1.286-.575-1.286-1.286zM13.5 16.071v-1.285c0-.71.576-1.286 1.286-1.286h1.285c.71 0 1.286.576 1.286 1.286v1.285c0 .71-.575 1.286-1.286 1.286h-1.285c-.71 0-1.286-.575-1.286-1.286z" />
			</G>
			<Defs>
				<ClipPath id="clip0_1603_6249">
					<Path fill="#fff" d="M0 0H18V18H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default HierarchyIcon;
