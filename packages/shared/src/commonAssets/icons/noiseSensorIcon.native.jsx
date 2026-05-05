import * as React from "react";
import Svg, { Path } from "react-native-svg";

function NoiseSensor_SVG(props) {
	return (
		<Svg
			width={18}
			height={18}
			viewBox="0 0 18 18"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M11 18v-2.109a6.717 6.717 0 003.625-2.571C15.542 12.051 16 10.611 16 9c0-1.611-.458-3.051-1.375-4.32A6.717 6.717 0 0011 2.109V0c2.067.48 3.75 1.556 5.05 3.227C17.35 4.9 18 6.823 18 9c0 2.177-.65 4.101-1.95 5.773C14.75 16.444 13.067 17.52 11 18zM0 12.111V5.94h4L9 .797v16.457l-5-5.143H0zm11 1.029V4.86a4.194 4.194 0 011.838 1.697c.441.754.662 1.577.662 2.469 0 .874-.22 1.684-.662 2.43A4.215 4.215 0 0111 13.14zM7 5.786L4.85 7.997H2v2.057h2.85L7 12.266v-6.48z"
				fill={props?.color || "#C9A35F"}
			/>
		</Svg>
	);
}

export default NoiseSensor_SVG;
