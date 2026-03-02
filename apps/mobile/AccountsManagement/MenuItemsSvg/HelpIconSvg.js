import * as React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
const HelpIconSvg = (props) => {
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
			<G clipPath="url(#clip0_754_14096)">
				<Path
					d="M9.00249 0.708986C10.5021 0.709453 11.9735 1.11667 13.26 1.88726C14.5465 2.65786 15.5999 3.76297 16.308 5.08489C17.016 6.40681 17.3523 7.89604 17.2809 9.39396C17.2096 10.8919 16.7332 12.3424 15.9027 13.591L17.2929 17.2898L12.6375 16.448C11.5165 16.9958 10.2863 17.2835 9.03866 17.2897C7.79099 17.2959 6.55802 17.0204 5.43164 16.4837C4.30533 15.947 3.31456 15.163 2.53336 14.1902C1.75216 13.2173 1.20059 12.0807 0.919789 10.865C0.639118 9.64932 0.636289 8.38594 0.911818 7.16903C1.18722 5.95214 1.73377 4.8131 2.51073 3.83685C3.28769 2.86059 4.27499 2.07229 5.39902 1.53072C6.52305 0.989139 7.75481 0.708249 9.00249 0.708986Z"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M7.08445 7.087C7.08445 6.70862 7.19666 6.33872 7.40689 6.0241C7.6171 5.70948 7.9159 5.46426 8.26549 5.31947C8.61507 5.17466 8.99974 5.13677 9.37087 5.21059C9.74199 5.28441 10.0829 5.46662 10.3505 5.73419C10.618 6.00174 10.8002 6.34264 10.874 6.71376C10.9479 7.08488 10.91 7.46955 10.7652 7.81914C10.6204 8.16873 10.3752 8.46753 10.0605 8.67774C9.74591 8.88797 9.37602 9.00017 8.99762 9.00017V10.2756"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M9.00011 13.4639C8.824 13.4639 8.68125 13.3211 8.68125 13.1451C8.68125 12.9689 8.824 12.8262 9.00011 12.8262"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M8.9999 13.4639C9.176 13.4639 9.31875 13.3212 9.31875 13.145C9.31875 12.9689 9.176 12.8262 8.9999 12.8262"
					stroke={app_theme.text}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</G>
			<Defs>
				<ClipPath id="clip0_754_14096">
					<Rect width={18} height={18} fill="white" />
				</ClipPath>
			</Defs>
		</Svg>
	);
};
export default HelpIconSvg;
