import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";

function ThunderSVG(props) {
	return (
		<Svg
			width={14}
			height={18}
			viewBox="0 0 14 18"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<G clipPath="url(#clip0_10756_6868)">
				<Path
					d="M1.06 8.436L6.68.86c.44-.593 1.263-.224 1.263.564V7.29c0 .473.324.855.722.855h2.734c.62 0 .952.869.541 1.423L6.32 17.14c-.44.592-1.262.224-1.262-.565v-5.864c0-.473-.324-.855-.722-.855H1.601c-.621 0-.95-.869-.54-1.421z"
					fill={props.color}
					stroke={props.color}
					strokeWidth={1.13536}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</G>
			<Defs>
				<ClipPath id="clip0_10756_6868">
					<Path fill="#fff" d="M0 0H14V18H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default ThunderSVG;
