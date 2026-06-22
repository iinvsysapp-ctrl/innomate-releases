// CostSavings/CostSavingsIllustration.jsx
export default function CostSavingsIllustration() {
	return (
		<svg
			viewBox="0 0 100 64"
			width="100"
			height="64"
			xmlns="http://www.w3.org/2000/svg"
			style={{ display: "block", flexShrink: 0 }}
			aria-hidden="true"
		>
			<defs>
				<linearGradient id="csGold" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stopColor="#FFF2B2" />
					<stop offset="35%" stopColor="#F4C542" />
					<stop offset="70%" stopColor="#D79A1E" />
					<stop offset="100%" stopColor="#9A5B0A" />
				</linearGradient>
				<linearGradient id="csEdge" x1="0%" y1="0%" x2="0%" y2="100%">
					<stop offset="0%" stopColor="#8A4F08" />
					<stop offset="100%" stopColor="#5C3205" />
				</linearGradient>
				<linearGradient id="csLeafL" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stopColor="#86EFAC" />
					<stop offset="100%" stopColor="#16A34A" />
				</linearGradient>
				<linearGradient id="csLeafR" x1="0%" y1="0%" x2="100%" y2="100%">
					<stop offset="0%" stopColor="#4ADE80" />
					<stop offset="100%" stopColor="#15803D" />
				</linearGradient>
			</defs>

			{/* Ground shadow */}
			<ellipse cx="46" cy="61" rx="20" ry="3.5" fill="rgba(0,0,0,0.18)" />

			{/* Coin stack — bottom to top */}
			<ellipse cx="46" cy="58" rx="19" ry="5" fill="url(#csEdge)" />
			<rect x="27" y="49" width="38" height="9" fill="#8A4F08" />
			<ellipse cx="46" cy="49" rx="19" ry="5" fill="url(#csGold)" />

			<rect x="29" y="41" width="34" height="8" fill="#A06010" />
			<ellipse cx="46" cy="41" rx="17" ry="4.5" fill="url(#csGold)" />

			<rect x="31" y="34" width="30" height="7" fill="#B87016" />
			<ellipse cx="46" cy="34" rx="15" ry="4" fill="url(#csGold)" />

			<rect x="33" y="28" width="26" height="6" fill="#CA8A1C" />
			<ellipse cx="46" cy="28" rx="13" ry="3.8" fill="url(#csGold)" />

			{/* Shine */}
			<ellipse cx="46" cy="27" rx="9" ry="1.8" fill="rgba(255,255,255,0.28)" />
			{/* ₹ */}
			<text
				x="46"
				y="31"
				textAnchor="middle"
				dominantBaseline="middle"
				fontSize="7"
				fontWeight="900"
				fill="rgba(255,255,255,0.92)"
				fontFamily="system-ui,sans-serif"
			>
				₹
			</text>

			{/* Stem */}
			<path
				d="M46 24 C46 18 46 12 46 6"
				stroke="#22C55E"
				strokeWidth="2.2"
				fill="none"
				strokeLinecap="round"
			/>

			{/* Left leaf */}
			<path d="M46 18 C38 14 28 9 24 3 C32 7 42 13 46 18Z" fill="url(#csLeafL)" />

			{/* Right leaf */}
			<path d="M46 14 C54 10 64 5 68 0 C60 4 50 10 46 14Z" fill="url(#csLeafR)" />

			{/* Top sprouts */}
			<path d="M46 8 C43 5 42 2 44 0 C45 2 46 5 46 8Z" fill="#4ADE80" />
			<path d="M46 7 C49 4 50 1 48 0 C47 2 47 4 46 7Z" fill="#BBF7D0" />

			{/* Sparkle stars */}
			<g fill="#FDE68A">
				<path d="M22 3 L23 5.5 L26 6.5 L23 7.5 L22 10 L21 7.5 L18 6.5 L21 5.5Z" />
				<path d="M70 1 L70.8 3 L73 3.8 L70.8 4.6 L70 6.5 L69.2 4.6 L67 3.8 L69.2 3Z" />
			</g>

			{/* Dashed growth arrow */}
			<path
				d="M80 54 C84 46 86 38 87 28"
				stroke="rgba(255,255,255,0.35)"
				strokeWidth="1.5"
				fill="none"
				strokeLinecap="round"
				strokeDasharray="3 2.5"
			/>
			<path
				d="M85 28 L87 28 L86.5 31"
				stroke="rgba(255,255,255,0.35)"
				strokeWidth="1.3"
				fill="none"
				strokeLinecap="round"
			/>
		</svg>
	);
}
