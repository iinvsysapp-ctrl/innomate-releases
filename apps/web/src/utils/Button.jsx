import { useTheme } from "@innomate/theme";
import React from "react";

const Button = ({ text, onClick }) => {
	const { theme } = useTheme();
	return (
		<button
			className={`flex items-center gap-2 px-13 py-2.5 
	rounded-[36px] text-sm justify-center font-semibold 
	transition-all duration-150 whitespace-nowrap shrink-0
	`}
			style={{
				background: theme.colors.primary,
				color: theme.colors.textOnPrimary,
				cursor: "pointer",
			}}
			onClick={onClick}
		>
			{text}
		</button>
	);
};

export default Button;
