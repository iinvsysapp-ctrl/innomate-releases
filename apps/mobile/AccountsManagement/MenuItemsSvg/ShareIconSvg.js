import * as React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
const ShareIconSvg = (props) => {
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
			<G clipPath="url(#clip0_754_14060)">
				<Path
					d="M0.642857 1.92829V16.0711C0.642857 16.7812 1.21849 17.3569 1.92857 17.3569H16.0714C16.7815 17.3569 17.3571 16.7812 17.3571 16.0711V1.92829C17.3571 1.21821 16.7815 0.642578 16.0714 0.642578H1.92857C1.21849 0.642578 0.642857 1.21821 0.642857 1.92829Z"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M5.78571 14.1424V7.71387"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M5.78571 7.71359C6.85084 7.71359 7.71429 6.85014 7.71429 5.78502C7.71429 4.71989 6.85084 3.85645 5.78571 3.85645C4.72059 3.85645 3.85714 4.71989 3.85714 5.78502C3.85714 6.85014 4.72059 7.71359 5.78571 7.71359Z"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M12.2143 3.85645V7.71359"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M12.2143 11.5713V14.1427"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M12.2143 11.571C13.2794 11.571 14.1429 10.7076 14.1429 9.64244C14.1429 8.57731 13.2794 7.71387 12.2143 7.71387C11.1492 7.71387 10.2857 8.57731 10.2857 9.64244C10.2857 10.7076 11.1492 11.571 12.2143 11.571Z"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</G>
			<Defs>
				<ClipPath id="clip0_754_14060">
					<Rect width={18} height={18} fill="white" />
				</ClipPath>
			</Defs>
		</Svg>
	);
};
export default ShareIconSvg;
