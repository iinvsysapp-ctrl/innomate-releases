const WarningIcon = ({ size = 14, color = "#E05252" }) => {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke={color}
			strokeWidth="2"
		>
			{/* Triangle */}
			<path d="M1 21h22L12 2 1 21z" />

			{/* Line */}
			<line x1="12" y1="9" x2="12" y2="14" />

			{/* Dot */}
			<circle cx="12" cy="17" r="1" fill={color} />
		</svg>
	);
};

export default WarningIcon;
