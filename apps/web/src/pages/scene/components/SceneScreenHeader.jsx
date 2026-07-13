import { elementProps } from "@packages/shared";
import ScreenHeader from "../../../components/common/ScreenHeader";
import ContextMenu from "../../../components/common/ContextMenu";
import useBreakpoint from "../../../hooks/useBreakpoint";

export const MOBILE_BREAKPOINT = 768;

/**
 * Header shared by the scene view and create/edit screens, built on the same
 * ScreenHeader used by the hierarchy screens. On desktop the action buttons
 * render inline; below MOBILE_BREAKPOINT they collapse into a kebab
 * ContextMenu (the primary action moves to a bottom bar owned by the screen).
 */
export default function SceneScreenHeader({
	title,
	onBack,
	actions,
	menuItems,
	onInfo,
	showDescription = true,
	theme,
}) {
	const width = useBreakpoint();
	const isMobile = width < MOBILE_BREAKPOINT;

	return (
		<div className="flex-shrink-0 pb-4">
			<ScreenHeader
				title={title}
				onBack={onBack}
				rightSlot={
					isMobile
						? menuItems?.length > 0 && <ContextMenu items={menuItems} title="Scene options" />
						: actions
				}
			/>
			{/* Description + info link — the scene view screen hides this to save space */}
			{showDescription && (
				<p className="text-sm ml-11 mt-1" style={{ color: theme.colors.textSecondary }}>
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
			)}
		</div>
	);
}
