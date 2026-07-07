import * as React from "react";
import Svg, { Rect, Text } from "react-native-svg";

function HighlightedTextSVG({ text = "MOTOR RUNNING", color = "#FF4D4F", ...props }) {
	// Dynamically size the width based on text length
	// const width = Math.max(80, text.length * 10 + 20);
	const width = 118;

	return (
		<Svg
			width={width}
			height={25}
			viewBox={`0 0 ${width} 25`}
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Rect width={width} height={25} rx={12.5} fill={color} fillOpacity={0.1} />
			<Rect
				x={0.5}
				y={0.5}
				width={width - 1}
				height={24}
				rx={12}
				stroke={color}
				strokeOpacity={0.2}
			/>
			<Text
				x={width / 2}
				y={16}
				textAnchor="middle"
				fill={color}
				fontSize={10}
				fontWeight="500"
				letterSpacing={0.5}
			>
				{text}
			</Text>
		</Svg>
	);
}

export default HighlightedTextSVG;
