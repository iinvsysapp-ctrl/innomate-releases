import * as React from "react";
import Svg, { Path, G, Defs, ClipPath } from "react-native-svg";

function MotionSensor_SVG(props) {
	return (
		<Svg
			width={31}
			height={31}
			viewBox="0 0 31 31"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M0 15.5C0 6.94 6.94 0 15.5 0 24.06 0 31 6.94 31 15.5 31 24.06 24.06 31 15.5 31 6.94 31 0 24.06 0 15.5z"
				fill="#C9A35F"
				fillOpacity={0.2}
			/>
			<G clipPath="url(#clip0_7228_138364)">
				<Path
					d="M13.5 3.7c-1 0-1.8.8-1.8 1.8s.8 1.8 1.8 1.8 1.8-.8 1.8-1.8-.8-1.8-1.8-1.8zm5.67.8a7.33 7.33 0 007.33 7.33V10.5a6 6 0 01-6-6h-1.33zm2.66 0c0 2.58 2.09 4.67 4.67 4.67V7.83c-1.84 0-3.33-1.49-3.33-3.33h-1.34zm2.67 0a2 2 0 002 2v-2h-2zM11.42 7.53c-.17 0-.34.03-.5.08L5.5 9.3v5.2h1.8v-3.67l2.11-.66L5.5 25.5h1.8l2.87-8.11 2.33 3.11v5h1.8v-6.41l-2.49-4.54.73-2.87 1.08 1.82h4.88v-1.8h-3.62l-2-3.33c-.3-.5-.84-.84-1.46-.84z"
					fill="#C9A35F"
				/>
			</G>
			<Defs>
				<ClipPath id="clip0_7228_138364">
					<Path fill="#fff" transform="translate(3.5 3.5)" d="M0 0H24V24H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default MotionSensor_SVG;
