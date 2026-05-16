import { capitalizeFirstLetter, CommonText } from "@packages/shared";
import { FONT } from "../../config/fontConfig";
import { elementProps } from "@packages/shared";

const HeaderSection = ({ name, theme }) => {
	return (
		<div {...elementProps("HeaderSection_Container")} className="mb-4">
			<h2 className="text-[36px] font-semibold" style={{ color: theme.colors.text }}>
				{name ? capitalizeFirstLetter(name) : "User"}
			</h2>
			<p
				className="font-semibold"
				style={{ color: theme.colors.textSecondary, fontSize: FONT.LARGE }}
			>
				Welcome to your {CommonText.SmartEco}
			</p>
		</div>
	);
};

export default HeaderSection;
