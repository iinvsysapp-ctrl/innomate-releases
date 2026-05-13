import { getDeviceTimeZone, getHoursInTimezone, getMinutesInTimezone, RelocateIcon, scheduleEndTime_Func, ScheduleIcon, SyncOff, useTheme, elementProps, DAYS_FULL } from "@packages/shared";
import Toggle from "../../components/common/Toggle";
import { FONT } from "../../config/fontConfig";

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
	const isUnsynced = item.synced === false;

	return (
		<div
			{...elementProps("ScheduleRow_Container")}
			className="flex items-center gap-2.5 rounded-[48px] px-3.5 py-3.5 mb-3 cursor-pointer"
			style={{
				background: item.enable_disable === 1 ? theme.colors.primaryLight : theme.colors.card2,
				border: isUnsynced ? `1px solid ${theme.colors.red}` : "1px solid transparent",
				// KEY FIX: prevent the row itself from overflowing its container
				minWidth: 0,
				overflow: "hidden",
			}}
			onClick={onPress}
		>
			{/* Icon bubble */}
			<div
				className="w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
				style={{
					background: isUnsynced ? theme.colors.redSubtleBg : theme.colors.avatarInactive,
					border: isUnsynced ? `0.5px solid ${theme.colors.red}` : "none",
				}}
			>
				<ScheduleIcon color={isUnsynced ? "#A32D2D" : undefined} />
			</div>

			{/* Body — KEY FIX: min-w-0 + overflow:hidden contain all children */}
			<div className="flex-1 min-w-0 overflow-hidden">
				{/* Time string — truncates if too long instead of overflowing */}
				<p
					className="font-bold leading-snug"
					style={{
						color: theme.colors.textPrimary,
						fontSize: FONT.BASE,
						margin: 0,
						// KEY FIX: single line, ellipsis if container too narrow
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis",
					}}
				>
					{startStr} — {endStr}
				</p>

				{/* Duration + Not synced badge — KEY FIX: flex-wrap so badge
            drops to next line on narrow widths instead of overflowing */}
				{/* Duration + badges row */}
				<div
					className="flex items-center flex-wrap gap-x-2 gap-y-0.5"
					style={{ margin: "2px 0 5px" }}
				>
					<p
						className="shrink-0"
						style={{
							color: theme.colors.textSecondary,
							fontSize: FONT.SECONDARY,
							margin: 0,
							whiteSpace: "nowrap",
						}}
					>
						{durH === 0 && durM === 0 ? "Always ON" : ""}
						{durH >= 1 ? `${durH}h ` : ""}
						{durM >= 1 ? `${durM}m` : ""}
						{/* ← REMOVED: {item.repeat ? " · Repeats" : ""} */}
					</p>

					{/* ── Repeat pill (replaces "· Repeats" text) ── */}
					{item.repeat && (
						<span
							className="inline-flex items-center gap-1 shrink-0"
							style={{
								background: theme.colors.primaryBrand + "18",
								border: `0.5px solid ${theme.colors.primaryBrand + "60"}`,
								borderRadius: 99,
								padding: "2px 7px",
							}}
						>
							<RelocateIcon height={10} color={theme.colors.primaryBrand} />
							<span style={{ fontSize: 11, fontWeight: 600, color: theme.colors.primaryBrand }}>
								Repeat
							</span>
						</span>
					)}

					{/* Not synced pill — unchanged */}
					{isUnsynced && (
						<span
							className="inline-flex items-center gap-1 shrink-0"
							style={{
								background: theme.colors.redSubtleBg || "#FCEBEB",
								border: `0.5px solid ${theme.colors.red}`,
								borderRadius: 99,
								padding: "2px 7px",
							}}
						>
							<SyncOff height={10} color={theme.colors.red} />
							<span style={{ fontSize: 11, fontWeight: 500, color: "#791F1F" }}>Not synced</span>
						</span>
					)}
				</div>

				{/* Days row — KEY FIX: nowrap + overflow:hidden so days never
            push the row wider; they simply clip at the container edge */}
				<div
					style={{
						display: "flex",
						gap: 0,
						overflow: "hidden", // clips days at container boundary
						flexWrap: "nowrap", // keeps days on one line
					}}
				>
					{DAYS_FULL.map((d, i) => {
						const sel = item.weekdays?.includes(i + 1);
						return (
							<span
								key={d}
								style={{
									fontWeight: sel ? 600 : 400,
									fontSize: FONT.SMALL,
									paddingRight: 6,
									flexShrink: 0,
									color: sel
										? item.toggle
											? theme.colors.primaryBrand
											: theme.colors.textSecondary
										: theme.colors.textSecondary,
									opacity: sel ? 1 : 0.45,
									whiteSpace: "nowrap",
								}}
							>
								{d}
							</span>
						);
					})}
				</div>
			</div>

			{/* Toggle — always right-aligned, never shrinks */}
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