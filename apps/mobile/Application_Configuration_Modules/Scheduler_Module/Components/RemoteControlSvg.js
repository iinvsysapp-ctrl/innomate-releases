import * as React from "react";
import Svg, { Rect, Circle } from "react-native-svg";

function RemoteControlSvg(props) {
	const color = props.color || "#C9A35A"; // golden color
	const bg = props.bg || "#16161E"; // dark background
	const size = props.size || 30;

	return (
		<Svg
			width={props.width || size}
			height={props.height || size}
			viewBox="0 0 176 176"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			{/* Background */}

			{/* Remote outer body */}
			<Rect x="52" y="24" width="72" height="128" stroke={color} strokeWidth="8" fill="none" />

			{/* Top circular button */}
			<Circle cx="88" cy="58" r="18" stroke={color} strokeWidth="8" fill="none" />

			{/* Button grid */}
			{[
				[72, 96],
				[88, 96],
				[104, 96],

				[72, 112],
				[88, 112],
				[104, 112],

				[72, 128],
				[88, 128],
				[104, 128],
			].map(([x, y], i) => (
				<Rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill={color} />
			))}
		</Svg>
	);
}

export default RemoteControlSvg;
