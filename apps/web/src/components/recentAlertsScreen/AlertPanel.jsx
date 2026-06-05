// components/alerts/AlertsPanel/AlertsPanel.jsx
import { useState, useEffect } from "react";
import { useTheme } from "@packages/shared";
import AlertCard from "./AlertCard";

const ITEMS_PER_PAGE = 8;
const GROUP_ORDER = ["Today", "Yesterday", "Earlier"];

// ─── Date group header ────────────────────────────────────────────────────────
const GroupHeader = ({ label, count, theme }) => (
	<div style={{
		display: "flex",
		alignItems: "center",
		gap: 8,
		padding: "4px 2px 6px",
	}}>
		<span style={{
			fontSize: 10,
			fontWeight: 700,
			letterSpacing: "0.07em",
			textTransform: "uppercase",
			color: theme.colors.textSecondary,
		}}>
			{label}
		</span>
		<span style={{
			fontSize: 9,
			fontWeight: 700,
			padding: "1px 6px",
			borderRadius: 99,
			background: `${theme.colors.primaryBrand}18`,
			color: theme.colors.primaryBrand,
		}}>
			{count}
		</span>
		<div style={{ flex: 1, height: 1, background: theme.colors.divider1 }} />
	</div>
);

// ─── Pagination bar ───────────────────────────────────────────────────────────
const Pagination = ({ page, totalPages, onPageChange, theme, isDark }) => {
	if (totalPages <= 1) return null;

	const navBtn = (disabled) => ({
		width: 32, height: 32, borderRadius: 8,
		border: `1px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"}`,
		background: "transparent",
		color: disabled ? theme.colors.textSecondary : theme.colors.textPrimary,
		cursor: disabled ? "not-allowed" : "pointer",
		opacity: disabled ? 0.35 : 1,
		display: "flex", alignItems: "center", justifyContent: "center",
		fontSize: 16, fontWeight: 600,
		flexShrink: 0,
		transition: "background 0.15s",
	});

	// Build page number window: always show first, last, current ±1
	const pages = [];
	const addPage = (p) => { if (p >= 1 && p <= totalPages && !pages.includes(p)) pages.push(p); };
	addPage(1);
	addPage(page - 1); addPage(page); addPage(page + 1);
	addPage(totalPages);
	pages.sort((a, b) => a - b);

	// Insert ellipsis markers
	const withGaps = [];
	pages.forEach((p, i) => {
		if (i > 0 && p - pages[i - 1] > 1) withGaps.push("…");
		withGaps.push(p);
	});

	return (
		<div style={{
			display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
			padding: "10px 14px 14px",
			borderTop: `1px solid ${theme.colors.divider1}`,
			flexShrink: 0,
		}}>
			{/* Prev */}
			<button
				style={navBtn(page <= 1)}
				onClick={() => onPageChange(page - 1)}
				disabled={page <= 1}
			>
				‹
			</button>

			{/* Page numbers */}
			{withGaps.map((item, i) =>
				item === "…" ? (
					<span key={`gap-${i}`} style={{ fontSize: 12, color: theme.colors.textSecondary, padding: "0 2px" }}>
						…
					</span>
				) : (
					<button
						key={item}
						onClick={() => onPageChange(item)}
						style={{
							width: 32, height: 32, borderRadius: 8,
							border: item === page
								? `1.5px solid ${theme.colors.primaryBrand}`
								: `1px solid ${isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`,
							background: item === page
								? theme.colors.primaryBrand
								: "transparent",
							color: item === page ? "#fff" : theme.colors.textPrimary,
							cursor: "pointer",
							fontSize: 12, fontWeight: item === page ? 700 : 500,
							display: "flex", alignItems: "center", justifyContent: "center",
							transition: "all 0.15s",
							flexShrink: 0,
						}}
					>
						{item}
					</button>
				)
			)}

			{/* Next */}
			<button
				style={navBtn(page >= totalPages)}
				onClick={() => onPageChange(page + 1)}
				disabled={page >= totalPages}
			>
				›
			</button>
		</div>
	);
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ theme }) => (
	<div style={{
		flex: 1, display: "flex", flexDirection: "column",
		alignItems: "center", justifyContent: "center",
		gap: 10, padding: "40px 20px", textAlign: "center",
	}}>
		<div style={{
			width: 52, height: 52, borderRadius: 16,
			background: `${theme.colors.primaryBrand}12`,
			display: "flex", alignItems: "center", justifyContent: "center",
		}}>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="none"
				stroke={theme.colors.primaryBrand} strokeWidth="1.6" strokeLinecap="round">
				<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
				<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
			</svg>
		</div>
		<p style={{ fontSize: 13, fontWeight: 600, color: theme.colors.textPrimary, margin: 0 }}>
			No alerts
		</p>
		<p style={{ fontSize: 11, color: theme.colors.textSecondary, margin: 0, lineHeight: 1.6 }}>
			No alerts match the current filter.
		</p>
	</div>
);

