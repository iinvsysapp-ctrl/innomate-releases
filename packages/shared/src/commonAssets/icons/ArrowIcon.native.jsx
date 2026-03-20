import Svg, { Path } from "react-native-svg";
const ArrowIcon = ({ direction = "left", width = 9, height = 14, color }) => {
	let rotate = "0deg";

	if (direction === "right") rotate = "180deg";
	if (direction === "down") rotate = "-90deg";
	if (direction === "up") rotate = "90deg";

	return (
		<Svg
			width={width}
			height={height}
			viewBox="0 0 9 14"
			fill="none"
			style={[{ transform: [{ rotate }] }]}
		>
			<Path
				d="M7.1837 1L1.32424 6.29289C0.891918 6.68342 0.891918 7.31658 1.32424 7.70711L7.1837 13"
				stroke={color || "#1C1C1E"}
				strokeWidth={2}
				strokeLinecap="round"
			/>
		</Svg>
	);
};

export default ArrowIcon;
