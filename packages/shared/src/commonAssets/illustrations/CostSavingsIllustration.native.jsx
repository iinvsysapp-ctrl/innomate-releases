// CostSavingsIllustration — React Native (react-native-svg)
import React from "react";
import Svg, {
	Defs, LinearGradient, Stop, Ellipse, Rect, Path, Text as SvgText, G,
} from "react-native-svg";

export default function CostSavingsIllustration({ width = 100, height = 64 }) {
	return (
		<Svg viewBox="0 0 100 64" width={width} height={height} aria-hidden="true">
			<Defs>
				<LinearGradient id="csGold" x1="0%" y1="0%" x2="100%" y2="100%">
					<Stop offset="0%"   stopColor="#FFF2B2" />
					<Stop offset="35%"  stopColor="#F4C542" />
					<Stop offset="70%"  stopColor="#D79A1E" />
					<Stop offset="100%" stopColor="#9A5B0A" />
				</LinearGradient>
				<LinearGradient id="csEdge" x1="0%" y1="0%" x2="0%" y2="100%">
					<Stop offset="0%"   stopColor="#8A4F08" />
					<Stop offset="100%" stopColor="#5C3205" />
				</LinearGradient>
				<LinearGradient id="csLeafL" x1="0%" y1="0%" x2="100%" y2="100%">
					<Stop offset="0%"   stopColor="#86EFAC" />
					<Stop offset="100%" stopColor="#16A34A" />
				</LinearGradient>
				<LinearGradient id="csLeafR" x1="0%" y1="0%" x2="100%" y2="100%">
					<Stop offset="0%"   stopColor="#4ADE80" />
					<Stop offset="100%" stopColor="#15803D" />
				</LinearGradient>
			</Defs>

			{/* Ground shadow */}
			<Ellipse cx="46" cy="61" rx="20" ry="3.5" fill="rgba(0,0,0,0.18)" />

			{/* Coin stack */}
			<Ellipse cx="46" cy="58" rx="19" ry="5" fill="url(#csEdge)" />
			<Rect x="27" y="49" width="38" height="9" fill="#8A4F08" />
			<Ellipse cx="46" cy="49" rx="19" ry="5" fill="url(#csGold)" />

			<Rect x="29" y="41" width="34" height="8" fill="#A06010" />
			<Ellipse cx="46" cy="41" rx="17" ry="4.5" fill="url(#csGold)" />

			<Rect x="31" y="34" width="30" height="7" fill="#B87016" />
			<Ellipse cx="46" cy="34" rx="15" ry="4" fill="url(#csGold)" />

			<Rect x="33" y="28" width="26" height="6" fill="#CA8A1C" />
			<Ellipse cx="46" cy="28" rx="13" ry="3.8" fill="url(#csGold)" />

			{/* Shine */}
			<Ellipse cx="46" cy="27" rx="9" ry="1.8" fill="rgba(255,255,255,0.28)" />
			<SvgText x="46" y="31" textAnchor="middle" fontSize="7" fontWeight="900"
				fill="rgba(255,255,255,0.92)">₹</SvgText>

			{/* Stem */}
			<Path d="M46 24 C46 18 46 12 46 6" stroke="#22C55E" strokeWidth="2.2"
				fill="none" strokeLinecap="round" />

			{/* Leaves */}
			<Path d="M46 18 C38 14 28 9 24 3 C32 7 42 13 46 18Z" fill="url(#csLeafL)" />
			<Path d="M46 14 C54 10 64 5 68 0 C60 4 50 10 46 14Z" fill="url(#csLeafR)" />

			{/* Top sprouts */}
			<Path d="M46 8 C43 5 42 2 44 0 C45 2 46 5 46 8Z" fill="#4ADE80" />
			<Path d="M46 7 C49 4 50 1 48 0 C47 2 47 4 46 7Z" fill="#BBF7D0" />

			{/* Sparkle stars */}
			<G fill="#FDE68A">
				<Path d="M22 3 L23 5.5 L26 6.5 L23 7.5 L22 10 L21 7.5 L18 6.5 L21 5.5Z" />
				<Path d="M70 1 L70.8 3 L73 3.8 L70.8 4.6 L70 6.5 L69.2 4.6 L67 3.8 L69.2 3Z" />
			</G>

			{/* Dashed growth arrow */}
			<Path d="M80 54 C84 46 86 38 87 28" stroke="rgba(255,255,255,0.35)"
				strokeWidth="1.5" fill="none" strokeLinecap="round" strokeDasharray="3 2.5" />
			<Path d="M85 28 L87 28 L86.5 31" stroke="rgba(255,255,255,0.35)"
				strokeWidth="1.3" fill="none" strokeLinecap="round" />
		</Svg>
	);
}
