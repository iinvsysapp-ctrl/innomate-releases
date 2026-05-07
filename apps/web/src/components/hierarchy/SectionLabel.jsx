import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { pluralise } from "@packages/shared/src/commonService/helper/uiUtils";
import { elementProps } from "@packages/shared";

const SectionLabel = ({ type, count }) => {
	const label = pluralise(type);
	const { theme } = useTheme();

	return (
		<div
          {...elementProps("SectionLabel_Container")} className="flex items-center gap-2 my-2.5 md:my-5 px-1">
			{/* left line */}
			<div className="flex-1" style={{ borderTop: `1px solid ${theme.colors.divider1}` }} />
			{/* pill */}
			<div
				className="flex items-center gap-1.5 w-38.75 justify-center px-2.5 py-1 rounded-full"
				style={{
					backgroundColor: type === "Devices" ? theme.colors.card2 : theme.colors.primaryLight,
				}}
			>
				<span
					className="font-semibold uppercase"
					style={{
						color: type === "Devices" ? theme.colors.textSecondary : theme.colors.primaryBrand,
						fontSize: FONT.SECONDARY,
					}}
				>
					{label}
				</span>
				{count > 0 && (
					<span className="flex items-center gap-1">
						<span
							className="inline-block rounded-full"
							style={{
								width: "3px",
								height: "3px",
								backgroundColor:
									type === "Devices" ? theme.colors.textSecondary : theme.colors.primaryBrand,
							}}
						/>
						<span
							className="font-semibold"
							style={{
								fontSize: FONT.SECONDARY,
								color: type === "Devices" ? theme.colors.textSecondary : theme.colors.primaryBrand,
							}}
						>
							{count}
						</span>
					</span>
				)}
			</div>
			{/* right line */}
			<div className="flex-1" style={{ borderTop: `1px solid ${theme.colors.divider1}` }} />
		</div>
	);
};

export default SectionLabel;
