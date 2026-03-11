import { useTheme } from "@innomate/theme";
import { FONT } from "../config/fontConfig";

const Button = ({ title, onClick, Icon }) => {
	const { theme } = useTheme();

	return (
		<button
			className={`flex w-full h-13 items-center gap-2 px-8 py-2.5 
			rounded-[36px] justify-center font-semibold 
			transition-all duration-150 whitespace-nowrap shrink-0`}
			style={{
				background: theme.colors.primary,
				color: theme.colors.textOnPrimary,
				fontSize: FONT.BASE,
				cursor: "pointer",
			}}
			onClick={onClick}
		>
			{Icon && <Icon />}
			{title}
		</button>
	);
};

export default Button;
