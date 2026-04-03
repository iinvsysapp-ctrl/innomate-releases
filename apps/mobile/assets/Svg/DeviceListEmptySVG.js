import * as React from "react";
import Svg, { G, Path, Defs } from "react-native-svg";
/* SVGR has dropped some elements not supported by react-native-svg: filter */

function DeviceListEmpty(props) {
	return (
		<Svg
			width={136}
			height={136}
			viewBox="0 0 136 136"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<G filter="url(#filter0_d_9466_9133)">
				{/* <Path
					d="M8 65.994C8 32.86 34.86 6 67.994 6s59.994 26.86 59.994 59.994-26.86 59.994-59.994 59.994S8 99.128 8 65.994z"
					fill="#fff"
					shapeRendering="crispEdges"
				/> */}
				<Path
					d="M67.994 39.324c-14.72 0-26.667 11.947-26.667 26.667 0 14.72 11.947 26.667 26.667 26.667 14.72 0 26.666-11.947 26.666-26.667 0-14.72-11.946-26.667-26.666-26.667zm2.666 40h-5.333v-5.333h5.334v5.333zm0-10.666h-5.333v-16h5.334v16z"
					fill={"rgba(201, 163, 95, 1)"}
				/>
			</G>
			<Defs></Defs>
		</Svg>
	);
}

export default DeviceListEmpty;
