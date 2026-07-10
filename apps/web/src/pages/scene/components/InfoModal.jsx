import { elementProps, useTheme } from "@packages/shared";
import { SCENE_LIMIT } from "../../../constant";

const XIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 16, height: 16 }}
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

const BULLETS = [
	`Users can create up to ${SCENE_LIMIT} scenes per account.`,
	"Scenes are one-time triggers (not continuous modes) and do not maintain an end state.",
	"While triggering a scene, if some devices are not connected, offline, or powered off, those devices will be skipped for that scene action.",
	"While triggering a scene, it will override the running schedule and existing ON/OFF state.",
];

export default function InfoModal({ visible, onClose }) {
	const { theme } = useTheme();
	if (!visible) return null;
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4"
			style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
		>
			<div
				className="w-full"
				style={{ backgroundColor: theme.colors.card2, borderRadius: 20, padding: 24, maxWidth: 380 }}
			>
				<div className="flex items-center justify-between mb-4">
					<span style={{ fontWeight: 700, fontSize: 15, color: theme.colors.textPrimary }}>
						Scene Info
					</span>
					<button
						{...elementProps("SceneInfo_Close_Button")}
						onClick={onClose}
						style={{
							background: "none",
							border: "none",
							cursor: "pointer",
							color: theme.colors.textSecondary,
						}}
					>
						<XIcon />
					</button>
				</div>
				<div className="flex flex-col gap-3">
					{BULLETS.map((b, i) => (
						<div key={i} className="flex gap-2.5 items-start">
							<span
								style={{
									marginTop: 5,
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
					{...elementProps("SceneInfo_Ok_Button")}
					onClick={onClose}
					style={{
						marginTop: 20,
						width: "100%",
						padding: "11px 0",
						borderRadius: 12,
						backgroundColor: theme.colors.primaryBrand,
						color: "#fff",
						fontWeight: 600,
						fontSize: 14,
						border: "none",
						cursor: "pointer",
					}}
				>
					Ok
				</button>
			</div>
		</div>
	);
}
