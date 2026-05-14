// components/alerts/AlertsPanel/AlertsPanel.jsx

import { SearchIcon } from "@packages/shared";
import AlertCard from "./AlertCard";

// ─── Alerts Panel ─────────────────────────────────────────────────────────────

const AlertsPanel = ({ alerts, selectedId, onSelect, filter, t, isDark }) => {
	const filtered = filter === "all" ? alerts : alerts.filter((a) => a.type === filter);

	return (
		<div style={{ display: "flex", flexDirection: "column", width: "60%" }}>
			{/* Alert list */}
			<div
				style={{
					flex: 1,
					overflowY: "auto",
					padding: "16px 20px",
					display: "flex",
					flexDirection: "column",
					gap: 10,
				}}
			>
				{filtered.length > 0 ? (
					filtered.map((a) => (
						<AlertCard
							key={a.id}
							alert={a}
							selected={selectedId === a.id}
							onSelect={onSelect}
							t={t}
							isDark={isDark}
						/>
					))
				) : (
					<div
						style={{
							flex: 1,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							color: t.textSecondary,
							fontSize: 13,
							padding: "40px 0",
						}}
					>
						No alerts match the current filter
					</div>
				)}
			</div>
		</div>
	);
};

export default AlertsPanel;
