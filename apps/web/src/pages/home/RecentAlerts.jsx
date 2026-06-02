// screens/RecentAlertsScreen.jsx

import { useTheme } from "@innomate/theme";
import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import ScreenHeader from "../../components/common/ScreenHeader";
import { elementProps, updateAlert, getAlertsAPI } from "@packages/shared";
import DetailPanel from "../../components/recentAlertsScreen/DetailPanel";
import AlertsPanel from "../../components/recentAlertsScreen/AlertPanel";
import FilterDropdown from "../../components/recentAlertsScreen/FilterDropdown";

// ─── Constants ────────────────────────────────────────────────────────────────

const LIMIT = 10;

const LABEL_CONFIG = {
	device_downtime: { type: "critical", subtype: "Device Downtime" },
	low_voltage: { type: "warning", subtype: "Low Voltage" },
	high_voltage: { type: "warning", subtype: "High Voltage" },
	high_current: { type: "warning", subtype: "High Current" },
	low_current: { type: "warning", subtype: "Low Current" },
};

const WHY_ACTIONS = {
	device_downtime: {
		why: ["Power or hardware failure", "Network interruption", "Device not responding"],
		actions: ["Check device power supply", "Verify network connectivity", "Reset device"],
	},
	low_voltage: {
		why: ["Voltage fluctuation in circuit", "Temporary sensor issue", "Load variation on phase"],
		actions: [
			"Monitor the voltage levels",
			"Check wiring and connections",
			"Ensure stable power supply",
		],
	},
	high_voltage: {
		why: ["Grid surge from utility", "Faulty voltage regulator", "Load imbalance in circuit"],
		actions: [
			"Isolate affected circuit",
			"Inspect voltage regulator",
			"Contact utility provider if sustained",
		],
	},
	high_current: {
		why: [
			"Overcurrent condition detected",
			"Short circuit possible",
			"Load exceeded rated capacity",
		],
		actions: [
			"Check connected load",
			"Inspect breaker and wiring",
			"Reduce circuit load immediately",
		],
	},
	low_current: {
		why: ["Load disconnected", "Wiring or sensor fault", "Reduced demand on circuit"],
		actions: [
			"Verify load is connected",
			"Inspect wiring continuity",
			"Confirm sensor reading is accurate",
		],
	},
};

const FALLBACK_WHY_ACTIONS = {
	why: ["Unknown cause"],
	actions: ["Inspect device and report"],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const resolveLabel = (label = "", acknowledged = false) => {
	const cfg = LABEL_CONFIG[label] ?? {
		type: "warning",
		subtype: label.replace(/_/g, " "),
	};
	return {
		type: acknowledged ? "acknowledged" : cfg.type,
		subtype: cfg.subtype,
	};
};

const formatTime = (ts) => {
	if (!ts) return { time: "—", ago: "" };
	const date = typeof ts === "number" ? new Date(ts) : new Date(ts);
	if (isNaN(date)) return { time: String(ts), ago: "" };

	const time = date
		.toLocaleString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		})
		.replace(",", "");

	const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
	const ago =
		diffMin < 1
			? "just now"
			: diffMin < 60
				? `${diffMin} min ago`
				: diffMin < 1440
					? `${Math.floor(diffMin / 60)} hr${Math.floor(diffMin / 60) > 1 ? "s" : ""} ago`
					: `${Math.floor(diffMin / 1440)} day${Math.floor(diffMin / 1440) > 1 ? "s" : ""} ago`;

	return { time, ago };
};

