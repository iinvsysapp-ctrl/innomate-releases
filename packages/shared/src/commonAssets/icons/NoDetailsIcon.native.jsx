import * as React from "react";
import Svg, { Path } from "react-native-svg";
const DeviceIcon = ({ color = "#B3B3B3", width = 36, height = 35 }) => (
	<Svg
		width={width}
		height={height}
		viewBox={"0 0 35 36"}
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M1.5 27.7083H19M19 23.3333H5.875C5.10145 23.3333 4.35959 23.026 3.81261 22.4791C3.26562 21.9321 2.95833 21.1902 2.95833 20.4167V7.29167C2.95833 6.51812 3.26562 5.77625 3.81261 5.22927C4.35959 4.68229 5.10145 4.375 5.875 4.375H26.2917C27.0652 4.375 27.8071 4.68229 28.3541 5.22927C28.901 5.77625 29.2083 6.51812 29.2083 7.29167V11.6667"
			stroke={color}
			strokeWidth={3}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M30.6673 17.5H27.7507C26.1398 17.5 24.834 18.8058 24.834 20.4167V29.1667C24.834 30.7775 26.1398 32.0833 27.7507 32.0833H30.6673C32.2781 32.0833 33.584 30.7775 33.584 29.1667V20.4167C33.584 18.8058 32.2781 17.5 30.6673 17.5Z"
			stroke="#B3B3B3"
			strokeWidth={3}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default DeviceIcon;
