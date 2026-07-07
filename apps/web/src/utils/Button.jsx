import { useTheme } from "@innomate/theme";
import { FONT } from "../config/fontConfig";
import { motion, AnimatePresence } from "framer-motion";
import { useRef } from "react";
import { elementProps } from "@packages/shared";

const Button = ({ title, disabled = false, onClick, Icon, className = "" }) => {
	const { theme } = useTheme();
	const debounceRef = useRef(null);
	const handleClick = (e) => {
		if (disabled) return;

		if (debounceRef.current) return;

		debounceRef.current = setTimeout(() => {
			debounceRef.current = null;
		}, 800);

		onClick?.(e);
	};

	return (
		<button
			{...elementProps("Button_Button")}
			type="button"
			disabled={disabled}
			onClick={handleClick}
			className={`flex w-full h-13 select-none items-center justify-center gap-2 px-8 py-2.5
            rounded-[36px] font-semibold whitespace-nowrap shrink-0 overflow-hidden relative
            ${!disabled ? "transition-all duration-150" : ""}
            ${className}`}
			style={{
				background: theme.colors.primaryBrand,
				color: theme.colors.textButton,
				fontSize: FONT.BASE,
				opacity: disabled ? 0.4 : 1,
				cursor: disabled ? "not-allowed" : "pointer",
				pointerEvents: disabled ? "none" : "auto",
			}}
		>
			{Icon && (
				<span className="flex items-center">
					<Icon />
				</span>
			)}

			<AnimatePresence mode="wait" initial={false}>
				<motion.span
					key={title}
					initial={{ opacity: 0, y: 8 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: -8 }}
					transition={{ duration: 0.2, ease: "easeInOut" }}
				>
					{title}
				</motion.span>
			</AnimatePresence>
		</button>
	);
};

export default Button;
