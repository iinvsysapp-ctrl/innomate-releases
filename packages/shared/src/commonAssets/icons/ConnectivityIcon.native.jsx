import * as React from "react";
import Svg, { Path } from "react-native-svg";
const ConnectivityIcon = ({ width = 33, height = 33, color = "#4CAF50" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 33 33"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M2.71014 27.0967H2.7234"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M9.4845 27.0966V21.6772"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M16.2548 27.0965V16.2578"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M23.0292 27.0963V10.8383"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M29.8035 5.4198V27.0971"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default ConnectivityIcon;
