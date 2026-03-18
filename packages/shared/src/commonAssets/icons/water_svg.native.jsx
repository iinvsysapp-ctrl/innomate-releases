import * as React from "react";
import Svg, { Path } from "react-native-svg";

function ThunderSVG(props) {
	return (
		<Svg
			width={11}
			height={15}
			viewBox="0 0 11 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M5.063 0S0 5.565 0 9.503c0 3.106 1.956 5.062 5.063 5.062 3.106 0 5.062-1.956 5.062-5.062C10.125 5.565 5.062 0 5.062 0zm.562 12.737v-.844a2.112 2.112 0 002.11-2.109h.843a2.956 2.956 0 01-2.953 2.953z"
				fill="#CBAF87"
			/>
		</Svg>
	);
}

export default ThunderSVG;
