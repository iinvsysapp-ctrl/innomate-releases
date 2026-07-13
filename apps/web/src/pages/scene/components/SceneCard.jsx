import { elementProps } from "@packages/shared";
import SceneBadge from "./SceneBadge";
import Checkbox from "./Checkbox";

const Chevron = ({ theme }) => (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
		<path
			d="M9 18l6-6-6-6"
			stroke={theme.colors.textSecondary}
			strokeWidth="2"
			strokeLinecap="round"
		/>
	</svg>
);

const StartLabel = ({ isTriggering }) =>
	isTriggering ? (
		<span className="inline-flex items-center gap-2">
			<svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
				<circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.35" />
				<path
					d="M22 12a10 10 0 0 1-10 10"
					stroke="currentColor"
					strokeWidth="3"
					strokeLinecap="round"
				/>
			</svg>
			Starting...
		</span>
	) : (
		"Let's Start"
	);

/**
 * Card on the scene list — grid tile on desktop, or a full-width row
 * (`compact`) matching the mobile app's scene list on tablet/mobile widths.
 * Supports normal mode and delete (select) mode.
 */
export default function SceneCard({
	scene,
	compact = false,
	deleteMode,
	selected,
	onOpen,
	onToggleSelect,
	onTrigger,
	isTriggering,
	theme,
}) {
	const handleCardClick = () => {
		if (deleteMode) onToggleSelect(scene._id);
		else onOpen(scene);
	};

	if (compact) {
		return (
			<div
				onClick={handleCardClick}
				className="rounded-xl p-4 mb-2 cursor-pointer flex items-center justify-between gap-3 transition-all"
				style={{
					background: selected ? theme.colors.primaryBrand + "26" : theme.colors.card1,
					boxShadow: "0 2px 8px rgba(201,169,122,0.13)",
				}}
				{...elementProps(`SceneCard_${scene._id}`)}
			>
				<div
					className="flex-1 min-w-0 font-bold text-sm truncate"
					style={{ color: theme.colors.textPrimary }}
				>
					{scene.scene_name}
				</div>
				<div className="flex items-center gap-3 flex-shrink-0">
					{deleteMode ? (
						<Checkbox
							checked={selected}
							onChange={() => onToggleSelect(scene._id)}
							theme={theme}
							elementId={`SceneCard_Select_${scene._id}`}
						/>
					) : (
						<button
							{...elementProps(`SceneCard_Start_${scene._id}`)}
							className="px-4 py-2 rounded-full text-white text-xs font-semibold min-w-[90px] hover:opacity-90 transition-opacity disabled:opacity-70"
							style={{
								background: theme.colors.primaryBrand,
								cursor: isTriggering ? "not-allowed" : "pointer",
							}}
							onClick={(e) => {
								e.stopPropagation();
								onTrigger(scene._id);
							}}
							disabled={isTriggering}
						>
							<StartLabel isTriggering={isTriggering} />
						</button>
					)}
					<Chevron theme={theme} />
				</div>
			</div>
		);
	}

	return (
		<div
			onClick={handleCardClick}
			className="rounded-2xl px-3 py-5 cursor-pointer relative transition-all"
			style={{
				background: selected ? theme.colors.primaryBrand + "26" : theme.colors.card1,
			}}
			{...elementProps(`SceneCard_${scene._id}`)}
		>
			{deleteMode && (
				<div className="absolute top-3.5 right-3.5 z-10">
					<Checkbox
						checked={selected}
						onChange={() => onToggleSelect(scene._id)}
						theme={theme}
						elementId={`SceneCard_Select_${scene._id}`}
					/>
				</div>
			)}

			<div className="flex items-center gap-3 mb-5">
				<SceneBadge name={scene.scene_name} size="md" theme={theme} />
				<div className="flex-1 min-w-0">
					<div className="font-semibold text-sm truncate" style={{ color: theme.colors.textPrimary }}>
						{scene.scene_name}
					</div>
				</div>
				{!deleteMode && <Chevron theme={theme} />}
			</div>

			{!deleteMode && (
				<button
					{...elementProps(`SceneCard_Start_${scene._id}`)}
					className="w-full py-2.5 mt-3 mb-4 rounded-full text-white text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-70"
					style={{
						background: theme.colors.primaryBrand,
						cursor: isTriggering ? "not-allowed" : "pointer",
					}}
					onClick={(e) => {
						e.stopPropagation();
						onTrigger(scene._id);
					}}
					disabled={isTriggering}
				>
					<StartLabel isTriggering={isTriggering} />
				</button>
			)}
		</div>
	);
}
