import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const Toggle = ({ isOn, onToggle, brand }) => {
	const { theme } = useTheme();
	return (
		<button
			{...elementProps("Toggle_Button")}
			type="button"
			role="switch"
			aria-checked={isOn}
			onClick={() => onToggle?.(!isOn)}
			className="relative flex-shrink-0 w-14 h-7 rounded-full transition-colors duration-200 focus:outline-none cursor-pointer"
			style={{ backgroundColor: isOn ? theme.colors.primaryBrand : "#DADADA" }}
		>
			<span
				className="absolute top-[3px] bg-white rounded-full shadow-md transition-all duration-200"
				style={{ width: 22, height: 22, left: isOn ? "calc(100% - 25px)" : 3 }}
			/>
		</button>
	);
};

export default Toggle;
