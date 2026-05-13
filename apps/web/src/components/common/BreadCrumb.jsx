import { useTheme } from "@innomate/theme";
import ArrowIcon from "@packages/shared/src/commonAssets/icons/ArrowIcon";
import { elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const Breadcrumb = ({ items, onNavigate }) => {
	const { theme } = useTheme();

	return (
		<div {...elementProps("Breadcrumb_Container")} className="flex items-center flex-wrap gap-0.5 mt-1.5">
			{items.map((item, i) => {
				const isLast = i === items.length - 1;

				return (
					<span
						key={item.id}
						className="flex items-center gap-0.5"
						style={{ fontSize: FONT.SECONDARY }}
					>
						{isLast ? (
							<span className="font-semibold" style={{ color: theme.colors.primaryBrand }}>
								{item.name}
							</span>
						) : (
							<>
								<button
									{...elementProps("Breadcrumb_NavButton")}
									onClick={() => onNavigate(item.id)}
									className="transition-colors hover:underline underline-offset-2"
									style={{ color: theme.colors.textSecondary }}
									onMouseEnter={(e) => (e.currentTarget.style.color = theme.colors.primaryBrand)}
									onMouseLeave={(e) => (e.currentTarget.style.color = theme.colors.textSecondary)}
								>
									{item.name}
								</button>

								<span className="text-stone-300 mx-0.5">
									<ArrowIcon
										direction="right"
										height={8}
										width={6}
										color={theme.colors.textSecondary}
									/>
								</span>
							</>
						)}
					</span>
				);
			})}
		</div>
	);
};

export default Breadcrumb;
