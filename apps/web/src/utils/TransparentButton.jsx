import React, { useState, forwardRef, useImperativeHandle, useRef } from "react";

const TransparentButton = forwardRef(({ onClick, Icon, title, disabled = false }, ref) => {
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
			onClick={handleClick}
			onMouseDown={() => setPressed(true)}
			onMouseUp={() => setPressed(false)}
			onMouseLeave={() => setPressed(false)}
			className={`flex w-full items-center gap-2 px-5 py-2.5 rounded-[36px] text-sm justify-center font-semibold transition-all duration-150
				${shake ? "animate-shake" : ""}`}
			style={{
				border: "1.5px solid #c9a84c",
				color: "#c9a84c",
				background: pressed ? "rgba(201,168,76,0.08)" : "transparent",
				cursor: "pointer",
			}}
		>
			{Icon && <Icon />}
			{title}
		</button>
	);
});

export default TransparentButton;
