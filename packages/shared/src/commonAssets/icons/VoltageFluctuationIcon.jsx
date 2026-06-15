const VoltageFluctuationIcon = ({
	size = 24,
	color = "currentColor",
	strokeWidth = 1.8,
	className = "",
	style = {},
	...rest
}) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		xmlns="http://www.w3.org/2000/svg"
		className={className}
		style={style}
		aria-label="Voltage Fluctuations"
		role="img"
		{...rest}
	>
		<polyline
			points="2,12 7,12 9,4 11,17 13,12 15,10 17,14 19,12 22,12"
			stroke={color}
			strokeWidth={strokeWidth}
			strokeLinecap="round"
			strokeLinejoin="round"
			fill="none"
		/>

		<circle cx="9" cy="2.5" r="1.1" fill={color} />
	</svg>
);

export default VoltageFluctuationIcon;
