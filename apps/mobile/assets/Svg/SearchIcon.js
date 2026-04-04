import { useTheme } from "@packages/shared";
import * as React from "react";
import Svg, { G, Path, Defs, ClipPath } from "react-native-svg";

function SearchIcon(props) {
	const { theme } = useTheme();
	return (
		<Svg
			width={14}
			height={15}
			viewBox="0 0 14 15"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<G
				clipPath="url(#clip0_5171_3943)"
				stroke={theme.colors.textSecondary}
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<Path d="M6 12A5.5 5.5 0 106 1a5.5 5.5 0 000 11zM13.5 14L10 10.5" />
			</G>
			<Defs>
				<ClipPath id="clip0_5171_3943">
					<Path fill="#fff" transform="translate(0 .5)" d="M0 0H14V14H0z" />
				</ClipPath>
			</Defs>
		</Svg>
	);
}

export default SearchIcon;
