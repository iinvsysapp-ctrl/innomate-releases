import * as React from "react";
import Svg, { Path } from "react-native-svg";
const TimerIcon = ({ width = 22, height = 22, color = "#4CAF50", strokeWidth = 1.8 }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 22 22"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M9.02539 1.80518H12.636"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M10.8307 12.6372L13.5386 9.9292"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M10.8307 19.8582C14.8189 19.8582 18.0519 16.6251 18.0519 12.637C18.0519 8.64882 14.8189 5.41577 10.8307 5.41577C6.84254 5.41577 3.6095 8.64882 3.6095 12.637C3.6095 16.6251 6.84254 19.8582 10.8307 19.8582Z"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default TimerIcon;
