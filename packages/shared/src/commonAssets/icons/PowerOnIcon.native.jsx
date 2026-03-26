import * as React from "react";
import Svg, { Path } from "react-native-svg";
const PowerOnIcon = ({ width = 33, height = 33, color = "#4CAF50" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 33 33"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M16.2573 2.70959V16.2579"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M24.9291 8.94189C26.6317 10.6451 27.7918 12.8142 28.2631 15.1759C28.7345 17.5375 28.4959 19.9858 27.5776 22.2121C26.6593 24.4383 25.1024 26.3428 23.1031 27.6853C21.1039 29.0278 18.7518 29.7483 16.3436 29.7559C13.9354 29.7634 11.5789 29.0577 9.57132 27.7277C7.56368 26.3977 5.99483 24.503 5.0626 22.2826C4.13038 20.0621 3.87652 17.6154 4.33306 15.2508C4.7896 12.8863 5.93608 10.7099 7.62792 8.99609"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default PowerOnIcon;
