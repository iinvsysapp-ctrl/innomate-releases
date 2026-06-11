import * as React from "react";
import Svg, { Circle, Path } from "react-native-svg";

function ArrowCircleSVG(props) {
	return (
		<Svg
			width={props?.width || 30}
			height={props?.height || 30}
			viewBox="0 0 30 30"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			{props.Circle && <Circle cx={15} cy={15} r={15} fill={props.color} />}
			<Path
				d="M12.69 19.506a.626.626 0 00.886 0l4.155-4.155a.495.495 0 000-.705l-4.155-4.155a.625.625 0 10-.885.885L16.31 15l-3.625 3.625c-.24.24-.24.64.005.88z"
				fill="#D92D20"
			/>
		</Svg>
	);
}

export default ArrowCircleSVG;
