import * as React from "react";
import Svg, { Path } from "react-native-svg";

function FirmwareDownloadSVG(props) {
	return (
		<Svg
			width={15}
			height={22}
			viewBox="0 0 15 22"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<Path
				d="M2 22c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 010 20V2C0 1.45.196.98.588.587A1.926 1.926 0 012 0h10c.55 0 1.02.196 1.412.588C13.804.979 14 1.45 14 2v3.1c.3.117.542.3.725.55.183.25.275.533.275.85v2c0 .317-.092.6-.275.85-.183.25-.425.433-.725.55V20c0 .55-.196 1.02-.588 1.413A1.926 1.926 0 0112 22H2zm0-2h10V2H2v18zm0 0V2v18zm5-5l4-4-1.4-1.4L8 11.15V7H6v4.15L4.4 9.6 3 11l4 4z"
				fill="#C9A35F"
			/>
		</Svg>
	);
}

export default FirmwareDownloadSVG;
