import { useTheme } from "@innomate/theme";
import { BackArrow } from "@packages/shared/src/commonAssets";
import { isElectron } from "../../utils/layoutUtils";
import { FONT } from "../../config/fontConfig";

const ScreenHeader = ({ title, subtitle, onBack, children, rightSlot }) => {
	const { theme } = useTheme();
	const isDesktop = isElectron();
	return (
		<div className="w-full py-3 hidden xl:block">
			<div className="flex items-start justify-between gap-6">
				{/* Left Section */}
				<div className="flex items-start gap-3">
					{/* Back Button */}
					{isDesktop && (
						<button onClick={onBack} className="mt-1 p-1 rounded-lg cursor-pointer transition">
							<BackArrow />
						</button>
					)}

					{/* Title + Subtitle */}
					<div className="max-w-xl">
						<h1
							className="font-bold"
							style={{ color: theme.colors.text, fontSize: FONT.SCREENTITLE }}
						>
							{title}
						</h1>

						{subtitle && (
							<p
								className="font-normal"
								style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}
							>
								{subtitle}
							</p>
						)}
					</div>
				</div>

				{/* Right Section */}
				{rightSlot && <div className="flex items-center gap-3 shrink-0">{rightSlot}</div>}
			</div>
		</div>
	);
};

export default ScreenHeader;
