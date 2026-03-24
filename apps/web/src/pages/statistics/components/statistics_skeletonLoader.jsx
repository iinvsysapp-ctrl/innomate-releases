import React from "react";

const SHIMMER = `
@keyframes shimmer {
  0% { background-position: -500px 0; }
  100% { background-position: 500px 0; }
}
`;

const Bone = ({ width = "100%", height = 16, radius = 8, style = {} }) => (
	<div
		style={{
			width,
			height,
			borderRadius: radius,
			background:
				"linear-gradient(90deg, var(--sk-base) 25%, var(--sk-shine) 50%, var(--sk-base) 75%)",
			backgroundSize: "500px 100%",
			animation: "shimmer 1.4s infinite linear",
			flexShrink: 0,
			...style,
		}}
	/>
);

const StatisticsSkeleton = ({ darkMode = false }) => {
	const vars = darkMode
		? {
				"--sk-base": "#2a2d31",
				"--sk-shine": "#35393e",
				"--sk-card": "#23262A",
				"--sk-border": "#35393e",
			}
		: {
				"--sk-base": "#ede8e0",
				"--sk-shine": "#f5f1eb",
				"--sk-card": "#ffffff",
				"--sk-border": "#ede8e0",
			};

	const pill = { borderRadius: 100 };

	return (
		<div style={{ minHeight: "100vh", background: darkMode ? "#1a1c1f" : "#f5f0e8", ...vars }}>
			<style>{SHIMMER}</style>

			{/* Header */}
			<header
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "flex-start",
					padding: "20px 24px",
					flexWrap: "wrap",
					gap: 12,
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
					<Bone width={120} height={22} />
					<Bone width={200} height={13} style={{ opacity: 0.6 }} />
				</div>
				<div style={{ display: "flex", gap: 8, marginTop: 4 }}>
					<Bone width={80} height={32} style={pill} />
					<Bone width={100} height={32} style={pill} />
				</div>
			</header>

			{/* Main */}
			<main style={{ padding: "0 24px 24px", display: "flex", flexDirection: "column", gap: 20 }}>
				{/* Tab pills */}
				<div style={{ display: "flex", gap: 8 }}>
					<Bone width={110} height={36} style={pill} />
					<Bone width={110} height={36} style={pill} />
				</div>

				{/* Layout */}
				<div style={{ display: "flex", gap: 16, alignItems: "flex-start" }} className="sk-layout">
					{/* Left panel */}
					<div
						style={{ width: 280, flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}
						className="sk-left"
					>
						<Bone height={120} radius={12} />
						<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
							{[90, 78, 84, 96].map((w, i) => (
								<Bone key={i} width={w} height={28} style={pill} />
							))}
						</div>
					</div>

					{/* Chart panel */}
					<div
						style={{
							flex: 1,
							minWidth: 0,
							background: "var(--sk-card)",
							border: "1px solid var(--sk-border)",
							borderRadius: 12,
							padding: 20,
							display: "flex",
							flexDirection: "column",
							gap: 12,
						}}
					>
						<Bone width={160} height={18} />
						<Bone width={90} height={12} style={{ opacity: 0.6 }} />

						{/* Bars */}
						<div
							style={{
								display: "flex",
								alignItems: "flex-end",
								gap: 14,
								height: 160,
								marginTop: 8,
								paddingBottom: 16,
								borderBottom: `1px solid var(--sk-border)`,
							}}
						>
							{[45, 0, 78, 55, 0, 30, 0].map((pct, i) => (
								<div key={i} style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>
									{pct > 0 && (
										<Bone width="100%" height={`${pct}%`} radius={6} style={{ minHeight: 8 }} />
									)}
								</div>
							))}
						</div>

						{/* X-axis labels */}
						<div style={{ display: "flex", gap: 14 }}>
							{[true, false, true, true, false, true, false].map((show, i) => (
								<div key={i} style={{ flex: 1 }}>
									{show && <Bone height={10} radius={4} />}
								</div>
							))}
						</div>
					</div>
				</div>
			</main>

			<style>{`
        @media (max-width: 768px) {
          .sk-layout { flex-direction: column !important; }
          .sk-left { width: 100% !important; }
        }
      `}</style>
		</div>
	);
};

export default StatisticsSkeleton;
