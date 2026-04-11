import * as React from "react";
import Svg, { Path } from "react-native-svg";
import { elementProps } from "../../helper/elementid";
import { rfFromPx } from "../../config/responsiveConvert";
import { isTablet } from "react-native-device-info";

function Lock_SVG(props) {
	return (
		<Svg
			{...elementProps("Lock_Svg")}
			width={rfFromPx(isTablet ? 25 : 15)}
			height={rfFromPx(isTablet ? 25 : 15)}
			viewBox="0 0 18 22"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				clipRule="evenodd"
				d="M5.161 7.5h7.678c.527 0 .981 0 1.356.03.395.033.789.104 1.167.297a3 3 0 011.311 1.311c.193.378.264.772.296 1.167.031.375.031.83.031 1.357v4.677c0 .527 0 .982-.03 1.356-.033.395-.104.789-.297 1.167a3 3 0 01-1.311 1.311c-.378.193-.772.264-1.167.296-.375.031-.83.031-1.357.031H5.162c-.527 0-.981 0-1.356-.03-.395-.033-.789-.104-1.167-.297a3 3 0 01-1.311-1.311c-.193-.378-.264-.772-.296-1.167C1 17.32 1 16.865 1 16.339V11.66c0-.527 0-.981.03-1.356.033-.395.104-.789.297-1.167a3 3 0 011.311-1.311c.378-.193.772-.264 1.167-.296.375-.031.83-.031 1.356-.031zM9 13.5a1 1 0 00-1 1v1a1 1 0 102 0v-1a1 1 0 00-1-1z"
				stroke={props.color || "#797979"}
				strokeWidth={2}
			/>
			<Path
				d="M9 1a3.5 3.5 0 013.5 3.5V7h-1V4.5a2.5 2.5 0 00-5 0V7h-1V4.5A3.5 3.5 0 019 1z"
				stroke={props.color || "#797979"}
			/>
		</Svg>
	);
}

export default Lock_SVG;
