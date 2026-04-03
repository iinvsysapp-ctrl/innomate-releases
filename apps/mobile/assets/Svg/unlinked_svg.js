import { useTheme } from "@packages/shared";
import * as React from "react";
import Svg, { Path, Circle, Text } from "react-native-svg";

function UnlinkedSVG({ count = 0, ...props }) {
	const { theme } = useTheme();
	return (
		<Svg
			width={43}
			height={44}
			viewBox="0 0 43 44"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			{/* Chain/unlink icon */}
			<Path
				d="M26.832 20.241l1.72-1.71h-.02a5.004 5.004 0 00-.12-7.07 5.006 5.006 0 00-6.95 0l-1.72 1.71M13.163 19.742l-1.71 1.71a5.004 5.004 0 00.12 7.07 5.006 5.006 0 006.95 0l1.71-1.71M15.992 9.992v3M9.993 15.992h3M23.991 26.992v3M26.991 23.992h3"
				stroke={theme.colors.textPrimary}
				strokeWidth={1.9998}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>

			{/* Badge — only shown when count > 0 */}
			{count > 0 && (
				<>
					<Circle cx={33} cy={11} r={10} fill="rgba(201, 163, 95, 1)" />
					<Text
						x={33}
						y={15.5}
						textAnchor="middle"
						fontSize={count > 9 ? 9 : 11}
						fontWeight="700"
						fill="white"
					>
						{count > 99 ? "99+" : count}
					</Text>
				</>
			)}
		</Svg>
	);
}

export default UnlinkedSVG;
