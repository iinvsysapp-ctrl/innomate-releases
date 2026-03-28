import * as React from "react";
import Svg, { Path } from "react-native-svg";
const CircleEnergyIcon = ({ width = 19, height = 19, color = "#66BB6A" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 19 19"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M9.08333 17.4167C13.6857 17.4167 17.4167 13.6857 17.4167 9.08333C17.4167 4.48096 13.6857 0.75 9.08333 0.75C4.48096 0.75 0.75 4.48096 0.75 9.08333C0.75 13.6857 4.48096 17.4167 9.08333 17.4167Z"
			stroke={color}
			strokeWidth={1.5}
		/>
		<Path
			d="M5.85751 8.74828L9.19002 4.25661C9.45085 3.90494 9.93918 4.12328 9.93918 4.59161V8.06828C9.93918 8.34828 10.1308 8.57578 10.3675 8.57578H11.9875C12.3558 8.57578 12.5525 9.09078 12.3092 9.41828L8.97668 13.9099C8.71585 14.2616 8.22751 14.0433 8.22751 13.5749V10.0983C8.22751 9.81828 8.03585 9.59078 7.79918 9.59078H6.17918C5.81168 9.59078 5.61502 9.07578 5.85835 8.74828"
			stroke={color}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default CircleEnergyIcon;