// ─── Alerts Panel ─────────────────────────────────────────────────────────────
const AlertsPanel = ({
	alerts,
	selectedId,
	onSelect,
	onAcknowledge,
	acknowledging,
	fullWidth = false,
	showOpenIcon = false,
	t,
	isDark,
}) => {
	const { theme } = useTheme();
	const [currentPage, setCurrentPage] = useState(1);

	// Reset to page 1 when alerts list changes (filter change, new fetch)
	useEffect(() => { setCurrentPage(1); }, [alerts]);

	const totalPages = Math.max(1, Math.ceil(alerts.length / ITEMS_PER_PAGE));
	const start = (currentPage - 1) * ITEMS_PER_PAGE;
	const pageAlerts = alerts.slice(start, start + ITEMS_PER_PAGE);

	// Group current page's alerts
	const grouped = pageAlerts.reduce((acc, alert) => {
		const g = alert.dateGroup ?? "Earlier";
		if (!acc[g]) acc[g] = [];
		acc[g].push(alert);
		return acc;
	}, {});

	const hasAlerts = alerts.length > 0;

	const handlePageChange = (p) => {
		if (p < 1 || p > totalPages) return;
		setCurrentPage(p);
	};

	return (
		<div style={{
			display: "flex",
			flexDirection: "column",
			width: fullWidth ? "100%" : "42%",
			minWidth: fullWidth ? 0 : 280,
			borderRight: fullWidth ? "none" : `1px solid ${theme.colors.divider1}`,
			background: theme.colors.background,
			overflow: "hidden",
		}}>
			{/* Scrollable list */}
			<div style={{
				flex: 1,
				overflowY: "auto",
				padding: "12px 12px 6px",
				display: "flex",
				flexDirection: "column",
				gap: 0,
				scrollbarWidth: "thin",
				scrollbarColor: `${theme.colors.primaryBrand}44 transparent`,
			}}>
				{hasAlerts ? (
					GROUP_ORDER.map((groupLabel) => {
						const items = grouped[groupLabel];
						if (!items?.length) return null;
						return (
							<div key={groupLabel} style={{ marginBottom: 12 }}>
								<GroupHeader label={groupLabel} count={items.length} theme={theme} />
								<div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
									{items.map((a) => (
										<AlertCard
											key={a.id}
											alert={a}
											selected={selectedId === a.id}
											onSelect={onSelect}
											onAcknowledge={onAcknowledge}
											acknowledging={acknowledging}
											showOpenIcon={showOpenIcon}
											t={t}
											isDark={isDark}
										/>
									))}
								</div>
							</div>
						);
					})
				) : (
					<EmptyState theme={theme} />
				)}
			</div>

			{/* Pagination */}
			{hasAlerts && (
				<Pagination
					page={currentPage}
					totalPages={totalPages}
					onPageChange={handlePageChange}
					theme={theme}
					isDark={isDark}
				/>
			)}
		</div>
	);
};

export default AlertsPanel;
