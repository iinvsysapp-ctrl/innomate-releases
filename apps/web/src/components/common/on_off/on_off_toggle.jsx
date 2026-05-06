import { elementProps } from "@packages/shared";

const ToggleSwitch = ({ isOn, onToggle, loading, connectivity, appSwitchLock }) => {
	console.error(connectivity, "connectivity");
	return (
		<button
			{...elementProps("ToggleSwitch_Button")}
			onClick={() => !loading && connectivity && onToggle()}
			disabled={loading || appSwitchLock}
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
				opacity: loading || appSwitchLock ? 0.6 : 1,
				flexShrink: 0,
			}}
		>
			{/* Thumb */}
			{!connectivity ? (
				<svg
					width="28"
					height="28"
					viewBox="0 0 30 30"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<rect x="0.625" y="0.625" width="28.75" height="28.75" rx="14.375" fill="white" />
					<rect
						x="0.625"
						y="0.625"
						width="28.75"
						height="28.75"
						rx="14.375"
						stroke="#FF0000"
						strokeWidth="1.25"
					/>
					<path
						d="M9.99951 10L20.0002 20.0007"
						stroke="#FF0000"
						strokeWidth="1.25"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M14.231 11.9232L15.3575 10.7966C16.4196 9.73446 18.1417 9.73446 19.2039 10.7966C20.2661 11.8588 20.2661 13.5809 19.2039 14.643L18.0774 15.7696"
						stroke="#FF0000"
						strokeWidth="1.25"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M15.7691 18.0769L14.6426 19.2035C13.5804 20.2657 11.8583 20.2657 10.7961 19.2035C9.73397 18.1414 9.73397 16.4192 10.7961 15.3571L11.9226 14.2305"
						stroke="#FF0000"
						strokeWidth="1.25"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M16.5386 13.4619L15 15.0005"
						stroke="#FF0000"
						strokeWidth="1.25"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
					<path
						d="M13 16.3846L13.3846 16"
						stroke="#FF0000"
						strokeWidth="1.25"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			) : (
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
			)}
		</button>
	);
};

export default ToggleSwitch;
