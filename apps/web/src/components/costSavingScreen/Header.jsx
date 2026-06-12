// ─── Header Component ─────────────────────────────────────────────────────────
const Header = ({ darkMode, onToggleDark, t }) => {
	return (
		<div
			style={{
				background: t.secondary,
				borderBottom: `0.5px solid ${t.divider1}`,
				padding: "12px 20px",
				display: "flex",
				flexDirection: "column",
				gap: 8,
				flexShrink: 0,
			}}
		>
			{/* Title row */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<div style={{ fontSize: 20, fontWeight: 900, color: t.textPrimary, letterSpacing: -0.4 }}>
					Cost Savings
				</div>
				<button
					style={{
						background: t.primaryBrand,
						color: "#fff",
						border: "none",
						borderRadius: 20,
						padding: "6px 16px",
						fontSize: 12,
						fontWeight: 700,
						cursor: "pointer",
					}}
				>
					Configure
				</button>
			</div>
		</div>
	);
};
export default Header;
