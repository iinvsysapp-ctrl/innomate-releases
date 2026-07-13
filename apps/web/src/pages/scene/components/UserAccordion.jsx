import { LocationIcon, elementProps, getColorFromUsername } from "@packages/shared";
import SwitchRow from "./SwitchRow";

/**
 * Locations grouped under one user — collapsible card, expanded by default.
 * Mirrors the mobile accordion in create_scene_screen / scene_Screen.
 */
export default function UserAccordion({
	group,
	expanded,
	onToggle,
	selections,
	readOnly = false,
	onToggleInclude,
	handleSelectionUpdate,
	handleSliderUpdate,
	theme,
}) {
	return (
		<div
			className="rounded-2xl mb-4 overflow-hidden"
			style={{ background: theme.colors.card1, boxShadow: "0 1px 10px rgba(0,0,0,0.06)" }}
		>
			{/* Accordion header — distinct background like the mobile user name box */}
			<button
				{...elementProps(`Scene_AccordionHeader_${group.username}`)}
				type="button"
				onClick={() => onToggle(group.username)}
				className="w-full flex items-center justify-between p-4 border-0 cursor-pointer"
				style={{ background: theme.colors.card2 }}
			>
				<div className="flex items-center gap-2.5">
					<div
						className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
						style={{ background: getColorFromUsername(group.username) }}
					>
						{group.username?.charAt(0)?.toUpperCase() || "U"}
					</div>
					<span className="text-sm font-semibold" style={{ color: theme.colors.textPrimary }}>
						{group.username}
					</span>
				</div>
				<svg
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					style={{
						transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
						transition: "transform 0.2s",
					}}
				>
					<path
						d="M6 9l6 6 6-6"
						stroke={theme.colors.textPrimary}
						strokeWidth="2"
						strokeLinecap="round"
					/>
				</svg>
			</button>

			{/* Accordion content */}
			{expanded && (
				<div className="px-5 pb-3">
					{group.items.map((location, locIndex) => (
						<div
							key={`${group.username}_${location.location_id}_${locIndex}`}
							{...elementProps(`Scene_RoomContainer_${location.location_id}`)}
							className="mb-4"
						>
							<div
								{...elementProps(`Scene_RoomBreadcrumb_${location.location_id}`)}
								className="text-sm py-3 font-bold flex items-center gap-1.5"
								style={{ color: theme.colors.textPrimary }}
							>
								<LocationIcon color={theme.colors.primaryBrand} size={15} />
								{location.location_path?.join(" > ")}
							</div>
							<div style={{ height: 1, width: "100%", background: theme.colors.divider1 }} />

							{(location.switches || []).map((sw, index) => (
								<SwitchRow
									key={`${location.location_id}_${sw.device_id}_${sw.switch_id}`}
									location={location}
									sw={sw}
									selection={
										selections?.[`${location.location_id}_${sw.device_id}_${sw.switch_id}`]
									}
									readOnly={readOnly}
									isLast={index === location.switches.length - 1}
									onToggleInclude={onToggleInclude}
									handleSelectionUpdate={handleSelectionUpdate}
									handleSliderUpdate={handleSliderUpdate}
									theme={theme}
								/>
							))}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
