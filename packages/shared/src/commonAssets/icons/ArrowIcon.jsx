const ArrowIcon = ({
	direction = "left",
	width = 14,
	height = 9,
	color = "#1C1C1E",
	style,
}) => {
	let rotate = "0deg";

	if (direction === "right") rotate = "180deg";
	if (direction === "down") rotate = "-90deg";
	if (direction === "up") rotate = "90deg";

	return (
		<svg
			width={height}
			height={height}
			viewBox="0 0 9 14"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			style={{ transform: `rotate(${rotate})`, ...style }}
			{...props}
		>
			<path
				d="M7.1837 1L1.32424 6.29289C0.891918 6.68342 0.891918 7.31658 1.32424 7.70711L7.1837 13"
				stroke="#1C1C1E"
				strokeWidth={2}
				strokeLinecap="round"
			/>
		</svg>
	);
};

export default ArrowIcon;
