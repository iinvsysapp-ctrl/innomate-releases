import { useTheme } from "@innomate/theme";

// ─── HeroBanner ───────────────────────────────────────────────────────────────
const HeroBanner = ({ months }) => {
	const fmt = (n) => {
		if (!n && n !== 0) return "—";
		const num = Number(n);
		const sym = "₹"; // currency from data could vary; default to ₹ for now
		return sym + num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
	};

	const monthsWithData = months.filter((m) => (m.amount_raw ?? m.amount ?? 0) > 0);
	const avgPerMonth =
		monthsWithData.length > 0
			? monthsWithData.reduce((s, m) => s + (m.amount_raw ?? m.amount ?? 0), 0) /
			  monthsWithData.length
			: 0;

	// Best month = lowest cost among months with data
	const bestMonth = monthsWithData.length > 0
		? monthsWithData.reduce((best, m) =>
				(m.amount_raw ?? m.amount ?? 0) < (best.amount_raw ?? best.amount ?? 0) ? m : best
		  )
		: null;
	const { theme } = useTheme();

	return (
		<div
			style={{
				background:
					"linear-gradient(135deg, #7C4A00 0%, #B8720F 30%, #D4922A 55%, #E8B84B 75%, #C8922A 100%)",
				padding: "18px 18px 16px",
				flexShrink: 0,
				position: "relative",
				overflow: "hidden",
				borderRadius: 18,
			}}
		>
			{/* Decorative circles */}
			<div
				style={{
					position: "absolute",
					right: -10,
					top: -20,
					width: 110,
					height: 110,
					background: "rgba(255,255,255,0.08)",
					borderRadius: "50%",
				}}
			/>
			<div
				style={{
					position: "absolute",
					right: 20,
					bottom: -30,
					width: 70,
					height: 70,
					background: "rgba(255,255,255,0.05)",
					borderRadius: "50%",
				}}
			/>

			<div
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 5,
					background: "rgba(255,255,255,0.18)",
					borderRadius: 20,
					padding: "3px 10px",
					fontSize: 10,
					fontWeight: 700,
					color: "#fff",
					letterSpacing: "0.07em",
					textTransform: "uppercase",
					marginBottom: 9,
				}}
			>
				<div style={{ width: 6, height: 6, background: "#FFE57A", borderRadius: "50%" }} />
				Cost Overview
			</div>

			<div
				style={{
					fontSize: 20,
					fontWeight: 900,
					color: "#fff",
					letterSpacing: "-0.5px",
					marginBottom: 10,
				}}
			>
				Monthly Savings
			</div>

			<div style={{ display: "flex", gap: 20, alignItems: "stretch" }}>
				<div>
					<div style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", marginBottom: 3 }}>
						Avg / Month
					</div>
					<div style={{ fontSize: 14, fontWeight: 800, color: "#FFE57A" }}>
						{monthsWithData.length > 0 ? fmt(avgPerMonth) : "—"}
					</div>
				</div>
				{bestMonth && (
					<>
						<div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
						<div>
							{/* Label with trophy */}
							<div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
								<span style={{ fontSize: 11 }}>🏆</span>
								<span style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", fontWeight: 600, letterSpacing: "0.04em" }}>
									Best Month
								</span>
							</div>
							{/* Month name — large & prominent */}
							<div style={{ fontSize: 18, fontWeight: 900, color: "#fff", letterSpacing: "-0.4px", lineHeight: 1.1, marginBottom: 5 }}>
								{bestMonth.month ?? (bestMonth.label ?? "").split(" ")[0]}
							</div>
							{/* Amount as a small amber chip */}
							<div style={{
								display: "inline-flex", alignItems: "center",
								background: "rgba(255,228,122,0.18)",
								border: "1px solid rgba(255,228,122,0.35)",
								borderRadius: 99,
								padding: "2px 8px",
								fontSize: 10, fontWeight: 700, color: "#FFE57A",
							}}>
								{fmt(bestMonth.amount_raw ?? bestMonth.amount ?? 0)}
							</div>
						</div>
					</>
				)}
			</div>
		</div>
	);
};
export default HeroBanner;
