const ArrowIcon = ({
	direction = "left",
	style,
	height = 14,
	width = 9,
	cls,
	color = "#1C1C1E",
}) => {
	let rotate = "0deg";

	if (direction === "right") rotate = "180deg";
	if (direction === "down") rotate = "-90deg";
	if (direction === "up") rotate = "90deg";

	return (
		<svg
			width={width}
			height={height}
			className={cls}
			viewBox="0 0 9 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{ transform: `rotate(${rotate})`, ...style }}
		>
			<path
				d="M7.1837 1L1.32424 6.29289C0.891918 6.68342 0.891918 7.31658 1.32424 7.70711L7.1837 13"
				stroke={color}
				strokeWidth={2}
				strokeLinecap="round"
			/>
		</svg>
	);
};

export default ArrowIcon;
