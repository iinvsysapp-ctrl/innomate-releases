import * as React from "react";
import Svg, { Path } from "react-native-svg";

import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";

const SceneSVGNO = (props) => {
	return (
		<Svg width={wpFromPx(40)} height={hpFromPx(80)} viewBox="0 0 24 24" fill="none" {...props}>
			{/* Spark main shape */}
			<Path
				d="M12 4L13.5 9.5L19 11L13.5 12.5L12 18L10.5 12.5L5 11L10.5 9.5L12 4Z"
				stroke={props.color}
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			{/* Small dot */}
			<Path d="M5 18a1 1 0 100 2 1 1 0 000-2z" fill={props.color} />

			{/* Small plus */}
			<Path d="M17 4v2M16 5h2" stroke={props.color} strokeWidth={2} strokeLinecap="round" />
		</Svg>
	);
};

export default SceneSVGNO;
