import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const Toggle = ({ active, onChange, size = "md", disabled = false }) => {
	const { theme } = useTheme();
	const lg = size === "md";
	return (
		<button
			{...elementProps("Toggle_Button")}
			type="button"
			onClick={() => !disabled && onChange?.(!active)}
			className="relative flex items-center shrink-0 rounded-full border-0 outline-none transition-colors duration-200"
			style={{
				width: lg ? 56 : 42,
				height: lg ? 30 : 24,
				backgroundColor: active ? theme.colors.primaryBrand : "#DADADA",
				opacity: disabled ? 0.5 : 1,
				cursor: disabled ? "not-allowed" : "pointer",
				padding: 0,
			}}
		>
			<span
				className="absolute bg-white rounded-full shadow-md"
				style={{
					width: lg ? 24 : 18,
					height: lg ? 24 : 18,
					top: 3,
					left: active ? (lg ? "calc(100% - 27px)" : "calc(100% - 21px)") : 3,
					transition: "left 0.2s",
				}}
			/>
		</button>
	);
};

export default Toggle;
