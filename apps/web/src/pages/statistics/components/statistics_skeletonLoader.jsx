import React from "react";
import { elementProps } from "@packages/shared";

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
				"--sk-bg": "#1a1c1f",
				"--sk-sidebar": "#1f2124",
				"--sk-topbar": "#1f2124",
			}
		: {
				"--sk-base": "#ddd8ce",
				"--sk-shine": "#eae5dd",
				"--sk-card": "#ffffff",
				"--sk-border": "#e8e3da",
				"--sk-bg": "#f0ebe2",
				"--sk-sidebar": "#ffffff",
				"--sk-topbar": "#ffffff",
			};

	const pill = { borderRadius: 100 };

	return (
		<div
          {...elementProps("statistics_skeletonLoader_Container")}
			style={{
				minHeight: "100vh",
				display: "flex",
				flexDirection: "column",
				// background: "var(--sk-bg)",
				...vars,
			}}
		>
			<style>{SHIMMER}</style>
			<style>{`
        .sk-shell { display: flex; flex: 1; overflow: hidden; }

        /* Sidebar */
        .sk-sidebar {
          width: 210px;
          flex-shrink: 0;
          background: var(--sk-sidebar);
          border-right: 1px solid var(--sk-border);
          display: flex;
          flex-direction: column;
          padding: 20px 16px;
          gap: 28px;
        }

        /* Content */
        .sk-content {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* Stats layout */
        .sk-stats-layout {
          display: flex;
          gap: 16px;
          align-items: flex-start;
        }
        .sk-left-panel {
          width: 300px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        /* ── Responsive breakpoints ── */

        /* Tablet: hide sidebar, stack stats */
        @media (max-width: 900px) {
          .sk-sidebar { display: none; }
          .sk-stats-layout { flex-direction: column; }
          .sk-left-panel { width: 100%; }
        }

        /* Mobile: compress topbar, tighten padding */
        @media (max-width: 600px) {
          .sk-topbar-inner { padding: 10px 14px !important; }
          .sk-page-header  { padding: 14px 14px 0 !important; }
          .sk-page-body    { padding: 12px 14px 20px !important; }
          .sk-filter-btn   { display: none !important; }
        }
      `}</style>

			{/* ── Top bar ── */}
			<header
				className="sk-topbar-inner"
				style={{
					// background: "var(--sk-topbar)",
					// borderBottom: "1px solid var(--sk-border)",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "30px 24px",
					gap: 12,
					flexShrink: 0,
				}}
			>
				{/* Logo area (mirrors sidebar brand) */}
				<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
					<Bone width={32} height={32} radius={8} />
					<div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
						<Bone width={150} height={13} />
						<Bone width={250} height={15} style={{ opacity: 0.5 }} />
					</div>
				</div>

				{/* Right: bell + avatar */}
				{/* <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
					<Bone width={150} height={40} style={pill} />
					<Bone width={150} height={40} style={pill} />
				</div> */}
			</header>

			<div className="sk-shell">
				{/* ── Main content ── */}
				<main className="sk-content">
					{/* Page body */}
					<div
						className="sk-page-body"
						style={{ padding: "16px 24px 24px", display: "flex", flexDirection: "column", gap: 16 }}
					>
						{/* Stats layout */}
						<div className="sk-stats-layout">
							{/* ── Left panel ── */}
							<div className="sk-left-panel">
								{/* Tab pills */}
								<div style={{ display: "flex", gap: 8 }}>
									<Bone width={145} height={40} style={pill} />
									<Bone width={145} height={40} style={pill} />
								</div>
								{/* Summary card */}
								<div
									style={{
										background: "var(--sk-card)",
										border: "1px solid var(--sk-border)",
										borderRadius: 14,
										padding: "16px 18px",
										display: "flex",
										flexDirection: "column",
										gap: 14,
									}}
								>
									{/* This Month + Change */}
									<div
										style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
									>
										<Bone width={90} height={13} />
										<Bone width={50} height={13} />
									</div>
									{/* Icon + label */}
									<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
										<Bone width={18} height={18} radius={4} />
										<Bone width={90} height={13} />
										<Bone width={16} height={16} radius={50} style={{ marginLeft: "auto" }} />
									</div>
									{/* Big value */}
									<Bone width={140} height={38} radius={8} />
									{/* Tap to refresh */}
									<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
										<Bone width={80} height={12} style={{ opacity: 0.5 }} />
									</div>
								</div>

								{/* Date range label */}
								<Bone width={90} height={11} radius={4} style={{ opacity: 0.5, marginLeft: 2 }} />

								{/* Date range rows */}
								{[true, false, false, false].map((active, i) => (
									<div
										key={i}
										style={{
											borderRadius: 100,
											padding: "14px 18px",
											background: active ? "var(--sk-base)" : "var(--sk-card)",
											border: active ? "none" : "1px solid var(--sk-border)",
											display: "flex",
											justifyContent: "center",
										}}
									>
										<Bone
											width={active ? "55%" : "50%"}
											height={13}
											radius={6}
											style={{ opacity: active ? 1 : 0.6 }}
										/>
									</div>
								))}
							</div>

							{/* ── Chart panel ── */}
							<div
								style={{
									flex: 1,
									minWidth: 0,
									background: "var(--sk-card)",
									border: "1px solid var(--sk-border)",
									borderRadius: 14,
									padding: "24px",
									display: "flex",
									flexDirection: "column",
									gap: 10,
									width: "100%",
								}}
							>
								{/* Title */}
								<Bone width={180} height={20} />
								{/* Date range subtitle */}
								<Bone width={110} height={13} style={{ opacity: 0.55 }} />

								{/* Bar chart area */}
								<div
									style={{
										marginTop: 20,
										display: "flex",
										alignItems: "flex-end",
										gap: 10,
										height: 350,
										paddingBottom: 36,
										position: "relative",
									}}
								>
									{/* Horizontal grid lines */}
									{[20, 40, 60, 80].map((pct) => (
										<div
											key={pct}
											style={{
												position: "absolute",
												left: 0,
												right: 0,
												// bottom: `calc(36px + ${(pct / 100) * 244}px)`,
												height: 1,
												background: "var(--sk-border)",
											}}
										/>
									))}

									{/* Bars — 7 columns mirroring the design */}
									{[75, 35, 55, 35, 28, 65, 90].map((pct, i) => (
										<div
											key={i}
											style={{
												flex: 1,
												display: "flex",
												flexDirection: "column",
												alignItems: "center",
												justifyContent: "flex-end",
												gap: 8,
												height: "100%",
											}}
										>
											{/* Value label bone */}
											<Bone width={36} height={11} radius={4} style={{ opacity: 0.45 }} />
											{/* Bar */}
											<Bone width="70%" height={`${pct}%`} radius={10} style={{ minHeight: 12 }} />
											{/* X label */}
											<Bone width={24} height={11} radius={4} style={{ opacity: 0.5 }} />
										</div>
									))}
								</div>
							</div>
						</div>
					</div>
				</main>
			</div>
		</div>
	);
};

export default StatisticsSkeleton;
