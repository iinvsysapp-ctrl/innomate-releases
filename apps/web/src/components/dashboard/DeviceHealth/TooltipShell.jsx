// components/dashboard/DeviceHealth/components/TooltipShell.jsx
const TooltipShell = ({ visible, palette, children }) => {
	if (!visible) return null;

	return (
		<div
			style={{
				position: "absolute",
				bottom: "calc(100% + 12px)",
				left: "50%",
				transform: "translateX(-50%)",
				zIndex: 100,
				width: 230,
				backgroundColor: palette.bg,
				border: `0.5px solid ${palette.border}`,
				borderRadius: 14,
				padding: "13px 14px",
				boxShadow: palette.shadow,
				pointerEvents: "none",
			}}
		>
			<div
				style={{
					position: "absolute",
					top: "100%",
					left: "50%",
					transform: "translateX(-50%)",
					width: 0,
					height: 0,
					borderLeft: "7px solid transparent",
					borderRight: "7px solid transparent",
					borderTop: `7px solid ${palette.caret}`,
				}}
			/>

			{children}
		</div>
	);
};

export default TooltipShell;
