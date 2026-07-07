import { useState } from "react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const LinkButton = ({ children, onClick, className = "" }) => {
	const { theme } = useTheme();
	const [hover, setHover] = useState(false);

	return (
		<button
			{...elementProps("LinkButton_Button")}
			type="button"
			onClick={onClick}
			onMouseEnter={() => setHover(true)}
			onMouseLeave={() => setHover(false)}
			className={`text-sm underline underline-offset-4 transition-colors cursor-pointer ${className}`}
			style={{
				color: hover ? theme.colors.primaryBrand : theme.colors.textSecondary,
			}}
		>
			{children}
		</button>
	);
};

export default LinkButton;
