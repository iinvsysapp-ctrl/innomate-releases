// assets/Svg/PowerIconSVG.js
import React from "react";
import Svg, { Path } from "react-native-svg";

const PowerIconSVG = ({ width = 12, height = 12, color = "#CBAF87" }) => (
	<Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
		<Path d="M12 2V12" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
		<Path
			d="M18.36 6.64C19.6182 7.89762 20.4747 9.50007 20.8207 11.2436C21.1667 12.9871 20.9865 14.7939 20.3033 16.4348C19.6202 18.0757 18.4647 19.4779 16.9855 20.4622C15.5062 21.4464 13.7691 21.9683 12 21.9683C10.2309 21.9683 8.49375 21.4464 7.01451 20.4622C5.53527 19.4779 4.37980 18.0757 3.69664 16.4348C3.01348 14.7939 2.83332 12.9871 3.17930 11.2436C3.52529 9.50007 4.38181 7.89762 5.64 6.64"
			stroke={color}
			strokeWidth={2.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

export default PowerIconSVG;
