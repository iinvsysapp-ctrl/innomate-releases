import { useTheme } from "@innomate/theme";
import { ArrowIcon, BackArrow } from "@packages/shared/";
import { isElectron } from "../../utils/layoutUtils";
import { FONT } from "../../config/fontConfig";

const ScreenHeader = ({ title, subtitle, onBack, children, rightSlot }) => {
	const { theme } = useTheme();
	const isDesktop = isElectron();
	return (
		<div className="w-full ">
			<div className="flex items-start justify-between">
				{/* Left Section */}
				<div className="flex items-start gap-3">
					{/* Back Button */}

					{/* Title + Subtitle */}
					<div className="max-w-xl ">
						<div className="flex items-center gap-1">
							<div className="">
								{isDesktop && (
									<button onClick={onBack} className=" rounded-lg cursor-pointer transition">
										<ArrowIcon height={FONT.SECONDARY} />
									</button>
								)}
							</div>
							<div className="">
								<h1
									className="font-bold"
									style={{ color: theme.colors.text, fontSize: FONT.SCREENTITLE }}
								>
									{title}
								</h1>
							</div>
						</div>

						{subtitle && (
							<p
								className="font-normal hidden md:block pl-3 "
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
