// InfoButton.jsx
const InfoButton = ({ onClick, theme }) => {
	const isDark = theme.mode === "dark";
	return (
		<button
			type="button"
			onClick={onClick}
			aria-label="Show details"
			className="lg:hidden inline-flex items-center justify-center rounded-full flex-shrink-0"
			style={{
				width: 18,
				height: 18,
				padding: 0,
				background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
				border: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
				color: theme.colors.textSecondary,
				cursor: "pointer",
			}}
		>
			<svg
				width="10"
				height="10"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.4"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<circle cx="12" cy="12" r="10" />
				<line x1="12" y1="16" x2="12" y2="12" />
				<line x1="12" y1="8" x2="12.01" y2="8" />
			</svg>
		</button>
	);
};

export default InfoButton;
