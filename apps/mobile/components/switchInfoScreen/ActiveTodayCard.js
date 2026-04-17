import { Text, TouchableOpacity, View } from "react-native";
import { elementProps } from "../../helper/elementid";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { ArrowIcon } from "@packages/shared";

const ActiveTodayCard = ({
	energyConsumed,
	isProcessing,
	onViewAnalytics,
	theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
}) => (
	<View
		style={{
			marginHorizontal: wpFromPx(16),
			marginBottom: hpFromPx(10),
			backgroundColor: theme.colors.secondary,
			borderRadius: 28,
			paddingHorizontal: wpFromPx(18),
			paddingVertical: hpFromPx(14),
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
		}}
	>
		<View>
			<Text
				style={{
					fontSize: rfFromPx(isTablet ? 20 : 16),
					fontFamily: FONT_FAMILY_BOLD,
					color: theme.colors.text,
					marginBottom: 2,
				}}
			>
				Active Today
			</Text>
			{isProcessing ? (
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 17 : 14),
						color: theme.colors.green,
						fontFamily: FONT_FAMILY_BOLD,
					}}
				>
					Fetching...
				</Text>
			) : (
				<Text
					{...elementProps("acitve_today_energy")}
					style={{
						fontSize: rfFromPx(isTablet ? 20 : 16),
						color: theme.colors.green,
						fontFamily: FONT_FAMILY_BOLD,
					}}
				>
					{energyConsumed || "0h 0m"}
				</Text>
			)}
		</View>
		<TouchableOpacity
			onPress={onViewAnalytics}
			style={{ flexDirection: "row", alignItems: "center" }}
		>
			<Text
				style={{
					fontSize: rfFromPx(isTablet ? 15 : 13),
					color: theme.colors.primaryBrand,
					fontFamily: FONT_FAMILY_REGULAR,
					marginRight: 7,
					justifyContent: "center",
					alignItems: "center",
				}}
			>
				View Statistics
			</Text>
			<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
		</TouchableOpacity>
	</View>
);

export default ActiveTodayCard;
