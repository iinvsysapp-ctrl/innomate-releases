import React, { useState, forwardRef, useImperativeHandle, useRef } from "react";
import { FONT } from "../config/fontConfig";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const TransparentButton = forwardRef(
	({ onClick, Icon, title, disabled = false, color }, ref) => {
		const { theme } = useTheme();
		const [shake, setShake] = useState(false);
		const [pressed, setPressed] = useState(false);
		const timeoutRef = useRef(null);

		// 👇 expose shake method to parent
		useImperativeHandle(ref, () => ({
			shake: triggerShake,
		}));

		const triggerShake = () => {
			setShake(true);
			clearTimeout(timeoutRef.current);
			timeoutRef.current = setTimeout(() => setShake(false), 400);
		};

		const handleClick = () => {
			if (disabled) {
				triggerShake();
				return;
			}
			onClick && onClick();
		};

		return (
			<button
				{...elementProps("TransparentButton_Button")}
				onClick={handleClick}
				onMouseDown={() => setPressed(true)}
				onMouseUp={() => setPressed(false)}
				onMouseLeave={() => setPressed(false)}
				className={`flex w-full h-13 items-center gap-2 px-8 py-2.5 rounded-[36px] text-sm justify-center font-semibold transition-all duration-150
				${shake ? "animate-shake" : ""}`}
				style={{
					border: `1.5px solid ${color || theme.colors.primaryBrand}`,
					color: color || theme.colors.primaryBrand,
					fontSize: FONT.BASE,
					background: pressed ? "rgba(201,168,76,0.08)" : "transparent",
					cursor: "pointer",
					opacity: disabled ? 0.4 : 1,
				}}
			>
				{Icon && <Icon />}
				{title}
			</button>
		);
	},
);

export default TransparentButton;
