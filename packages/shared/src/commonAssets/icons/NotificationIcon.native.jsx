import React from "react";
import { View, Text } from "react-native";
import Svg, { Rect, Path, G, Defs, ClipPath } from "react-native-svg";
import { useTheme } from "@packages/shared";

const NotificationIcon = ({
	width = 42,
	height = 42,
	count = 0,
	background = "#F0EAE3",
}) => {
	const { theme } = useTheme();

	return (
		<View
			style={{
				width,
				height,
				alignItems: "center",
				justifyContent: "center",
				position: "relative",
			}}
		>
			{/* Bell */}
			<Svg width={width} height={height} viewBox="0 0 40 40" fill="none">
				<Rect x="2" y="2" width="36" height="36" rx="18" fill={background} />

				<G clipPath="url(#clip0)" transform="translate(2, -2)">
					<Path
						d="M16.5449 29.4725C16.6911 29.7258 16.9015 29.9361 17.1547 30.0823C17.408 30.2285 17.6952 30.3054 17.9876 30.3054C18.2801 30.3054 18.5673 30.2285 18.8206 30.0823C19.0738 29.9361 19.2841 29.7258 19.4304 29.4725"
						stroke={theme.colors.textPrimary}
						strokeWidth={1.66596}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>

					<Path
						d="M10.7098 24.7463C10.601 24.8656 10.5292 25.0139 10.5031 25.1732C10.477 25.3325 10.4978 25.496 10.563 25.6438C10.6281 25.7915 10.7348 25.9171 10.87 26.0053C11.0052 26.0936 11.1631 26.1406 11.3246 26.1407H24.6523C24.8137 26.1408 24.9717 26.0939 25.1069 26.0059C25.2422 25.9178 25.349 25.7923 25.4143 25.6447C25.4796 25.497 25.5006 25.3336 25.4748 25.1743C25.4489 25.0149 25.3773 24.8665 25.2687 24.7471C24.1608 23.6051 22.9863 22.3915 22.9863 18.6439C22.9863 17.3184 22.4597 16.0471 21.5224 15.1098C20.5852 14.1726 19.3139 13.646 17.9884 13.646C16.6629 13.646 15.3917 14.1726 14.4544 15.1098C13.5171 16.0471 12.9905 17.3184 12.9905 18.6439C12.9905 22.3915 11.8152 23.6051 10.7098 24.7463Z"
						stroke={theme.colors.textPrimary}
						strokeWidth={1.66596}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</G>

				<Defs>
					<ClipPath id="clip0">
						<Rect
							width="19.9915"
							height="19.9915"
							transform="translate(7.99219 11.98)"
						/>
					</ClipPath>
				</Defs>
			</Svg>

			{/* Badge */}
			{count > 0 && (
				<View
					style={{
						position: "absolute",
						top: 0,
						right: 0,
						minWidth: count > 99 ? 18 : 16,
						height: count > 99 ? 18 : 16,
						borderRadius: 20,
						backgroundColor: theme.colors.primaryBrand,
						alignItems: "center",
						justifyContent: "center",
						paddingHorizontal: count > 99 ? 4 : 0,
					}}
				>
					<Text
						style={{
							color: "white",
							fontSize: count > 99 ? 8 : 9,
							fontWeight: "700",
						}}
					>
						{count > 99 ? "99+" : count}
					</Text>
				</View>
			)}
		</View>
	);
};

export default NotificationIcon;