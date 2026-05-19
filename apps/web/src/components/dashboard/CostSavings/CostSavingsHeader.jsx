import { ArrowIcon, elementProps } from "@packages/shared";
import { FONT } from "../../../config/fontConfig";
import CostSavingsIllustration from "@packages/shared/src/commonAssets/illustrations/CostSavingsIllustration";

export default function CostSavingsHeader({
	onViewMore,
	totalSaved,
	avgPerMonth,
	bestMonth,
	showViewMore,
}) {
	return (
		<div
			className="relative overflow-hidden px-4 pt-3 pb-3"
			style={{
				background:
					"linear-gradient(135deg, #7C4A00 0%, #B8720F 30%, #D4922A 55%, #E8B84B 75%, #C8922A 100%)",
			}}
		>
			{/* Noise texture */}
			<div
				style={{
					position: "absolute",
					inset: 0,
					pointerEvents: "none",
					backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")`,
					backgroundSize: "180px",
					opacity: 0.5,
				}}
			/>
			{/* Glows */}
			<div
				style={{
					position: "absolute",
					top: -20,
					left: -10,
					width: 140,
					height: 100,
					background: "radial-gradient(ellipse, rgba(255,220,100,0.28) 0%, transparent 70%)",
					pointerEvents: "none",
				}}
			/>
			<div
				style={{
					position: "absolute",
					bottom: -10,
					right: 30,
					width: 80,
					height: 80,
					background: "radial-gradient(ellipse, rgba(255,180,50,0.18) 0%, transparent 70%)",
					pointerEvents: "none",
				}}
			/>

			{/* Single row: text | illustration | view more */}
			<div className="relative z-10 flex items-center justify-between gap-2">
				{/* Left: title block */}
				<div className="min-w-0">
					<div
						className="inline-flex items-center gap-1 mb-1 px-2 py-0.5 rounded-full"
						style={{
							background: "rgba(255,255,255,0.15)",
							border: "1px solid rgba(255,255,255,0.22)",
							fontSize: 9,
							fontWeight: 700,
							letterSpacing: "0.08em",
							textTransform: "uppercase",
							color: "rgba(255,255,255,0.88)",
						}}
					>
						<span className="w-1 h-1 rounded-full" style={{ backgroundColor: "#FFE066" }} />
						Monthly Overview
					</div>
					<h3
						className="font-bold text-white leading-tight"
						style={{ fontSize: 17, letterSpacing: "-0.3px" }}
					>
						Cost Savings
					</h3>
					{/* Inline stats */}
					<div className="flex items-center gap-3 mt-1.5">
						{[
							{ label: "Avg / Month", value: avgPerMonth },
							{ label: "Best Month", value: bestMonth },
						].map((stat, i, arr) => (
							<div
								key={stat.label}
								className="flex items-center gap-2"
								style={{
									paddingRight: i < arr.length - 1 ? 12 : 0,
									borderRight: i < arr.length - 1 ? "1px solid rgba(255,255,255,0.18)" : "none",
								}}
							>
								<div>
									<p
										style={{
											fontSize: 9,
											color: "rgba(255,255,255,0.55)",
											fontWeight: 500,
											lineHeight: 1.2,
										}}
									>
										{stat.label}
									</p>
									<p
										style={{
											fontSize: 13,
											fontWeight: 700,
											color: "#fff",
											letterSpacing: "-0.3px",
											lineHeight: 1.2,
										}}
									>
										{stat.value}
									</p>
								</div>
							</div>
						))}
					</div>
				</div>

				{/* Right: illustration + button stacked */}
				<div className="flex flex-col items-end gap-1.5 flex-shrink-0">
					{showViewMore && (
						<button
							className="flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer"
							style={{
								fontSize: 10,
								fontWeight: 600,
								color: "rgba(255,255,255,0.88)",
								background: "rgba(255,255,255,0.12)",
								border: "1px solid rgba(255,255,255,0.2)",
								padding: "4px 10px",
								borderRadius: 20,
							}}
							onClick={onViewMore}
							{...elementProps("CostSavings_ViewMoreButton")}
						>
							View More <ArrowIcon direction="right" size={9} color="white" />
						</button>
					)}

					<CostSavingsIllustration />
				</div>
			</div>
		</div>
	);
}
