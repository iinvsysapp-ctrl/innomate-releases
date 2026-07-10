import { ArrowIcon, elementProps } from "@packages/shared";
import { FONT } from "../../../config/fontConfig";

/**
 * Sticky header shared by the scene view and create/edit screens:
 * back button + title + action buttons, with the description/info line below.
 */
export default function SceneScreenHeader({ title, onBack, actions, onInfo, theme }) {
	return (
		<div className="flex-shrink-0 pb-4 border-b" style={{ borderColor: theme.colors.divider1 }}>
			<div className="flex items-center justify-between mb-1">
				<div className="flex items-center gap-3">
					<button
						{...elementProps("Scene_Back_Button")}
						onClick={onBack}
						className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
						style={{ backgroundColor: theme.colors.card1 }}
					>
						<ArrowIcon height={12} color={theme.colors.textPrimary} />
					</button>
					<h1
						className="font-bold leading-tight"
						style={{ color: theme.colors.text, fontSize: FONT.SCREENTITLE, margin: 0 }}
					>
						{title}
					</h1>
				</div>
				<div className="flex items-center gap-3">{actions}</div>
			</div>
			<p className="text-sm ml-11" style={{ color: theme.colors.textSecondary }}>
				Easily control multiple devices at once using a single ON/OFF action.{" "}
				<span
					{...elementProps("Scene_InfoLink")}
					className="underline cursor-pointer"
					style={{ color: theme.colors.primaryBrand }}
					onClick={onInfo}
				>
					Click here for more info
				</span>
			</p>
		</div>
	);
}
