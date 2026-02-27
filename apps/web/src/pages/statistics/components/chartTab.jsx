const ChartTab = () => {
	return (
		<div
			style={{
				borderRadius: 16,
				overflow: "hidden",
				backgroundColor: cardBg,
				boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
			}}
		>
			<div
				style={{
					padding: "10px 16px",
					fontSize: 11,
					fontWeight: 600,
					textTransform: "uppercase",
					letterSpacing: "0.06em",
					color: txtMute,
					borderBottom: `1px solid ${divider}`,
				}}
			>
				Date Range
			</div>
			{MONTHS.map((m, i) => {
				const isAct = selectedEpoch === m.end_epoch;
				return (
					<button
						key={i}
						onClick={() => setSelectedMonthEpoch(m.end_epoch)}
						style={{
							width: "100%",
							textAlign: "left",
							padding: "11px 16px",
							fontSize: 13,
							fontWeight: isAct ? 600 : 400,
							color: isAct ? "#fff" : txtMute,
							backgroundColor: isAct ? PRIMARY_COLOR : "transparent",
							border: "none",
							borderBottom: i < MONTHS.length - 1 ? `1px solid ${divider}` : "none",
							cursor: "pointer",
							transition: "background 0.15s",
						}}
					>
						{m.label}
					</button>
				);
			})}
		</div>
	);
};

export default ChartTab;
