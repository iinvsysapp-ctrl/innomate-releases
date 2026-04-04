import * as React from "react";
import Svg, { Circle, Path } from "react-native-svg";

function AddIconRoundSVG(props) {
	return (
		<Svg
			width={45}
			height={45}
			viewBox="0 0 55 55"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Circle cx={27.5} cy={27.5} r={27.5} fill="rgba(201, 163, 95, 1)" />
			<Path
				d="M20.75 27.5h13.5m-6.75 6.75v-13.5"
				stroke="#fff"
				strokeWidth={1.6875}
				strokeMiterlimit={10}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</Svg>
	);
}

export default AddIconRoundSVG;
