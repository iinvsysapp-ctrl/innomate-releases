const Switch_Indicator1 = ({ number }) => {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} fill="none">
			<defs>
				<radialGradient
					id="switch-gradient"
					cx={0}
					cy={0}
					r={1}
					gradientTransform="matrix(0 13 -13 0 16 16)"
					gradientUnits="userSpaceOnUse"
				>
					<stop stopColor="#39A739" />
					<stop offset={1} stopColor="#2A632A" />
				</radialGradient>
			</defs>

			<circle cx={16} cy={16} r={16} fill="#162220" />
			<circle cx={16} cy={16} r={13} fill="url(#switch-gradient)" />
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

export default Switch_Indicator1;
