import { Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { elementProps } from "@packages/shared";

const ScheduleHeader = ({
	isMySchedule,
	onYours,
	onOthers,
	theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
}) => (
	<View
		style={{
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingHorizontal: wpFromPx(16),
			marginBottom: hpFromPx(10),
		}}
	>
		<Text
			style={{
				fontSize: rfFromPx(isTablet ? 20 : 16),
				fontFamily: FONT_FAMILY_BOLD,
				color: theme.colors.text,
			}}
		>
			Smart Schedule
		</Text>

		{/* Yours / Others pill — matches design: gold pill + white bg outer */}
		<View
			style={{
				flexDirection: "row",
				backgroundColor: theme.colors.secondary,
				borderRadius: 20,
				overflow: "hidden",
				padding: 2,
			}}
		>
			<TouchableOpacity
				onPress={onYours}
				style={{
					paddingHorizontal: wpFromPx(18),
					paddingVertical: hpFromPx(6),
					borderRadius: 18,
					backgroundColor: isMySchedule ? theme.colors.primaryBrand : "transparent",
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 14 : 12),
						color: isMySchedule ? "#FFFFFF" : theme.colors.textSecondary,
					}}
				>
					Yours
				</Text>
			</TouchableOpacity>
			<TouchableOpacity
				onPress={onOthers}
				style={{
					paddingHorizontal: wpFromPx(18),
					paddingVertical: hpFromPx(6),
					borderRadius: 18,
					backgroundColor: !isMySchedule ? theme.colors.primaryBrand : "transparent",
				}}
			>
				<Text
					style={{
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 14 : 12),
						color: !isMySchedule ? "#FFFFFF" : theme.colors.textSecondary,
					}}
				>
					Others
				</Text>
			</TouchableOpacity>
		</View>
	</View>
);
export default ScheduleHeader;
