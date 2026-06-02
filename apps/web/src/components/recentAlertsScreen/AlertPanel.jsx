// components/alerts/AlertsPanel/AlertsPanel.jsx
import AlertCard from "./AlertCard";

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination = ({ page, totalPages, onPageChange, t }) => {
	if (totalPages <= 1) return null;
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				gap: 8,
				padding: "10px 16px 14px",
				borderTop: `1px solid ${t.divider1}`,
				flexShrink: 0,
			}}
		>
			<button
				onClick={() => onPageChange(page - 1)}
				disabled={page <= 1}
				style={{
					width: 30, height: 30, borderRadius: 8,
					border: `1px solid ${t.divider1}`,
					background: t.card1,
					color: page <= 1 ? t.textSecondary : t.textPrimary,
					cursor: page <= 1 ? "not-allowed" : "pointer",
					opacity: page <= 1 ? 0.4 : 1,
					display: "flex", alignItems: "center", justifyContent: "center",
					fontSize: 14,
				}}
			>
				‹
			</button>

			<span style={{ fontSize: 11, color: t.textSecondary, fontWeight: 600 }}>
				{page} / {totalPages}
			</span>

			<button
				onClick={() => onPageChange(page + 1)}
				disabled={page >= totalPages}
				style={{
					width: 30, height: 30, borderRadius: 8,
					border: `1px solid ${t.divider1}`,
					background: t.card1,
					color: page >= totalPages ? t.textSecondary : t.textPrimary,
					cursor: page >= totalPages ? "not-allowed" : "pointer",
					opacity: page >= totalPages ? 0.4 : 1,
					display: "flex", alignItems: "center", justifyContent: "center",
					fontSize: 14,
				}}
			>
				›
			</button>
		</div>
	);
};

// ─── Alerts Panel ─────────────────────────────────────────────────────────────
const AlertsPanel = ({
	alerts,
	selectedId,
	onSelect,
	onAcknowledge,
	acknowledging,
	page,
	totalPages,
	onPageChange,
	t,
	isDark,
}) => {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				width: "42%",
				minWidth: 280,
				borderRight: `1px solid ${t.divider1}`,
				background: t.background,
			}}
		>
			{/* Alert list */}
			<div
				style={{
					flex: 1,
					overflowY: "auto",
					padding: "12px 14px",
					display: "flex",
					flexDirection: "column",
					gap: 8,
					scrollbarWidth: "thin",
					scrollbarColor: `${t.primaryBrand}44 transparent`,
				}}
			>
				{alerts.length > 0 ? (
					alerts.map((a) => (
						<AlertCard
							key={a.id}
							alert={a}
							selected={selectedId === a.id}
							onSelect={onSelect}
							onAcknowledge={onAcknowledge}
							acknowledging={acknowledging}
							t={t}
							isDark={isDark}
						/>
					))
				) : (
					<div
						style={{
							flex: 1,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							gap: 10,
							padding: "40px 20px",
							color: t.textSecondary,
							textAlign: "center",
						}}
					>
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none"
							stroke={t.textSecondary} strokeWidth="1.4" strokeLinecap="round">
							<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
							<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
							<line x1="2" y1="2" x2="22" y2="22" />
						</svg>
						<span style={{ fontSize: 13 }}>No alerts match the current filter</span>
					</div>
				)}
			</div>

			{/* Pagination */}
			<Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} t={t} />
		</div>
	);
};

export default AlertsPanel;
