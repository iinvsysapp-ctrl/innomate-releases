import { elementProps } from "@packages/shared";

const ToggleSwitch = ({ isOn, onToggle, loading, connectivity, appSwitchLock, theme }) => {
	console.error(connectivity, "connectivity");
	const onColor = theme.colors.primaryBrand ?? "rgba(201,163,95,1)";
	const offColor = theme.colors.card3 ?? "rgba(210,210,210,1)";
	const trackColor = isOn ? onColor : offColor;
	return (
		<button
			{...elementProps("ToggleSwitch_Button")}
			onClick={() => !loading && connectivity && onToggle()}
			disabled={loading || appSwitchLock}
			style={{
				width: 62,
				height: 28,
				borderRadius: 999,
				border: "none",
				cursor: loading ? "not-allowed" : "pointer",
				padding: 0,
				backgroundColor: trackColor,
				position: "relative",
				transition: "background-color 0.2s ease",
				opacity: loading || appSwitchLock ? 0.6 : 1,
				flexShrink: 0,
			}}
		>
			{/* ON / OFF text */}
			{connectivity && (
				<span
					style={{
						position: "absolute",
						top: "50%",
						transform: "translateY(-50%)",
						left: isOn ? 8 : "auto",
						right: isOn ? "auto" : 8,
						color: "white",
						fontSize: 11,
						fontWeight: 600,
						fontFamily: "inherit",
						letterSpacing: 0.3,
						userSelect: "none",
						pointerEvents: "none",
					}}
				>
					{isOn ? "ON" : "OFF"}
				</span>
			)}

			{/* Thumb */}

			<span
				style={{
					position: "absolute",
					top: 3,
					left: isOn ? 37 : 3,
					width: 22,
					height: 22,
					borderRadius: "50%",
					backgroundColor: "white",
					boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
					transition: "left 0.2s ease",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{/* Power icon inside thumb — only visible when ON */}
				<svg
					width="12"
					height="12"
					viewBox="0 0 24 24"
					fill="none"
					stroke={trackColor}
					strokeWidth="3"
					strokeLinecap="round"
				>
					<line x1="12" y1="2" x2="12" y2="12" />
					<path d="M6.7 6.7a8 8 0 1 0 10.6 0" />
				</svg>
			</span>
		</button>
	);
};

export default ToggleSwitch;
