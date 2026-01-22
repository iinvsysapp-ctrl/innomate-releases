import * as React from "react";
import Svg, { Rect, Path } from "react-native-svg";

function UpdateSuccess_SVG(props) {
	return (
		<Svg
			width={66}
			height={66}
			viewBox="0 0 66 66"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Rect width={66} height={66} rx={33} fill="#49C240" />
			<Path
				d="M14.119 29.169a3.2 3.2 0 012.219-.885 3.2 3.2 0 012.218.885l11.097 10.685 22.188-21.368c.291-.28.637-.503 1.018-.655a3.243 3.243 0 012.402-.001c.381.152.727.374 1.019.655.292.28.523.613.68.98a2.924 2.924 0 01.002 2.313c-.158.367-.389.7-.68.981L29.653 48.4 14.12 33.442a2.966 2.966 0 01-.919-2.137c0-.801.33-1.57.919-2.136z"
				fill="#fff"
			/>
		</Svg>
	);
}

export default UpdateSuccess_SVG;
