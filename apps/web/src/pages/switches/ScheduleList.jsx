import { useTheme } from "@innomate/theme";
import React from "react";
import ScheduleRow from "./ScheduleRow";
import { NoScheduleIcon, PlusIcon, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const SmartScheduleSection = ({
	tab,
	setTab,
	Otherschedulesclick,
	syncDevice,
	filteredSchedule,
	userid,
	setOnCreate,
	scheduleEdit,
	setScheduleType,
	toggleSwitch,
	toastError,
	canControl,
	normal_Schedule,
}) => {
	const { theme } = useTheme();

	return (
		<div
			{...elementProps("SmartScheduleSection_Container")}
			className="flex flex-col h-full rounded-[56px] overflow-hidden"
			style={{ background: theme.colors.secondary }}
		>
			{/* ── Static top section (title + tabs + sync) — never scrolls ── */}
			<div className="flex flex-col gap-4 p-3 xl:px-6 pb-0">
				{/* Title */}
				<h2
					className="font-extrabold tracking-tight ml-3 xl:ml-0"
					style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
				>
					Smart Schedule
				</h2>

				{/* ── Tabs ── */}
				<div
					className="flex items-center justify-center rounded-[36px] overflow-hidden p-1.5 gap-1"
					style={{
						background: theme.colors.card2,
						boxShadow: "0px 0px 25px 0px #0000000F",
					}}
				>
					{[
						["yours", "Yours"],
						["others", "Others"],
					].map(([k, l]) => {
						const active = tab === k;
						return (
							<button
								key={k}
								{...elementProps(`SmartScheduleSection_Tab_${k}`)}
								onClick={() => {
									if (k === "others") Otherschedulesclick();
									else setTab("yours");
								}}
								className={`flex-1 py-2 rounded-[36px] font-semibold transition-all duration-200 cursor-pointer border-0 outline-none
  ${active ? "hover:opacity-90" : "hover:bg-opacity-10 hover:bg-(--primary)"}`}
								style={{
									fontSize: FONT.SMALL,
									background: active ? theme.colors.primaryBrand : "transparent",
									color: active ? "#FFFFFF" : theme.colors.primaryBrand,
									fontFamily: "inherit",
								}}
							>
								{l}
							</button>
						);
					})}
				</div>

				{/* ── Sync banner ── */}
				{syncDevice && (
					<div
						className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl"
						style={{ background: theme.colors.primaryBrand + "18" }}
					>
						<div
							className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin shrink-0"
							style={{
								borderColor: theme.colors.primaryBrand,
								borderTopColor: "transparent",
							}}
						/>
						<span className="text-[13px] font-semibold" style={{ color: theme.colors.primaryBrand }}>
							Syncing with device…
						</span>
					</div>
				)}
			</div>

			{/* ── Schedule list — this section scrolls, fills remaining height ── */}
			{/* KEY FIX: flex-1 + min-h-0 allows this to shrink and scroll properly */}
			<div className="flex-1 min-h-0 overflow-y-auto px-3 xl:px-6 py-4">
				{filteredSchedule.length === 0 ? (
					<div className="flex flex-col h-full items-center justify-center py-12 gap-3">
						<NoScheduleIcon size={48} color={theme.colors.card3} />
						<p
							className="font-semibold"
							style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
						>
							No schedules yet
						</p>
					</div>
				) : (
					filteredSchedule.map((item, i) => (
						<ScheduleRow
							key={`${item.id}-${i}`}
							item={item}
							onPress={() => {
								if (item.appid == userid) {
									setOnCreate(false);
									scheduleEdit(item, true);
									setScheduleType(item.endAction ? "OFF" : "ON");
								} else {
									toastError("Cannot modify another user's schedule");
								}
							}}
							onToggle={() => {
								if (item.appid == userid) toggleSwitch(item);
								else toastError("Cannot modify another user's schedule");
							}}
						/>
					))
				)}
			</div>

			{/* ── Add Schedule button — flush to bottom, full width ── */}
			{canControl && (
				<div className="px-5 pb-5 pt-2">
					<button
						{...elementProps("SmartScheduleSection_AddButton")}
						onClick={normal_Schedule}
						className="w-full py-3 rounded-[36px] font-bold text-white flex items-center justify-center gap-2.5 transition-opacity hover:opacity-90 cursor-pointer border-0 outline-none"
						style={{
							background: theme.colors.primaryBrand,
							fontFamily: "inherit",
							fontSize: FONT.SECONDARY,
						}}
					>
						<PlusIcon />
						Add Schedule
					</button>
				</div>
			)}
		</div>
	);
};

export default SmartScheduleSection;
