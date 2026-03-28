import {
	ConnectivityIcon,
	getDeviceTimeZone,
	getHoursInTimezone,
	getMinutesInTimezone,
	scheduleEndTime_Func,
	ScheduleIcon,
	SyncOff,
} from "@packages/shared";
import { Text, TouchableOpacity, View } from "react-native";
import ToggleSwitch from "toggle-switch-react-native";
import { elementProps } from "../../helper/elementid";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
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
	// weekdays array uses 0=Sun…6=Sat, but design shows Mon first — we map accordingly
	const DAY_IDX = [1, 2, 3, 4, 5, 6, 0]; // Mon→1, Tue→2, …, Sun→0

	const isActive = item.enable_disable === 1;
	const on = item.toggle;
	const synced = item.synced !== false;
	const strike = !isActive && !synced ? "line-through" : "none";
	const timeColor = on ? theme.colors.text : theme.colors.textSecondary;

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
					backgroundColor: theme.colors.card2,
					marginRight: wpFromPx(12),
				}}
			>
				<ScheduleIcon color={theme.colors.primaryBrand} />
			</View>

			{/* RIGHT COLUMN */}
			<View style={{ flex: 1 }}>
				{/* ROW 1 → Time + Toggle */}
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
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

					<View style={{ flexDirection: "row", alignItems: "center" }}>
						{!synced && <SyncOff color={theme.colors.red} />}

						<ToggleSwitch
							{...elementProps("Scheduler_Switch")}
							onColor={theme.colors.primaryBrand}
							offColor="#E0E0E0"
							animationSpeed={0}
							thumbOnStyle={{ backgroundColor: "#fff", elevation: 3 }}
							thumbOffStyle={{ backgroundColor: "#fff", elevation: 2 }}
							isOn={on}
							size="medium"
							onToggle={onToggle}
						/>
					</View>
				</View>

				{/* ROW 2 → Duration */}
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 13 : 11),
						fontFamily: FONT_FAMILY_REGULAR,
						color: theme.colors.textSecondary,
						marginTop: hpFromPx(4),
						textDecorationLine: strike,
					}}
				>
					{durH === 0 && durM === 0 ? Globalstrings.alwayson : ""}
					{durH >= 1 ? `${durH}h ` : ""}
					{durM >= 1 ? `${durM}m` : ""}
				</Text>

				{/* Sync warning */}
				{!synced && (
					<Text
						style={{
							color: theme.colors.red,
							fontSize: rfFromPx(9),
							fontFamily: FONT_FAMILY_REGULAR,
							marginTop: hpFromPx(2),
						}}
					>
						{Globalstrings.YourScheduleIsNotSyncedWithYourDevice}
					</Text>
				)}

				{/* ROW 3 → Days */}
				<View
					style={{
						flexDirection: "row",
						flexWrap: "wrap",
						marginTop: hpFromPx(6),
						gap: wpFromPx(8),
					}}
				>
					{DAYS.map((day, i) => {
						const selected = item.weekdays.includes(DAY_IDX[i]);
						return (
							<Text
								key={day}
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 12 : 10),
									color: selected
										? on
											? theme.colors.text
											: theme.colors.textSecondary
										: theme.colors.card3,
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
