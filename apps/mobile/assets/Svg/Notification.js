import * as React from "react";
import Svg, { Path, Circle, Text, TSpan } from "react-native-svg";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";

function Notification_with_badge({ number, color }) {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	return (
		<Svg
			width={wpFromPx(isTablet ? 40 : 29)}
			height={hpFromPx(isTablet ? 40 : 31)}
			viewBox="0 0 29 31"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
		>
			<Path
				d="M10.036 30.071h4.048M10.218 7a8.095 8.095 0 00-6.254 7.893v7.083A3.036 3.036 0 01.93 25.012H23.19a3.036 3.036 0 01-3.036-3.036v-1.012"
				stroke={color}
				strokeWidth={1.74361}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<Circle cx={19} cy={10} r={10} fill="#CBAF87" />
			<Text x={20} y={13} fontSize={10} fontWeight="bold" textAnchor="middle" fill={"#FFFFFF"}>
				<TSpan>{number > 99 ? "99+" : number}</TSpan>
			</Text>
		</Svg>
	);
}

export default Notification_with_badge;
