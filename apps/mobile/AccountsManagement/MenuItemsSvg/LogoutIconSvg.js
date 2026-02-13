import * as React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
const LogoutIconSvg = (props) => {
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
			<G clipPath="url(#clip0_754_14109)">
				<Path
					d="M12.2143 13.4997V16.0711C12.2143 16.4121 12.0788 16.7392 11.8377 16.9803C11.5966 17.2213 11.2696 17.3569 10.9286 17.3569H1.92857C1.58757 17.3569 1.26055 17.2213 1.01943 16.9803C0.778316 16.7392 0.642857 16.4121 0.642857 16.0711V1.92829C0.642857 1.5873 0.778316 1.26027 1.01943 1.01915C1.26055 0.778037 1.58757 0.642578 1.92857 0.642578H10.9286C11.2696 0.642578 11.5966 0.778037 11.8377 1.01915C12.0788 1.26027 12.2143 1.5873 12.2143 1.92829V4.49972"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M8.35714 9H17.3571"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M14.7857 6.42773L17.3571 8.99916L14.7857 11.5706"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</G>
			<Defs>
				<ClipPath id="clip0_754_14109">
					<Rect width={18} height={18} fill="white" />
				</ClipPath>
			</Defs>
		</Svg>
	);
};
export default LogoutIconSvg;
