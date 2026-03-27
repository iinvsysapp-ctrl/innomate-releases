import Svg, { Rect, Path } from "react-native-svg";

const CircleCancelIcon = ({ size = 20, bgColor = "#FEF2F2", iconColor = "#D92D20" }) => (
	<Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
		<Rect width={32} height={32} rx={16} fill={bgColor} />
		<Path
			d="M20.6562 12.2812L16.9375 16L20.6562 19.7188L19.7188 20.6562L16 16.9375L12.2812 20.6562L11.3438 19.7188L15.0625 16L11.3438 12.2812L12.2812 11.3438L16 15.0625L19.7188 11.3438L20.6562 12.2812Z"
			fill={iconColor}
		/>
	</Svg>
);

export default CircleCancelIcon;