const normalizeAlert = (a) => {
	const { type, subtype } = resolveLabel(a.label, a.acknowledged);
	const { time, ago } = formatTime(a.timestamp ?? a.created_at);

	const info = {
		voltage: a.last_voltage != null ? `${a.last_voltage}V` : "N/A",
		current: a.last_current != null ? `${a.last_current}A` : "N/A",
		threshold: "N/A",
		duration: a.discon_time
			? formatTime(a.discon_time).ago
			: a.acknowledged
				? "Resolved"
				: "N/A",
	};

	const deviceRow = a.device?.name
		? [
				{
					id: a.device.name,
					status: a.acknowledged ? "online" : type === "critical" ? "offline" : "warning",
					loc: a.location?.path ?? "",
					voltage: info.voltage,
					current: info.current,
					lastSeen: ago,
					critical: type === "critical",
					type: a.switch?.type ?? "Device",
				},
			]
		: [];

	const { why, actions } = WHY_ACTIONS[a.label] ?? FALLBACK_WHY_ACTIONS;

	return {
		id: a.id ?? a._id,
		type,
		subtype,
		time,
		ago,
		msg: a.content ?? a.message ?? "",
		loc: a.location?.path ?? "",
		device: a.device?.name ?? "—",
		why: a.acknowledged
			? ["Issue has been reviewed and resolved", "Equipment tested and cleared"]
			: why,
		actions: a.acknowledged
			? ["Device restarted", "Connection restored", "System functioning normal"]
			: actions,
		info,
		devices: deviceRow,
		_raw: a,
	};
};

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const LoadingSkeleton = ({ t }) => (
	<div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
		<style>{`@keyframes raPulse { 0%,100%{opacity:.4} 50%{opacity:.9} }`}</style>
		{[1, 2, 3, 4].map((i) => (
			<div
				key={i}
				style={{
					height: 80,
					borderRadius: 14,
					background: t.cardPassive ?? t.card2 ?? "#f3f4f6",
					animation: "raPulse 1.4s ease-in-out infinite",
					animationDelay: `${i * 0.1}s`,
				}}
			/>
		))}
	</div>
);

// ─── Error banner ─────────────────────────────────────────────────────────────

