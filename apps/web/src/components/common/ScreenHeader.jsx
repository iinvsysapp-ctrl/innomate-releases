import { useTheme } from "@innomate/theme";
import { ArrowIcon, BackArrow } from "@packages/shared/";
import { isElectron } from "../../utils/layoutUtils";
import { FONT } from "../../config/fontConfig";

const ScreenHeader = ({ title, subtitle, onBack, rightSlot }) => {
	const { theme } = useTheme();
	const isDesktop = isElectron();
	const navigateBack = () => {
		if (onBack) onBack();
		else window.history.back();
	};
	return (
		<div className="w-full ">
			<div className="flex items-start justify-between">
				{/* Left Section */}
				<div className="flex items-start gap-3">
					{/* Title + Subtitle */}
					<div className="max-w-xl">
						<div className="flex items-start gap-4 ">
							{/* Icon */}
							{isDesktop && (
								<button
									onClick={navigateBack}
									className="flex justify-center items-center h-8 w-8 rounded-full shrink-0 cursor-pointer hover:opacity-70 transition-opacity"
									style={{
										backgroundColor: theme.colors.card1,
										border: `1px solid ${theme.colors.divider1}`,
									}}
								>
									<ArrowIcon height={12} color={theme.colors.text} />
								</button>
							)}
							{/* Title + Subtitle aligned */}
							<div className="flex flex-col items-start">
								<h1
									className="font-bold leading-tight"
									style={{
										color: theme.colors.text,
										fontSize: FONT.SCREENTITLE,
										margin: 0,
									}}
								>
									{title}
								</h1>

								{subtitle && (
									<p
										className="font-normal hidden md:block "
										style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY, margin: 0 }}
									>
										{subtitle}
									</p>
								)}
							</div>
						</div>
					</div>
				</div>

				{/* Right Section */}
				{rightSlot && <div className="flex items-center gap-3 shrink-0">{rightSlot}</div>}
			</div>
		</div>
	);
};

export default ScreenHeader;
