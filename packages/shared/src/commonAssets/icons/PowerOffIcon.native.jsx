import * as React from "react";
import Svg, { Path } from "react-native-svg";
const PowerOffIcon = ({ height = 33, width = 33, color = "#D92D20" }) => (
	<Svg
		width={width}
		height={height}
		viewBox="0 0 33 33"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
	>
		<Path
			d="M24.8744 8.99646C26.3317 10.4545 27.3955 12.2581 27.9666 14.2389C28.5376 16.2197 28.5971 18.3129 28.1395 20.3229"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M8.34049 8.34644C7.04608 9.43359 5.99186 10.778 5.24475 12.2943C4.49764 13.8106 4.07396 15.4657 4.00062 17.1545C3.92728 18.8433 4.20587 20.5289 4.81871 22.1043C5.43155 23.6797 6.36525 25.1104 7.56053 26.3057C8.75581 27.501 10.1866 28.4347 11.7619 29.0475C13.3373 29.6603 15.0229 29.9389 16.7117 29.8656C18.4005 29.7922 20.0556 29.3686 21.5719 28.6215C23.0882 27.8744 24.4326 26.8201 25.5198 25.5257"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M16.2557 2.70947V8.12881"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<Path
			d="M2.70703 2.70947L29.8037 29.8061"
			stroke={color}
			strokeWidth={2.70967}
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);
export default PowerOffIcon;
