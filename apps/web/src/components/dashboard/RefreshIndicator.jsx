// components/dashboard/RefreshIndicator/RefreshIndicator.jsx
import { useEffect, useState } from "react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const RefreshIndicator = ({
	onRefresh,
	refreshing = false,
	lastUpdated,
	intervalMs = 30_000,
}) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const [, forceTick] = useState(0);

	// Re-render every second so the ring + "updated Ns ago" stay fresh
	useEffect(() => {
		const id = setInterval(() => forceTick((n) => n + 1), 1000);
		return () => clearInterval(id);
	}, []);

	const handleClick = () => {
		if (refreshing) return;
		onRefresh?.();
	};

	// Compute "ago" defensively (lastUpdated may be null on first render)
	const lastTs =
		lastUpdated instanceof Date
			? lastUpdated.getTime()
			: typeof lastUpdated === "number"
				? lastUpdated
				: Date.now();

	const elapsedMs = Math.max(Date.now() - lastTs, 0);
	const secondsAgo = Math.floor(elapsedMs / 1000);
	const ago =
		secondsAgo < 5
			? "just now"
			: secondsAgo < 60
				? `${secondsAgo}s ago`
				: `${Math.floor(secondsAgo / 60)}m ago`;

	// Progress ring — clamp 0..1
	const progress = Math.min(elapsedMs / intervalMs, 1);

	const RADIUS = 8;
	const CIRC = 2 * Math.PI * RADIUS;
	const dashOffset = CIRC * (1 - progress);

	const brand = theme.colors.primaryBrand;
	const trackColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(201,146,42,0.18)";

	return (
		<button
			type="button"
			onClick={handleClick}
			disabled={refreshing}
			className="inline-flex items-center gap-2 rounded-full transition-all"
			style={{
				padding: "5px 12px 5px 8px",
				background: refreshing
					? isDark
						? "rgba(201,146,42,0.12)"
						: "#FAEEDA"
					: isDark
						? "rgba(255,255,255,0.04)"
						: theme.colors.card1,
				border: `1px solid ${refreshing ? brand : theme.colors.divider1}`,
				cursor: refreshing ? "default" : "pointer",
				outline: "none",
			}}
			aria-label="Auto-refresh status, click to refresh now"
			{...elementProps("RefreshIndicator")}
		>
			<style>{`
				@keyframes refresh-spin {
					from { transform: rotate(0deg); }
					to { transform: rotate(360deg); }
				}
			`}</style>

			{/* Progress ring + icon */}
			<div style={{ position: "relative", width: 22, height: 22, flexShrink: 0 }}>
				<svg
					width="22"
					height="22"
					viewBox="0 0 22 22"
					style={{
						transform: "rotate(-90deg)",
						animation: refreshing ? "refresh-spin 0.7s linear infinite" : "none",
					}}
				>
					<circle cx="11" cy="11" r={RADIUS} fill="none" stroke={trackColor} strokeWidth="2" />
					<circle
						cx="11"
						cy="11"
						r={RADIUS}
						fill="none"
						stroke={brand}
						strokeWidth="2"
						strokeLinecap="round"
						strokeDasharray={CIRC}
						strokeDashoffset={refreshing ? 0 : dashOffset}
						style={{ transition: "stroke-dashoffset 1s linear" }}
					/>
				</svg>
				<svg
					width="10"
					height="10"
					viewBox="0 0 24 24"
					fill="none"
					stroke={brand}
					strokeWidth="2.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					style={{
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
					}}
				>
					<polyline points="23 4 23 10 17 10" />
					<polyline points="1 20 1 14 7 14" />
					<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
				</svg>
			</div>

			<span
				style={{
					fontSize: 11,
					fontWeight: 600,
					color: refreshing ? brand : theme.colors.textPrimary,
					letterSpacing: "0.1px",
				}}
			>
				{refreshing ? "Refreshing…" : "Live"}
			</span>

			{!refreshing && (
				<>
					<span
						style={{
							width: 3,
							height: 3,
							borderRadius: "50%",
							background: theme.colors.divider1,
							flexShrink: 0,
						}}
					/>
					<span
						className="hidden sm:inline"
						style={{
							fontSize: 11,
							fontWeight: 500,
							color: theme.colors.textSecondary,
						}}
					>
						updated {ago}
					</span>
				</>
			)}
		</button>
	);
};

export default RefreshIndicator;
