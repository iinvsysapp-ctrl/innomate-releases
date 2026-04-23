import * as React from "react";
import Svg, { Circle, Rect, Path } from "react-native-svg";

function IR_ControlSvg(props) {
	const color = props.color || "#4CCB5A";
	const bg = props.bg || "#0B2A17";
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
			{/* Dark background */}

			{/* Green circular background */}
			<Circle cx="88" cy="88" r="74" fill={bg} />

			{/* TV / Device outline */}
			<Path
				d="M52 42
				   H124
				   Q132 42 132 50
				   V102
				   Q132 110 124 110
				   H118"
				stroke={color}
				strokeWidth="6"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>

			<Path
				d="M58 110
				   H52
				   Q44 110 44 102
				   V50
				   Q44 42 52 42"
				stroke={color}
				strokeWidth="6"
				strokeLinecap="round"
				strokeLinejoin="round"
				fill="none"
			/>

			{/* Signal waves */}
			<Path
				d="M68 66
				   Q88 48 108 66"
				stroke={color}
				strokeWidth="5"
				strokeLinecap="round"
				fill="none"
			/>

			<Path
				d="M75 74
				   Q88 62 101 74"
				stroke={color}
				strokeWidth="5"
				strokeLinecap="round"
				fill="none"
			/>

			{/* Remote body */}
			<Rect
				x="68"
				y="78"
				width="40"
				height="62"
				rx="4"
				stroke={color}
				strokeWidth="5"
				fill="none"
			/>

			{/* Button grid */}
			{[
				[78, 90],
				[88, 90],
				[98, 90],
				[78, 100],
				[88, 100],
				[98, 100],
				[78, 110],
				[88, 110],
				[98, 110],
			].map(([cx, cy], i) => (
				<Circle key={i} cx={cx} cy={cy} r="2.6" fill={color} />
			))}

			{/* Bottom power button */}
			<Circle cx="88" cy="126" r="9" stroke={color} strokeWidth="4" fill="none" />
		</Svg>
	);
}

export default IR_ControlSvg;
