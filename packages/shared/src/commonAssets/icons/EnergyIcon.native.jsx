import * as React from "react";
import Svg, { Path } from "react-native-svg";
const EnergyIcon = ({ width = 21, height = 30, color = "#C9A35F" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 21 30"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M1.78686 13.942L10.6743 1.96215C11.3708 1.02569 12.6717 1.60801 12.6717 2.85563V12.1284C12.6717 12.8766 13.1829 13.4812 13.8127 13.4812H18.1364C19.1188 13.4812 19.6418 14.8548 18.9928 15.7305L10.1053 27.7088C9.40893 28.6453 8.10796 28.063 8.10796 26.8154V17.5426C8.10796 16.7944 7.59676 16.1898 6.96702 16.1898H2.64183C1.65943 16.1898 1.13786 14.8162 1.78686 13.942Z"
			stroke={color}
			strokeWidth={3}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default EnergyIcon;
