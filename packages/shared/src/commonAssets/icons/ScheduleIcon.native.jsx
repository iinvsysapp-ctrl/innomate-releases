import * as React from "react";
import Svg, { Path } from "react-native-svg";
const ScheduleIcon = ({ width = 20, height = 20, color = "#C9A35F" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 20 20"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M6.6665 1.6665V5.0007"
			stroke={color}
			strokeWidth={1.6671}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M13.3374 1.6665V5.0007"
			stroke={color}
			strokeWidth={1.6671}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M15.8392 3.33447H4.16954C3.24883 3.33447 2.50244 4.08086 2.50244 5.00157V16.6713C2.50244 17.592 3.24883 18.3384 4.16954 18.3384H15.8392C16.7599 18.3384 17.5063 17.592 17.5063 16.6713V5.00157C17.5063 4.08086 16.7599 3.33447 15.8392 3.33447Z"
			stroke={color}
			strokeWidth={1.6671}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M2.50244 8.33545H17.5063"
			stroke={color}
			strokeWidth={1.6671}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default ScheduleIcon;
