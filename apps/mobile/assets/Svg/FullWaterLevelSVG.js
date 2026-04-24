import * as React from "react";
import Svg, { Circle, Path } from "react-native-svg";

function FullWaterLevelSVG(props) {
	return (
		<Svg
			width={47}
			height={47}
			viewBox="0 0 47 47"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Circle cx={23.5} cy={23.5} r={23.5} fill="#6B6B6B" fillOpacity={0.2} />
			<Path
				d="M28.111 17.593a22.97 22.97 0 00-3.746-3.462.723.723 0 00-.83 0 22.971 22.971 0 00-3.739 3.462C17.311 20.446 16 23.454 16 26.293a7.954 7.954 0 1015.908 0c0-2.839-1.312-5.847-3.797-8.7z"
				fill="#66BB6A"
			/>
		</Svg>
	);
}

export default FullWaterLevelSVG;