const ErrorBanner = ({ message, onRetry }) => (
	<div
		style={{
			margin: 16,
			padding: "12px 14px",
			borderRadius: 12,
			background: "rgba(217,45,32,0.07)",
			border: "1px solid rgba(217,45,32,0.22)",
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: 10,
			flex: 1,
			alignSelf: "flex-start",
		}}
	>
		<span style={{ fontSize: 12, color: "#D92D20" }}>{message}</span>
		{onRetry && (
			<button
				onClick={onRetry}
				style={{
					fontSize: 11,
					fontWeight: 700,
					color: "#D92D20",
					background: "none",
					border: "1px solid rgba(217,45,32,0.3)",
					borderRadius: 8,
					padding: "4px 10px",
					cursor: "pointer",
				}}
			>
				Retry
			</button>
		)}
	</div>
);

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function RecentAlertsScreen() {
	const { theme } = useTheme();
	const t = theme.colors;
	const isDark = theme.mode === "dark";
	const userId = useSelector((s) => s.user_state.profileInfo?._id);

	const [alerts, setAlerts] = useState([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedId, setSelectedId] = useState(null);
	const [filter, setFilter] = useState("all");
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
	const [acknowledging, setAcknowledging] = useState(null);
	const [ackError, setAckError] = useState(null);

	const isDesktop = width >= 1024;

	// ── Fetch ─────────────────────────────────────────────────────────────────
	const fetchAlerts = useCallback(
		async (pageNum = 1) => {
			if (!userId) return;
			setLoading(true);
			setError(null);
			try {
				const res = await getAlertsAPI({ userId, limit: LIMIT, page: pageNum });
				if (res?.status >= 200 && res?.status <= 299) {
					const raw = res.data?.data ?? res.data ?? {};
					const rawList = Array.isArray(raw) ? raw : (raw.alerts ?? []);
					const normalized = rawList.map(normalizeAlert);

					setAlerts(normalized);
					setTotal(raw.total ?? normalized.length);
					setPage(raw.page ?? pageNum);
					setTotalPages(raw.totalPages ?? 1);

					// Preserve selection if still in the list, else fall back to first
					setSelectedId((prev) => {
						if (prev && normalized.some((a) => a.id === prev)) return prev;
						return normalized[0]?.id ?? null;
					});
				} else {
					setError(res?.data?.message ?? "Failed to load alerts.");
				}
			} catch {
				setError("Could not load alerts. Please try again.");
			} finally {
				setLoading(false);
			}
		},
		[userId],
	);

	// ── Acknowledge ───────────────────────────────────────────────────────────
	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (!alertId || acknowledging) return;
			setAcknowledging(alertId);
			setAckError(null);

			try {
				const res = await updateAlert(alertId);
				if (res?.success) {
					// Optimistically flip alert in local state
					setAlerts((prev) =>
						prev.map((a) =>
							a.id === alertId
								? {
										...a,
										type: "acknowledged",
										why: ["Issue has been reviewed and resolved", "Equipment tested and cleared"],
										actions: ["Device restarted", "Connection restored", "System functioning normal"],
										_raw: { ...a._raw, acknowledged: true },
									}
								: a,
						),
					);
				} else {
					setAckError(res?.message ?? "Failed to acknowledge alert.");
					setTimeout(() => setAckError(null), 4000);
				}
			} catch {
				setAckError("Network error while acknowledging.");
				setTimeout(() => setAckError(null), 4000);
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging],
	);

	// ── Effects ───────────────────────────────────────────────────────────────
	useEffect(() => {
		fetchAlerts(1);
	}, [fetchAlerts]);

	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	// ── Derived ───────────────────────────────────────────────────────────────
	const filteredAlerts =
		filter === "all"
			? alerts
			: alerts.filter((a) =>
					filter === "acknowledged"
						? a.type === "acknowledged"
						: filter === "critical"
							? a.type === "critical"
							: a.type === "warning",
				);

	const selectedAlert =
		filteredAlerts.find((a) => a.id === selectedId) ?? filteredAlerts[0] ?? null;

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100vh",
				minHeight: 600,
				color: t.textPrimary,
				overflow: "hidden",
				background: t.background,
				fontFamily: "'DM Sans', system-ui, sans-serif",
				fontSize: 13,
				transition: "background 0.2s, color 0.2s",
			}}
			{...elementProps("RecentAlertsScreen_Container")}
		>
			<ScreenHeader
				title="Alerts"
				subtitle={
					isDesktop ? `${total} alert${total !== 1 ? "s" : ""} across your hierarchy` : null
				}
				rightSlot={<FilterDropdown filter={filter} onFilter={setFilter} t={t} isDark={isDark} />}
			/>

			{/* Inline acknowledge error — non-blocking */}
			{ackError && (
				<div
					style={{
						margin: "8px 16px 0",
						padding: "8px 12px",
						borderRadius: 10,
						background: "rgba(217,45,32,0.07)",
						border: "1px solid rgba(217,45,32,0.22)",
						fontSize: 12,
						color: "#D92D20",
					}}
				>
					{ackError}
				</div>
			)}

			<div style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden" }}>
				{loading ? (
					<LoadingSkeleton t={t} />
				) : error ? (
					<ErrorBanner message={error} onRetry={() => fetchAlerts(page)} />
				) : (
					<>
						<AlertsPanel
							alerts={filteredAlerts}
							selectedId={selectedAlert?.id ?? null}
							onSelect={setSelectedId}
							filter={filter}
							t={t}
							isDark={isDark}
							onAcknowledge={handleAcknowledge}
							acknowledging={acknowledging}
							page={page}
							totalPages={totalPages}
							onPageChange={fetchAlerts}
						/>
						<DetailPanel
							alert={selectedAlert}
							t={t}
							isDark={isDark}
							onAcknowledge={handleAcknowledge}
							acknowledging={acknowledging}
						/>
					</>
				)}
			</div>
		</div>
	);
}
