const Switch_Indicator3 = ({ number }) => {
	const gradientId = `gradient-${number}`;

	return (
		<svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} fill="none">
			<defs>
				<radialGradient
					id={gradientId}
					cx={0}
					cy={0}
					r={1}
					gradientTransform="matrix(0 13 -13 0 16 16)"
					gradientUnits="userSpaceOnUse"
				>
					<stop stopColor="rgba(50, 50, 50, 1)" />
					<stop offset={1} stopColor="rgba(152, 152, 152, 0.6)" />
				</radialGradient>
			</defs>

			<circle cx={16} cy={16} r={16} fill="#162220" fillOpacity={0.12} />
			<circle cx={16} cy={16} r={13} fill={`url(#${gradientId})`} fillOpacity={0.25} />
			<text
				x="16"
				y="21"
				textAnchor="middle"
				fontSize="12"
				fill="#fff"
				fontFamily="Arial, sans-serif"
			>
				{number}
			</text>
		</svg>
	);
};

export default Switch_Indicator3;
