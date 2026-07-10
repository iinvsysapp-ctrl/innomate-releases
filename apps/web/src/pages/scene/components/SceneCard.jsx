import { elementProps } from "@packages/shared";
import SceneBadge from "./SceneBadge";
import Checkbox from "./Checkbox";

/** Card on the scene list grid — supports normal mode and delete (select) mode */
export default function SceneCard({
	scene,
	deleteMode,
	selected,
	onOpen,
	onToggleSelect,
	onTrigger,
	isTriggering,
	theme,
}) {
	return (
		<div
			onClick={() => {
				if (deleteMode) onToggleSelect(scene._id);
				else onOpen(scene);
			}}
			className="rounded-2xl px-3 py-5 cursor-pointer relative transition-all"
			style={{
				border: selected ? `2px solid ${theme.colors.primaryBrand}` : "2px solid transparent",
				background: theme.colors.card1,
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
				{!deleteMode && (
					<svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
						<path
							d="M9 18l6-6-6-6"
							stroke={theme.colors.textSecondary}
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</svg>
				)}
			</div>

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
				{isTriggering ? (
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
				)}
			</button>
		</div>
	);
}
