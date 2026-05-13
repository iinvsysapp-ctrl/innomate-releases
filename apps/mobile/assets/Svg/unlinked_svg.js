import { useTheme } from "@packages/shared";
import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";

function UnlinkedSVG({
	width = 38,
	height = 38,
	count = 0,
	background,
	...props
}) {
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
			<Svg
				width={width}
				height={height}
				viewBox="0 0 40 40"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				{...props}
			>
				{/* Background circle */}
				<Rect x="2" y="2" width="36" height="36" rx="18" fill={background} />

				{/* Icon */}
				<Path
					d="M26.832 20.241l1.72-1.71h-.02a5.004 5.004 0 00-.12-7.07 5.006 5.006 0 00-6.95 0l-1.72 1.71M13.163 19.742l-1.71 1.71a5.004 5.004 0 00.12 7.07 5.006 5.006 0 006.95 0l1.71-1.71M15.992 9.992v3M9.993 15.992h3M23.991 26.992v3M26.991 23.992h3"
					stroke={theme.colors.textPrimary}
					strokeWidth={1.9998}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</Svg>

			{/* Badge */}
			{count > 0 && (
				<View
					style={{
						position: "absolute",
						top: -2,
						right: -4,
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
}

export default UnlinkedSVG;