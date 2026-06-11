import { getDeviceTimeZone, getHoursInTimezone, getMinutesInTimezone, RelocateIcon, scheduleEndTime_Func, ScheduleIcon, SyncOff, elementProps } from "@packages/shared";
import { Text, TouchableOpacity, View } from "react-native";
import ToggleSwitch from "toggle-switch-react-native";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import Feather from "react-native-vector-icons/Feather";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

const ScheduleCard = ({
	item,
	theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
	onPress,
	onToggle,
	onDelete,
	isMySchedule,
	access = null,
}) => {
	const date = new Date(item.selectedtime);
	const tz = getDeviceTimeZone()?.timezone;
	const hour = tz ? getHoursInTimezone(date, tz) : date.getHours();
	const min = tz ? getMinutesInTimezone(date, tz) : date.getMinutes();
	const dh = ((hour + 11) % 12) + 1;
	const mer = hour >= 12 ? "pm" : "am";
	const end = scheduleEndTime_Func(item.selectedtime, item.heatingduration);
	const durH = Math.trunc(item.heatingduration / 60);
	const durM = Math.trunc(item.heatingduration % 60);

	const DAYS = ["Mon", "Tue", "Wed", "Thur", "Fri", "Sat", "Sun"];
	const DAY_IDX = [1, 2, 3, 4, 5, 6, 0];

	const isActive = item?.enable_disable === 1;
	const on = item?.toggle;
	const synced = item?.synced !== false;
	const isRepeating = item?.repeat;
	const strike = !isActive && !synced ? "line-through" : "none";
	const timeColor = on ? theme.colors.text : theme.colors.textSecondary;

	// Pill base style helper
	const pillBase = {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 99,
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(2),
	};

	return (
		<PressableEx
			onPress={onPress}
			style={{
				marginHorizontal: wpFromPx(16),
				marginBottom: hpFromPx(10),
				backgroundColor: theme.colors.secondary,
				borderRadius: 28,
				padding: wpFromPx(16),
				opacity: isActive ? 1 : 0.55,
				flexDirection: "row",
				alignItems: "flex-start",
				borderWidth: 1,
				borderColor: synced ? "transparent" : theme.colors.red,
			}}
		>
			{/* LEFT COLUMN → ICON */}
			<View
				style={{
					height: 40,
					width: 40,
					borderRadius: 20,
					justifyContent: "center",
					alignItems: "center",
					backgroundColor: synced ? theme.colors.card2 : theme.colors.redSubtleBg ?? "#FCEBEB",
					borderWidth: synced ? 0 : 0.5,
					borderColor: theme.colors.red,
					marginRight: wpFromPx(12),
					flexShrink: 0,
				}}
			>
				<ScheduleIcon color={synced ? theme.colors.primaryBrand : "#A32D2D"} />
			</View>

			{/* RIGHT COLUMN */}
			<View style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
				{/* ROW 1 → Time + Toggle */}
				<View style={{ flexDirection: "row", alignItems: "center", gap: wpFromPx(8) }}>
					<Text
						style={{
							flex: 1,
							fontSize: rfFromPx(isTablet ? 20 : 16),
							fontFamily: FONT_FAMILY_BOLD,
							color: timeColor,
							textDecorationLine: strike,
						}}
						numberOfLines={1}
					>
						{dh}:{min > 9 ? min : `0${min}`} {mer}
						{" — "}
						{end.endHour}:{end.endMinute > 9 ? end.endMinute : `0${end.endMinute}`}{" "}
						{end.endMeridiem?.toLowerCase()}
					</Text>

					<ToggleSwitch
						onColor={theme.colors.primaryBrand}
						offColor="#E0E0E0"
						animationSpeed={0}
						thumbOnStyle={{ backgroundColor: "#fff", elevation: 3 }}
						thumbOffStyle={{ backgroundColor: "#fff", elevation: 2 }}
						isOn={on}
						size="medium"
						onToggle={onToggle}
					/>
					{!isMySchedule && access == null && (
						<TouchableOpacity onPress={onDelete} style={{ padding: wpFromPx(4) }}>
							<Feather name="trash-2" size={18} color={theme.colors.primaryBrand} />
						</TouchableOpacity>
					)}
				</View>

				{/* ROW 2 → Duration + pills */}
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						flexWrap: "wrap",
						gap: wpFromPx(6),
						marginTop: hpFromPx(3),
						marginBottom: hpFromPx(6),
					}}
				>
					<Text
						style={{
							fontSize: rfFromPx(isTablet ? 13 : 11),
							fontFamily: FONT_FAMILY_REGULAR,
							color: theme.colors.textSecondary,
							textDecorationLine: strike,
							flexShrink: 0,
						}}
					>
						{durH === 0 && durM === 0 ? Globalstrings.alwayson : ""}
						{durH >= 1 ? `${durH}h ` : ""}
						{durM >= 1 ? `${durM}m` : ""}
					</Text>

					{/* Repeat pill */}
					{isRepeating && (
						<View
							style={{
								...pillBase,
								backgroundColor: theme.colors.primaryBrand + "18",
								borderWidth: 0.5,
								borderColor: theme.colors.primaryBrand + "60",
								flexShrink: 0,
							}}
						>
							<RelocateIcon height={10} color={theme.colors.primaryBrand} />
							<Text
								style={{
									fontSize: rfFromPx(11),
									fontFamily: FONT_FAMILY_BOLD,
									color: theme.colors.primaryBrand,
									marginLeft: 4,
								}}
							>
								Repeat
							</Text>
						</View>
					)}

					{/* Not synced pill */}
					{!synced && (
						<View
							style={{
								...pillBase,
								backgroundColor: theme.colors.redSubtleBg ?? "#FCEBEB",
								borderWidth: 0.5,
								borderColor: theme.colors.red,
								flexShrink: 0,
							}}
						>
							<SyncOff height={10} color={theme.colors.red} />
							<Text
								style={{
									fontSize: rfFromPx(11),
									fontFamily: FONT_FAMILY_REGULAR,
									color: "#791F1F",
									marginLeft: 4,
								}}
							>
								Not synced
							</Text>
						</View>
					)}
				</View>

				{/* ROW 3 → Days */}
				<View style={{ flexDirection: "row", flexWrap: "nowrap", overflow: "hidden" }}>
					{DAYS.map((day, i) => {
						const selected = item.weekdays.includes(DAY_IDX[i]);
						return (
							<Text
								key={day}
								style={{
									fontFamily: selected ? FONT_FAMILY_BOLD : FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 12 : 10),
									paddingRight: wpFromPx(6),
									flexShrink: 0,
									color: selected
										? on
											? theme.colors.primaryBrand
											: theme.colors.textSecondary
										: theme.colors.textSecondary,
									opacity: selected ? 1 : 0.45,
								}}
							>
								{day}
							</Text>
						);
					})}
				</View>
			</View>
		</PressableEx>
	);
};

export default ScheduleCard;