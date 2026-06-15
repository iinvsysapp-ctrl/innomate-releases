// LocationIcon — React Native (react-native-svg)
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

/**
 * Map-pin location icon.
 * @param {object} props
 * @param {string}  props.color  - Stroke colour (default "#9CA3AF")
 * @param {number}  props.size   - Width & height in dp (default 14)
 */
const LocationIcon = ({ color = "#9CA3AF", size = 14 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
		<Circle cx="12" cy="10" r="3" />
	</Svg>
);

export default LocationIcon;
