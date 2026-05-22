// import { useTheme } from "@innomate/theme";
// import { useState } from "react";
// import { elementProps } from "@packages/shared";

// const SingleButton = ({ text, onClick, variant = "primary" }) => {
// 	const { theme } = useTheme();
// 	const [isHover, setIsHover] = useState(false);

// 	const styles = {
// 		primary: {
// 			background: isHover
// 				? theme.colors.primaryHover || theme.colors.primaryBrand
// 				: theme.colors.primaryBrand,
// 			color: "#fff",
// 			border: "none",
// 		},
// 		danger: {
// 			background: isHover ? "#B91C1C" : "#DC2626",
// 			color: "#fff",
// 			border: "none",
// 		},
// 		outline: {
// 			background: isHover ? theme.colors.hoverBg || "#f5f5f5" : "transparent",
// 			color: theme.colors.text,
// 			border: `1px solid ${theme.colors.border}`,
// 		},
// 	};

// 	const style = styles[variant];

// 	return (
// 		<div {...elementProps("SingleButton_Container")} className="flex flex-1 items-center justify-center">
// 			<button
// 				{...elementProps("SingleButton_Button")}
// 				onClick={onClick}
// 				style={style}
// 				onMouseEnter={() => setIsHover(true)}
// 				onMouseLeave={() => setIsHover(false)}
// 				className="text-[15px] font-semibold cursor-pointer transition-all duration-200 rounded-[36px] w-full h-full px-4 py-2"
// 			>
// 				{text}
// 			</button>
// 		</div>
// 	);
// };

// export default SingleButton;
