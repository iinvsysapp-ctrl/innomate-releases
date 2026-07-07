import * as React from "react";
import Svg, { Path } from "react-native-svg";

function HumiditySensor_SVG(props) {
	return (
		<Svg
			width={15}
			height={16}
			viewBox="0 0 15 16"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M7.5 16c-2.078 0-3.848-.646-5.309-1.937C.731 12.772 0 11.2 0 9.347c0-.884.191-1.73.574-2.536a6.58 6.58 0 011.63-2.137L7.5 0l5.297 4.674a6.58 6.58 0 011.629 2.137A5.85 5.85 0 0115 9.347c0 1.853-.73 3.425-2.191 4.716C11.348 15.354 9.579 16 7.5 16zM1.875 9.347h11.25c0-.66-.14-1.287-.422-1.884a4.622 4.622 0 00-1.219-1.568L7.5 2.358 3.516 5.895c-.532.449-.938.972-1.22 1.568a4.365 4.365 0 00-.421 1.884z"
				fill={props?.color || "#C9A35F"}
			/>
		</Svg>
	);
}

export default HumiditySensor_SVG;
