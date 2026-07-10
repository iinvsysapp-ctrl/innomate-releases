import { elementProps } from "@packages/shared";

export default function ConfirmModal({
	title,
	message,
	onConfirm,
	onCancel,
	confirmLabel = "Confirm",
	danger = true,
	theme,
}) {
	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center"
			style={{ background: "rgba(0,0,0,0.4)" }}
		>
			<div
				className="rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 flex flex-col items-center gap-4"
				style={{ background: theme.colors.card1 }}
			>
				<div
					className="w-14 h-14 rounded-full flex items-center justify-center"
					style={{ background: danger ? "#FEE2E2" : theme.colors.primaryLight }}
				>
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none">
						<path
							d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
							stroke={danger ? theme.colors.red : theme.colors.primaryBrand}
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							d="M10 11v6M14 11v6"
							stroke={danger ? theme.colors.red : theme.colors.primaryBrand}
							strokeWidth="2"
							strokeLinecap="round"
						/>
					</svg>
				</div>
				<h3 className="text-xl font-bold" style={{ color: theme.colors.textPrimary }}>
					{title}
				</h3>
				<p
					className="text-sm text-center leading-relaxed"
					style={{ color: theme.colors.textSecondary }}
				>
					{message}
				</p>
				<button
					{...elementProps("SceneConfirm_Confirm_Button")}
					onClick={onConfirm}
					className="w-full py-3 rounded-full text-white font-semibold text-sm hover:opacity-90 transition-opacity"
					style={{
						background: danger ? theme.colors.red : theme.colors.primaryBrand,
						cursor: "pointer",
					}}
				>
					{confirmLabel}
				</button>
				<button
					{...elementProps("SceneConfirm_Cancel_Button")}
					onClick={onCancel}
					className="w-full py-3 rounded-full text-sm font-semibold border transition-colors"
					style={{
						color: theme.colors.textSecondary,
						cursor: "pointer",
						borderColor: theme.colors.divider1,
					}}
				>
					Cancel
				</button>
			</div>
		</div>
	);
}
