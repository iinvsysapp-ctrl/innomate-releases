// ─── Key Insights Component (enhanced) ───────────────────────────────────────
export function KeyInsights({ insights, t }) {
	const insightStyles = {
		ok: {
			bg: "#DFF3E6",
			color: "#157347",
			tagBg: "#DFF3E6",
			tagColor: "#27500A",
			accent: "#22c55e",
		},
		danger: {
			bg: "#FEF2F2",
			color: "#D92D20",
			tagBg: "#FEF2F2",
			tagColor: "#791F1F",
			accent: "#ef4444",
		},
		warn: {
			bg: "#FAEEDA",
			color: "#854F0B",
			tagBg: "#FAEEDA",
			tagColor: "#854F0B",
			accent: "#f59e0b",
		},
		info: {
			bg: "#E6F1FB",
			color: "#0C447C",
			tagBg: "#E6F1FB",
			tagColor: "#0C447C",
			accent: "#3b82f6",
		},
		purple: {
			bg: "#EEEDFE",
			color: "#3C3489",
			tagBg: "#EEEDFE",
			tagColor: "#3C3489",
			accent: "#8b5cf6",
		},
	};
	return (
		<div>
			<div
				style={{
					fontSize: 9,
					fontWeight: 800,
					letterSpacing: "0.1em",
					textTransform: "uppercase",
					color: t.textSecondary,
					marginBottom: 12,
					display: "flex",
					alignItems: "center",
					gap: 6,
				}}
			>
				<span
					style={{
						display: "inline-block",
						width: 14,
						height: 2,
						background: t.primaryBrand,
						borderRadius: 1,
					}}
				/>
				Key Insights
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
				{insights.map((ins, i) => {
					const s = insightStyles[ins.type] || insightStyles.info;
					return (
						<div
							key={i}
							style={{
								borderRadius: 14,
								overflow: "hidden",
								border: `1px solid ${s.bg}`,
								boxShadow: `0 2px 12px ${s.bg}88, 0 1px 3px rgba(0,0,0,0.04)`,
								background: t.card1,
							}}
						>
							{/* Colored accent bar */}
							<div
								style={{ height: 3, background: s.accent || s.color, borderRadius: "14px 14px 0 0" }}
							/>

							<div style={{ padding: "12px 14px", display: "flex", gap: 12 }}>
								{/* Icon block */}
								<div
									style={{
										flexShrink: 0,
										display: "flex",
										flexDirection: "column",
										alignItems: "center",
										gap: 5,
									}}
								>
									<div
										style={{
											width: 36,
											height: 36,
											borderRadius: 11,
											background: s.bg,
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											fontSize: 16,
											color: s.color,
											fontWeight: 900,
											border: `1px solid ${s.color}22`,
										}}
									>
										{ins.icon}
									</div>
									<span
										style={{
											fontSize: 8,
											fontWeight: 800,
											letterSpacing: "0.05em",
											padding: "2px 6px",
											borderRadius: 20,
											background: s.tagBg,
											color: s.tagColor,
											whiteSpace: "nowrap",
											textTransform: "uppercase",
										}}
									>
										{ins.tag}
									</span>
								</div>

								{/* Content */}
								<div style={{ flex: 1, minWidth: 0 }}>
									<div
										style={{
											fontSize: 12,
											fontWeight: 700,
											color: t.textPrimary,
											marginBottom: 4,
											lineHeight: 1.3,
										}}
									>
										{ins.title}
									</div>
									<div
										style={{ fontSize: 11, color: t.textSecondary, lineHeight: 1.55, marginBottom: 8 }}
									>
										{ins.text}
									</div>

									{/* Metric pill */}
									{ins.metric && (
										<div style={{ display: "flex", alignItems: "center", gap: 6 }}>
											<div
												style={{
													display: "inline-flex",
													alignItems: "center",
													gap: 4,
													background: s.bg,
													borderRadius: 8,
													padding: "4px 10px",
													border: `1px solid ${s.color}22`,
												}}
											>
												<span
													style={{ fontSize: 13, fontWeight: 900, color: s.color, letterSpacing: -0.3 }}
												>
													{ins.metric}
												</span>
												<span style={{ fontSize: 9, color: s.tagColor, fontWeight: 600 }}>
													{ins.metricLabel}
												</span>
											</div>
										</div>
									)}
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
