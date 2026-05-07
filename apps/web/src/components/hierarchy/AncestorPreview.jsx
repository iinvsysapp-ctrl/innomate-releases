import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { elementProps } from "@packages/shared";

const DEPTH_COLORS = ["#C9A35F", "#B8956B", "#A08070", "#8A7878"];

// Row inner height (the div with height set)
const ROW_INNER_H = 38;
// mb-1 = 4px gap after each row
const ROW_GAP = 4;
// Full slot height per row (used for Y position math)
export const ANCESTOR_ROW_H = ROW_INNER_H + ROW_GAP; // 42px
// Bar centre Y within each slot = top of slot + half of inner height
export const ANCESTOR_BAR_Y_OFFSET = ROW_INNER_H / 2; // 19px from slot top
export const ANCESTOR_INDENT = 20;
// px-3 = 12px left padding, bar is 3px wide so centre = 12 + 1.5 = 13.5
export const ANCESTOR_BAR_CX = 13.5;

export default function AncestorPreview({ ancestorChain }) {
	const { theme } = useTheme();
	if (!ancestorChain?.length) return null;

	return (
		<div
          {...elementProps("AncestorPreview_Container")}>
			{ancestorChain.map((ancestor, i) => {
				const accentColor = DEPTH_COLORS[i % DEPTH_COLORS.length];
				return (
					<div key={i} style={{ marginLeft: i * ANCESTOR_INDENT, position: "relative", zIndex: 1 }}>
						<div
							className="flex items-center gap-2 rounded-2xl px-3 mb-1"
							style={{
								backgroundColor: theme.colors.background,
								opacity: 0.5,
								height: ROW_INNER_H,
							}}
						>
							<div
								className="shrink-0 rounded-full"
								style={{ width: 3, height: 22, backgroundColor: accentColor }}
							/>
							<span
								className="shrink-0 font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
								style={{ backgroundColor: accentColor + "22", color: accentColor, fontSize: 10 }}
							>
								{ancestor.type}
							</span>
							<span
								className="font-medium truncate"
								style={{ color: theme.colors.textSecondary, fontSize: FONT.BODY }}
							>
								{ancestor.name}
							</span>
						</div>
					</div>
				);
			})}
		</div>
	);
}
