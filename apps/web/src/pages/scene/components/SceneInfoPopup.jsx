import { elementProps, useTheme } from "@packages/shared";
import { SCENE_LIMIT } from "../../../constant";

/**
 * Scene Info content rendered through DialogService (model 7) — unified with
 * the mobile scene_info_popup.
 */
export default function SceneInfoPopup({ title = "Scene Info", onClose }) {
	const { theme } = useTheme();
	const bullets = [
		`Users can create up to ${SCENE_LIMIT} scenes per account.`,
		"Scenes are one-time triggers (not continuous modes) and do not maintain an end state.",
		"While triggering a scene, if some devices are not connected, offline, or powered off, those devices will be skipped for that scene action.",
		"While triggering a scene, it will override the running schedule and existing ON/OFF state.",
	];

	return (
		<div {...elementProps("SceneInfoPopup_Container")} className="flex flex-col">
			<h3
				className="text-center text-base font-bold mb-4"
				style={{ color: theme.colors.textPrimary }}
			>
				{title}
			</h3>
			<div className="flex flex-col gap-3 mb-6">
				{bullets.map((b, i) => (
					<div key={i} className="flex gap-2.5 items-start">
						<span
							style={{
								marginTop: 6,
								width: 6,
								height: 6,
								borderRadius: "50%",
								backgroundColor: "#797979",
								flexShrink: 0,
								display: "inline-block",
							}}
						/>
						<span style={{ fontSize: 13, color: theme.colors.textSecondary, lineHeight: 1.55 }}>
							{b}
						</span>
					</div>
				))}
			</div>
			<button
				{...elementProps("SceneInfoPopup_Ok_Button")}
				onClick={onClose}
				className="w-full py-3 rounded-full text-white font-semibold text-sm hover:opacity-90 transition-opacity"
				style={{ background: theme.colors.primaryBrand, cursor: "pointer" }}
			>
				Ok
			</button>
		</div>
	);
}
