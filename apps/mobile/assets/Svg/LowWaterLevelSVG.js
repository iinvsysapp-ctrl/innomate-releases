import * as React from "react";
import Svg, { Circle, G, Path, Defs, ClipPath } from "react-native-svg";

function LowWaterLevelSVG(props) {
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
			<G clipPath="url(#clip0_7029_12609)">
				<G clipPath="url(#clip1_7029_12609)">
					<Path
						d="M28.405 16.34a22.98 22.98 0 00-3.746-3.462.723.723 0 00-.83 0 22.976 22.976 0 00-3.74 3.462c-2.484 2.854-3.795 5.862-3.795 8.7a7.954 7.954 0 0015.907 0c0-2.838-1.311-5.846-3.796-8.7zm-4.158-1.966c1.28 1.003 5.14 4.315 6.223 8.496H18.026c1.082-4.179 4.942-7.49 6.221-8.496z"
						fill="#FF4D4F"
					/>
				</G>
			</G>
			<Defs>
				<ClipPath id="clip0_7029_12609">
					<Path fill="#fff" transform="translate(12.293 12.293)" d="M0 0H22.4154V22.4154H0z" />
				</ClipPath>
				<ClipPath id="clip1_7029_12609">
					<Path fill="#fff" transform="translate(12.678 12.024)" d="M0 0H23.1385V23.1385H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default LowWaterLevelSVG;
