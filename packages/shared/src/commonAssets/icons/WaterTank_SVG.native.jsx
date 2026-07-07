import * as React from "react";
import Svg, { Ellipse, Path, Rect } from "react-native-svg";

function WaterTank_SVG(props) {
	const color = props.color || "#C5A77D";
	const size = props.size || 100;

	const TL = 25,
		TR = 175,
		CX = 100;

	const tankPath = `M ${CX},38 C 141,38 ${TR},55 ${TR},82 L ${TR},204 Q ${TR},215 ${CX},216 Q ${TL},215 ${TL},204 L ${TL},82 C ${TL},55 59,38 ${CX},38 Z`;
	const domePath = `M ${CX},38 C 141,38 ${TR},55 ${TR},82 L ${TL},82 C ${TL},55 59,38 ${CX},38 Z`;
	const domeArc = `M ${TL},82 C ${TL},55 59,38 ${CX},38 C 141,38 ${TR},55 ${TR},82`;
	const wavePath = `M ${TL},82 Q 37.5,87 50,82 Q 62.5,77 75,82 Q 87.5,87 100,82 Q 112.5,77 125,82 Q 137.5,87 150,82 Q 162.5,77 ${TR},82`;

	const ribYs = [95, 109, 123, 137, 151, 165, 179];

	return (
		<Svg
			width={props.width || size}
			height={props.height || size}
			viewBox="0 0 200 220"
			fill="none"
			{...props}
		>
			{/* Tank body — golden fill with outline */}
			<Path d={tankPath} fill={color} stroke={color} strokeWidth="2.5" strokeLinejoin="round" />

			{/* White dome overlay (air space above water) */}
			<Path d={domePath} fill="white" />

			{/* Dome arc outline */}
			<Path d={domeArc} stroke={color} strokeWidth="2.5" fill="none" />

			{/* Wavy water surface line */}
			<Path d={wavePath} stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round" />

			{/* Horizontal ribs */}
			{ribYs.map((y, i) => (
				<Path
					key={i}
					d={`M ${TL},${y} Q ${CX},${y - 2} ${TR},${y}`}
					stroke="white"
					strokeWidth="2.5"
					fill="none"
					strokeLinecap="round"
				/>
			))}

			{/* Lid ellipse */}
			<Ellipse cx={CX} cy={38} rx={22} ry={6} fill="white" stroke={color} strokeWidth="2.5" />

			{/* Cap handle */}
			<Rect
				x={CX - 12}
				y={22}
				width={24}
				height={10}
				rx={2}
				fill="white"
				stroke={color}
				strokeWidth="2"
			/>
		</Svg>
	);
}

export default WaterTank_SVG;
