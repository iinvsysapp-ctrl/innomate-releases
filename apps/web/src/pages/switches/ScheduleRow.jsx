import {
	getDeviceTimeZone,
	scheduleEndTime_Func,
	ScheduleIcon,
	SyncOff,
	useTheme,
} from "@packages/shared";
import { DAYS_FULL, fmtTime } from "@packages/shared";
import Toggle from "../../components/common/Toggle";
import { FONT } from "../../config/fontConfig";

// ─── ScheduleRow ─────────────────────────────────────────────────────────────
const ScheduleRow = ({ item, onPress, onToggle }) => {
	const { theme } = useTheme();

	const date = new Date(item.selectedtime);
	const tz = getDeviceTimeZone()?.timezone;

	const hour = tz ? getHoursInTimezone(date, tz) : date.getHours();
	const min = tz ? getMinutesInTimezone(date, tz) : date.getMinutes();

	const dh = ((hour + 11) % 12) + 1;
	const mer = hour >= 12 ? "pm" : "am";

	const end = scheduleEndTime_Func(item.selectedtime, item.heatingduration);

	const startStr = `${dh}:${min > 9 ? min : `0${min}`} ${mer}`;
	const endStr = `${end.endHour}:${end.endMinute > 9 ? end.endMinute : `0${end.endMinute}`} ${end.endMeridiem?.toLowerCase()}`;
	const durH = Math.trunc(item.heatingduration / 60);
	const durM = Math.trunc(item.heatingduration % 60);
	return (
		<div
			className="flex items-center gap-3 rounded-[48px] px-4 py-4 mb-3 cursor-pointer"
			style={{
				background: item.enable_disable === 1 ? theme.colors.primaryLight : theme.colors.card2,
				border: item.synced === false ? `1px solid ${theme.colors.red}` : "1px solid transparent",
			}}
			onClick={onPress}
		>
			<div
				className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
				style={{
					background:
						item.synced === false ? theme.colors.redSubtleBg : theme.colors.avatarInactive,
					border: item.synced === false ? `0.5px solid ${theme.colors.red}` : "none",
				}}
			>
				<ScheduleIcon color={item.synced === false ? "#A32D2D" : undefined} />
			</div>

			<div className="flex-1 min-w-0">
				{/* Time + pill on same line */}
				<div className="flex items-center gap-2 flex-wrap mb-0.5">
					<p
						className="font-bold"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.BASE, margin: 0 }}
					>
						{startStr} — {endStr}
					</p>
				</div>
				<div className="flex flex-row justify-between">
					<p
						className="mt-0.5 mb-2"
						style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
					>
						{durH === 0 && durM === 0 ? "Always ON" : ""}
						{durH >= 1 ? `${durH}h ` : ""}
						{durM >= 1 ? `${durM}m` : ""}
						{item.repeat ? " · Repeats" : ""}
					</p>
					{item.synced === false && (
						<span
							className="inline-flex items-center px-2 shrink-0"
							style={{
								borderRadius: 99,
							}}
						>
							<SyncOff height={10} color={theme.colors.red} />
							<span
								style={{
									fontSize: 11,
									fontWeight: 500,
									color: theme.colors.red,
									padding: 0,
									margin: 0,
								}}
							>
								Not synced
							</span>
						</span>
					)}
				</div>

				<div className="flex gap-2">
					{DAYS_FULL.map((d, i) => {
						const sel = item.weekdays?.includes(i);
						return (
							<span
								key={d}
								style={{
									fontWeight: sel ? 600 : 400,
									fontSize: FONT.SMALL,
									color: sel
										? item.toggle
											? theme.colors.primaryBrand
											: theme.colors.textSecondary
										: theme.colors.textSecondary,
									opacity: sel ? 1 : 0.45,
								}}
							>
								{d}
							</span>
						);
					})}
				</div>
			</div>

			<div
				className="shrink-0"
				onClick={(e) => {
					e.stopPropagation();
					onToggle?.();
				}}
			>
				<Toggle active={item.toggle} onChange={() => onToggle?.()} size="sm" />
			</div>
		</div>
	);
};

export default ScheduleRow;
