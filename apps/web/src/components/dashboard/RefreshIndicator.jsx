// components/dashboard/RefreshIndicator/RefreshIndicator.jsx
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";

const INTERVAL_MS = 300_000; // 5 minutes

const RefreshIndicator = ({
	onRefresh,
	refreshing = false,
	lastUpdated,
	intervalMs = INTERVAL_MS,
}) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const [, tick] = useState(0);
	const [hovered, setHovered] = useState(false);

	const refreshingRef = useRef(refreshing);
	refreshingRef.current = refreshing;
	const onRefreshRef = useRef(onRefresh);
	onRefreshRef.current = onRefresh;
	const firedRef = useRef(false);

	// Reset fired flag when data updates (lastUpdated changes = fresh data)
	useEffect(() => {
		firedRef.current = false;
	}, [lastUpdated]);

	// Tick every second + auto-trigger at interval
	useEffect(() => {
		const getLastTs = () =>
			lastUpdated instanceof Date
				? lastUpdated.getTime()
				: typeof lastUpdated === "number"
					? lastUpdated
					: Date.now();

		const id = setInterval(() => {
			tick((n) => n + 1);
			if (!firedRef.current) {
				const elapsed = Math.max(Date.now() - getLastTs(), 0);
				if (elapsed >= intervalMs && !refreshingRef.current) {
					firedRef.current = true;
					onRefreshRef.current?.();
				}
			}
		}, 1000);
		return () => clearInterval(id);
	}, [lastUpdated, intervalMs]);

	// Compute countdown
	const lastTs =
		lastUpdated instanceof Date
			? lastUpdated.getTime()
			: typeof lastUpdated === "number"
				? lastUpdated
				: Date.now();
	const elapsedMs = Math.max(Date.now() - lastTs, 0);
	const remaining = Math.max(intervalMs - elapsedMs, 0);
	const remSecs = Math.ceil(remaining / 1000);
	const mins = Math.floor(remSecs / 60);
	const secs = remSecs % 60;
	const countdown = `${mins}:${String(secs).padStart(2, "0")}`;

	const brand = theme.colors.primaryBrand;

	const bgColor = refreshing
		? isDark ? "rgba(201,146,42,0.12)" : "#FAEEDA"
		: hovered
			? isDark ? "rgba(34,197,94,0.10)" : "rgba(34,197,94,0.07)"
			: isDark ? "rgba(255,255,255,0.04)" : theme.colors.card1;

	const borderColor = refreshing
		? brand
		: hovered
			? "#22C55E"
			: theme.colors.divider1;

	return (
		<button
			type="button"
			onClick={() => !refreshing && onRefresh?.()}
			disabled={refreshing}
			onMouseEnter={() => setHovered(true)}
			onMouseLeave={() => setHovered(false)}
			className="inline-flex items-center gap-2 rounded-full"
			style={{
				padding: "5px 12px 5px 10px",
				background: bgColor,
				border: `1px solid ${borderColor}`,
				cursor: refreshing ? "default" : "pointer",
				outline: "none",
				transition: "background 0.18s ease, border-color 0.18s ease",
			}}
			aria-label="Auto-refresh status, click to refresh now"
			{...elementProps("RefreshIndicator")}
		>
			<style>{`
				@keyframes refresh-spin {
					from { transform: rotate(0deg); }
					to { transform: rotate(360deg); }
				}
				@keyframes green-pulse {
					0%, 100% { opacity: 1; transform: scale(1); }
					50% { opacity: 0.45; transform: scale(0.7); }
				}
			`}</style>

			{/* Green live dot or spinning arrow while refreshing */}
			{refreshing ? (
				<svg
					width="14"
					height="14"
					viewBox="0 0 24 24"
					fill="none"
					stroke={brand}
					strokeWidth="2.6"
					strokeLinecap="round"
					strokeLinejoin="round"
					style={{ animation: "refresh-spin 0.7s linear infinite", flexShrink: 0 }}
				>
					<polyline points="23 4 23 10 17 10" />
					<polyline points="1 20 1 14 7 14" />
					<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
				</svg>
			) : (
				<div
					style={{
						width: 7,
						height: 7,
						borderRadius: "50%",
						background: "#22C55E",
						flexShrink: 0,
						animation: "green-pulse 2s ease-in-out infinite",
					}}
				/>
			)}

			{/* Label */}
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

			{/* Separator + countdown */}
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
						style={{
							fontSize: 11,
							fontWeight: 500,
							color: theme.colors.textSecondary,
							fontVariantNumeric: "tabular-nums",
						}}
					>
						Auto refresh in {countdown}
					</span>
				</>
			)}
		</button>
	);
};

export default RefreshIndicator;
