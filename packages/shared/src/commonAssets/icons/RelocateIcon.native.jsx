import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const RelocateIcon = ({ color = "#C9A35F", width = 16, height = 16 }) => {
	return (
		<Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
			<Defs>
				<ClipPath id="clip0">
					<Rect width="15.9864" height="15.9864" />
				</ClipPath>
			</Defs>

			<G clipPath="url(#clip0)">
				<Path
					d="M11.9922 9.3252L14.6566 11.9896L11.9922 14.654"
					stroke={color}
					strokeWidth={1.3322}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M11.9922 1.33203L14.6566 3.99643L11.9922 6.66082"
					stroke={color}
					strokeWidth={1.3322}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M1.33203 11.9893H2.64624C3.07687 11.9923 3.5018 11.8908 3.88462 11.6936C4.26745 11.4964 4.59677 11.2093 4.84437 10.857L8.47728 5.12852C8.72488 4.77619 9.0542 4.48912 9.43703 4.29191C9.81985 4.0947 10.2448 3.99321 10.6754 3.99616H14.654"
					stroke={color}
					strokeWidth={1.3322}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M1.33203 3.99616H2.64558C3.14213 3.9927 3.62976 4.12808 4.05347 4.38701C4.47718 4.64594 4.8201 5.01813 5.04354 5.46158"
					stroke={color}
					strokeWidth={1.3322}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
				<Path
					d="M14.6565 11.9899H10.6326C10.196 11.9855 9.76719 11.8738 9.38389 11.6647C9.0006 11.4557 8.67455 11.1556 8.43444 10.791L8.19531 10.4912"
					stroke={color}
					strokeWidth={1.3322}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</G>
		</Svg>
	);
};

export default RelocateIcon;
