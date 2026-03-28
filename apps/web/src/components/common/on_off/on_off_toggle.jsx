const ToggleSwitch = ({ isOn, onToggle, loading }) => {
	return (
		<button
			onClick={() => !loading && onToggle()}
			disabled={loading}
			style={{
				width: 50,
				height: 28,
				borderRadius: 999,
				border: "none",
				cursor: loading ? "not-allowed" : "pointer",
				padding: 0,
				backgroundColor: isOn ? "rgba(201,163,95,1)" : "rgba(210,210,210,1)",
				position: "relative",
				transition: "background-color 0.2s ease",
				opacity: loading ? 0.6 : 1,
				flexShrink: 0,
			}}
		>
			{/* Thumb */}
			<span
				style={{
					position: "absolute",
					top: 3,
					left: isOn ? 25 : 3,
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
				{isOn && (
					<svg
						width="10"
						height="10"
						viewBox="0 0 24 24"
						fill="none"
						stroke="rgba(201,163,95,1)"
						strokeWidth="3"
						strokeLinecap="round"
					>
						<line x1="12" y1="2" x2="12" y2="12" />
						<path d="M6.7 6.7a8 8 0 1 0 10.6 0" />
					</svg>
				)}
			</span>
		</button>
	);
};

export default ToggleSwitch;
