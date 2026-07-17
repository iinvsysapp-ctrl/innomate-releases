import { elementProps } from "@packages/shared";

/** Square include/exclude checkbox used on scene cards and switch rows */
export default function Checkbox({ checked, onChange, theme, elementId = "Scene_Checkbox" }) {
	return (
		<button
			{...elementProps(elementId)}
			type="button"
			onClick={(e) => {
				e.stopPropagation();
				onChange(!checked);
			}}
			className="w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
			style={
				checked
					? { background: theme.colors.primaryBrand, borderColor: theme.colors.primaryBrand }
					: { background: "transparent", borderColor: theme.colors.primaryBrand, opacity: 0.7 }
			}
		>
			{checked && (
				<svg width="11" height="11" viewBox="0 0 24 24" fill="none">
					<path d="M5 13l4 4L19 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
				</svg>
			)}
		</button>
	);
}
