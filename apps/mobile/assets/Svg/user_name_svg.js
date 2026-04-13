import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { elementProps } from "../../helper/elementid";
import { isTablet } from "react-native-device-info";

const UserName_SVG = (props) => (
	<Svg
		{...elementProps("UserName_Svg")}
		width={rfFromPx(isTablet ? 25 : 15)}
		height={rfFromPx(isTablet ? 25 : 15)}
		viewBox="0 0 28 21"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		{...props}
	>
		<Rect
			x={1.46438}
			y={1.37012}
			width={25.0714}
			height={18.2597}
			rx={2}
			stroke={props.color || "#797979"}
			strokeWidth={1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M7.11138 7.53452C7.11138 9.28217 8.52813 10.6989 10.2758 10.6989C10.7176 10.6989 11.1383 10.6084 11.5202 10.4448C12.6492 9.96143 13.4402 8.84035 13.4402 7.53452C13.4402 5.78687 12.0234 4.37012 10.2758 4.37012C8.52813 4.37012 7.11138 5.78687 7.11138 7.53452Z"
			stroke={props.color || "#797979"}
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M5.46438 14.8306C5.9672 13.8742 6.67389 13.0838 7.5165 12.5353C8.35911 11.9868 9.30932 11.6987 10.2758 11.6987C11.2422 11.6987 12.1924 11.9868 13.035 12.5353C13.8777 13.0838 14.5843 13.8742 15.0872 14.8306"
			stroke={props.color || "#797979"}
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M18.0872 7.60059H21.9189"
			stroke={props.color || "#797979"}
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M18.0872 11.6006H21.9189"
			stroke={props.color || "#797979"}
			strokeWidth={2}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default UserName_SVG;
