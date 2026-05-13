import { useTheme } from "@innomate/theme";
import { useEffect, useRef, useState } from "react";
import ScreenHeader from "../../components/common/ScreenHeader";
import { elementProps, SearchIcon } from "@packages/shared";

// ─── Data ───────────────────────────────────────────────────────────────────
const ALERTS = [
	// ... (your existing ALERTS array — unchanged, keeping the file readable)
	{
		id: "a1",
		type: "critical",
		subtype: "Device Downtime",
		time: "03-06-2026 08:14 AM",
		ago: "5 hours ago",
		msg: "Device offline for 4+ hours on Floor 1, Los Angeles. No heartbeat detected.",
		loc: "Los Angeles > Apartment 1 > Floor 1 > Room 3",
		device: "AC-005",
		why: ["Power or hardware failure", "Network interruption", "Device not responding"],
		actions: ["Check device power supply", "Verify network connectivity", "Reset device"],
		info: { voltage: "N/A", current: "N/A", threshold: "N/A", duration: "4h 22m" },
		devices: [
			{
				id: "AC-005",
				status: "offline",
				loc: "Floor 1 > Room 3, LA",
				voltage: "--",
				current: "--",
				lastSeen: "4h 22m ago",
				critical: true,
				type: "AC Controller",
			},
			{
				id: "AC-006",
				status: "warning",
				loc: "Floor 1 > Room 4, LA",
				voltage: "68V",
				current: "12A",
				lastSeen: "8m ago",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "SN-012",
				status: "online",
				loc: "Floor 1 > Lobby, LA",
				voltage: "71V",
				current: "9A",
				lastSeen: "2m ago",
				critical: false,
				type: "Sensor Node",
			},
		],
	},
	{
		id: "a2",
		type: "warning",
		subtype: "Low Voltage",
		time: "03-06-2026 11:14 AM",
		ago: "2 hours ago",
		msg: "Low Voltage detected in Los Angeles: 50V (limit: 70V)",
		loc: "Los Angeles > Apartment 2 > Floor 2",
		device: "AC-003",
		why: ["Voltage fluctuation in circuit", "Temporary sensor issue", "Load variation on phase"],
		actions: [
			"Monitor the voltage levels",
			"Check wiring and connections",
			"Ensure stable power supply",
		],
		info: { voltage: "50V", current: "14A", threshold: "70V", duration: "2h 10m" },
		devices: [
			{
				id: "AC-003",
				status: "warning",
				loc: "Floor 2 > Room 1, LA",
				voltage: "50V",
				current: "14A",
				lastSeen: "3m ago",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "AC-004",
				status: "warning",
				loc: "Floor 2 > Room 2, LA",
				voltage: "52V",
				current: "13A",
				lastSeen: "5m ago",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "SN-008",
				status: "warning",
				loc: "Floor 2 > Hall, LA",
				voltage: "49V",
				current: "11A",
				lastSeen: "1m ago",
				critical: false,
				type: "Sensor Node",
			},
			{
				id: "LT-021",
				status: "online",
				loc: "Floor 2 > Corridor, LA",
				voltage: "71V",
				current: "4A",
				lastSeen: "1m ago",
				critical: false,
				type: "Lighting",
			},
		],
	},
	{
		id: "a3",
		type: "warning",
		subtype: "High Voltage",
		time: "03-06-2026 12:14 PM",
		ago: "1 hour ago",
		msg: "Voltage exceeds safe threshold in London: 248V (limit: 240V).",
		loc: "London > Apartment 3 > Floor 2",
		device: "AC-016",
		why: ["Grid surge from utility", "Faulty voltage regulator", "Load imbalance in circuit"],
		actions: [
			"Isolate affected circuit",
			"Inspect voltage regulator",
			"Contact utility provider if sustained",
		],
		info: { voltage: "248V", current: "18A", threshold: "240V", duration: "1h 05m" },
		devices: [
			{
				id: "AC-016",
				status: "warning",
				loc: "Floor 2 > Room 1, London",
				voltage: "248V",
				current: "18A",
				lastSeen: "2m ago",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "AC-017",
				status: "warning",
				loc: "Floor 2 > Room 2, London",
				voltage: "245V",
				current: "17A",
				lastSeen: "4m ago",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "HV-003",
				status: "warning",
				loc: "Floor 2 > MDB, London",
				voltage: "250V",
				current: "22A",
				lastSeen: "1m ago",
				critical: false,
				type: "HV Monitor",
			},
			{
				id: "SN-031",
				status: "online",
				loc: "Floor 1 > Lobby, London",
				voltage: "238V",
				current: "8A",
				lastSeen: "1m ago",
				critical: false,
				type: "Sensor Node",
			},
		],
	},
	{
		id: "a4",
		type: "acknowledged",
		subtype: "High Current",
		time: "03-06-2026 07:14 AM",
		ago: "6 hours ago",
		msg: "High Current detected in London: 1000 Amp",
		loc: "London > Apartment 1 > Floor 2 > Room 2",
		device: "AC-012",
		why: [
			"Issue has been reviewed and resolved",
			"Equipment tested and cleared",
			"Current stabilized after circuit reset",
		],
		actions: ["Device restarted", "Connection restored", "System functioning normal"],
		info: { voltage: "242V", current: "1000A", threshold: "800A", duration: "Resolved" },
		devices: [
			{
				id: "AC-012",
				status: "online",
				loc: "Floor 2 > Room 2, London",
				voltage: "242V",
				current: "9A",
				lastSeen: "Just now",
				critical: false,
				type: "AC Controller",
			},
			{
				id: "CB-007",
				status: "online",
				loc: "Floor 2 > MDB, London",
				voltage: "240V",
				current: "12A",
				lastSeen: "Just now",
				critical: false,
				type: "Circuit Breaker",
			},
		],
	},
];

// ─── Theme-aware style generators ──────────────────────────────────────────
function getTypeStyles(t, isDark) {
	return {
		critical: {
			cardBorder: isDark
				? {
						borderLeft: `3px solid ${t.red}`,
						background: `${t.redVeryLight}`,
						border: `1px solid ${t.darkRed}`,
					}
				: {
						borderLeft: `3px solid ${t.red}`,
						background: `${t.redVeryLight}`,
						border: `1px solid ${t.redFade}`,
					},
			ring: { outline: `2px solid ${t.primaryBrand}`, outlineOffset: "1px" },
			badge: isDark
				? { background: `${t.redVeryLight}`, color: t.redLight, border: `1px solid ${t.red}44` }
				: { background: t.redVeryLight, color: t.red, border: `1px solid ${t.red}44` },
			dot: t.red,
			valColor: t.red,
		},
		warning: {
			cardBorder: isDark
				? {
						borderLeft: `3px solid ${t.yellow}`,
						background: "#1C1800",
						border: `1px solid #3A3000`,
					}
				: {
						borderLeft: `3px solid ${t.yellow}`,
						background: "#FFFDF0",
						border: `1px solid #F0E09040`,
					},
			ring: { outline: `2px solid ${t.primaryBrand}`, outlineOffset: "1px" },
			badge: isDark
				? { background: "#2A2000", color: t.yellow, border: `1px solid ${t.yellow}44` }
				: { background: "#FFF8DC", color: "#8B6914", border: `1px solid ${t.yellow}66` },
			dot: t.yellow,
			valColor: t.yellow,
		},
		acknowledged: {
			cardBorder: isDark
				? {
						borderLeft: `3px solid ${t.green}`,
						background: t.greenLight,
						border: `1px solid ${t.greenHierarchy1}`,
					}
				: {
						borderLeft: `3px solid ${t.green}`,
						background: t.greenLight,
						border: `1px solid ${t.greenHierarchy1}`,
					},
			ring: { outline: `2px solid ${t.primaryBrand}`, outlineOffset: "1px" },
			badge: isDark
				? { background: t.greenHierarchy1, color: t.green, border: `1px solid ${t.green}44` }
				: {
						background: t.greenHierarchy1,
						color: t.greenHierarchy2,
						border: `1px solid ${t.green}44`,
					},
			dot: t.green,
			valColor: t.green,
		},
	};
}

function getStatusPill(status, t) {
	return (
		{
			online: { background: `${t.green}22`, color: t.green },
			offline: { background: `${t.red}22`, color: t.red },
			warning: { background: `${t.yellow}20`, color: t.yellow },
		}[status] ?? {}
	);
}

// ─── Filter dropdown (lives in ScreenHeader rightSlot) ──────────────────────
const FILTERS = ["all", "critical", "warning", "acknowledged"];

function FilterDropdown({ filter, onFilter, t, isDark }) {
	const [open, setOpen] = useState(false);
	const rootRef = useRef(null);

	useEffect(() => {
		const onDocClick = (e) => {
			if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", onDocClick);
		return () => document.removeEventListener("mousedown", onDocClick);
	}, []);

	const activeCount = filter !== "all" ? 1 : 0;
	const hasActive = activeCount > 0;

	return (
		<div
			ref={rootRef}
			style={{ position: "relative" }}
			{...elementProps("Alerts_FilterDropdown")}
		>
			<button
				onClick={() => setOpen((o) => !o)}
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "7px 14px",
					borderRadius: 20,
					fontSize: 12,
					fontWeight: 600,
					cursor: "pointer",
					transition: "all 0.15s",
					background: hasActive ? t.primaryBrand : "transparent",
					color: hasActive ? t.textButton : t.primaryBrand,
					border: `1px solid ${hasActive ? t.primaryBrand : t.primaryBrand + "60"}`,
				}}
				aria-expanded={open}
				aria-haspopup="true"
			>
				<i className="ti ti-filter" style={{ fontSize: 13, lineHeight: 1 }} aria-hidden="true" />
				<span>Filters</span>
				{hasActive && (
					<span
						style={{
							fontSize: 10,
							fontWeight: 700,
							minWidth: 16,
							height: 16,
							padding: "0 5px",
							borderRadius: 8,
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							background: hasActive ? "#fff" : t.primaryBrand,
							color: t.primaryBrand,
						}}
					>
						{activeCount}
					</span>
				)}
				<i
					className={`ti ti-chevron-${open ? "up" : "down"}`}
					style={{ fontSize: 12, lineHeight: 1 }}
					aria-hidden="true"
				/>
			</button>

			{open && (
				<div
					style={{
						position: "absolute",
						top: "calc(100% + 6px)",
						right: 0,
						minWidth: 200,
						background: isDark ? "#1F1F1F" : t.card1,
						border: `1px solid ${t.divider1}`,
						borderRadius: 12,
						boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
						padding: 6,
						zIndex: 50,
					}}
					role="menu"
				>
					<div
						style={{
							fontSize: 10,
							fontWeight: 700,
							textTransform: "uppercase",
							letterSpacing: "0.08em",
							color: t.textSecondary,
							padding: "6px 10px 4px",
						}}
					>
						Filter by status
					</div>

					{FILTERS.map((f) => {
						const isActive = filter === f;
						return (
							<button
								key={f}
								onClick={() => {
									onFilter(f);
									setOpen(false);
								}}
								role="menuitemradio"
								aria-checked={isActive}
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									width: "100%",
									padding: "8px 10px",
									borderRadius: 8,
									fontSize: 12,
									fontWeight: isActive ? 700 : 500,
									textTransform: "capitalize",
									cursor: "pointer",
									background: isActive ? `${t.primaryBrand}1A` : "transparent",
									color: isActive ? t.primaryBrand : t.text,
									border: "none",
									textAlign: "left",
									transition: "background 0.12s",
								}}
								onMouseEnter={(e) => {
									if (!isActive) e.currentTarget.style.background = t.card2;
								}}
								onMouseLeave={(e) => {
									if (!isActive) e.currentTarget.style.background = "transparent";
								}}
							>
								<span>{f}</span>
								{isActive && (
									<i
										className="ti ti-check"
										style={{ fontSize: 14, color: t.primaryBrand }}
										aria-hidden="true"
									/>
								)}
							</button>
						);
					})}

					{hasActive && (
						<>
							<div
								style={{
									height: 1,
									background: t.divider1,
									margin: "4px 0",
								}}
							/>
							<button
								onClick={() => {
									onFilter("all");
									setOpen(false);
								}}
								style={{
									display: "flex",
									alignItems: "center",
									gap: 6,
									width: "100%",
									padding: "8px 10px",
									borderRadius: 8,
									fontSize: 12,
									fontWeight: 600,
									cursor: "pointer",
									background: "transparent",
									color: t.textSecondary,
									border: "none",
									textAlign: "left",
								}}
							>
								<i className="ti ti-x" style={{ fontSize: 13 }} aria-hidden="true" />
								Clear filters
							</button>
						</>
					)}
				</div>
			)}
		</div>
	);
}

// ─── Alert Card ──────────────────────────────────────────────────────────────
function AlertCard({ alert, selected, onSelect, t, isDark }) {
	const typeStyles = getTypeStyles(t, isDark)[alert.type];

	return (
		<div
			onClick={() => onSelect(alert.id)}
			style={{
				borderRadius: 10,
				padding: "14px 16px",
				cursor: "pointer",
				position: "relative",
				overflow: "hidden",
				transition: "all 0.15s",
				...typeStyles.cardBorder,
				...(selected ? typeStyles.ring : {}),
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
				<span
					style={{
						fontSize: 10,
						fontWeight: 700,
						textTransform: "uppercase",
						letterSpacing: "0.08em",
						padding: "2px 8px",
						borderRadius: 4,
						...typeStyles.badge,
					}}
				>
					{alert.type}
				</span>
				<span
					style={{
						fontSize: 11,
						padding: "2px 8px",
						borderRadius: 4,
						background: isDark ? "#30303080" : t.card2,
						border: `1px solid ${t.divider1}`,
						color: t.textSecondary,
					}}
				>
					{alert.subtype}
				</span>
				<div style={{ marginLeft: "auto", textAlign: "right" }}>
					<div style={{ fontSize: 10, color: t.textSecondary }}>{alert.time}</div>
					<div style={{ fontSize: 9, color: t.textSecondary }}>({alert.ago})</div>
				</div>
			</div>

			<div
				style={{ fontSize: 13, fontWeight: 500, color: t.text, lineHeight: 1.4, marginBottom: 6 }}
			>
				{alert.msg}
			</div>
			<div style={{ fontSize: 11, color: t.textSecondary, marginBottom: 10 }}>{alert.loc}</div>

			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 6,
						fontSize: 12,
						fontWeight: 600,
						color: t.textSecondary,
					}}
				>
					<span
						style={{
							width: 6,
							height: 6,
							borderRadius: "50%",
							display: "inline-block",
							background: typeStyles.dot,
						}}
					/>
					{alert.device}
				</div>
				{alert.type === "acknowledged" ? (
					<span
						style={{
							fontSize: 11,
							border: `1px solid ${t.green}44`,
							color: t.green,
							padding: "4px 14px",
							borderRadius: 20,
						}}
					>
						✓ Acknowledged
					</span>
				) : (
					<button
						style={{
							fontSize: 11,
							border: `1px solid ${t.primaryBrand}66`,
							color: t.primaryBrand,
							padding: "4px 14px",
							borderRadius: 20,
							background: "transparent",
							cursor: "pointer",
							transition: "all 0.15s",
						}}
					>
						Acknowledge
					</button>
				)}
			</div>
		</div>
	);
}

// ─── Alerts Panel ─────────────────────────────────────────────────────────
function AlertsPanel({ alerts, selectedId, onSelect, filter, t, isDark }) {
	const filtered = filter === "all" ? alerts : alerts.filter((a) => a.type === filter);

	return (
		<div style={{ display: "flex", flexDirection: "column", width: "60%" }}>
			{/* Search bar — filters now live in ScreenHeader */}
			<div
				style={{
					padding: "12px 20px",
					// borderBottom: `1px solid ${t.divider1}`,
					display: "flex",
					alignItems: "center",
					gap: 12,
					// background: isDark ? "#1A1A1A" : t.secondary,
				}}
			>
				<div style={{ flex: 1, position: "relative" }}>
					<span
						style={{
							position: "absolute",
							left: 12,
							top: "50%",
							transform: "translateY(-50%)",
							color: t.textSecondary,
							fontSize: 14,
						}}
					>
						<SearchIcon />
					</span>
					<input
						type="text"
						placeholder="Search alerts, devices, locations…"
						style={{
							width: "100%",
							boxSizing: "border-box",
							background: isDark ? "#2A2A2A" : t.card2,
							border: `1px solid ${t.divider1}`,
							borderRadius: 20,
							padding: "6px 12px 6px 32px",
							fontSize: 12,
							color: t.text,
							outline: "none",
						}}
					/>
				</div>

				{filter !== "all" && (
					<div
						style={{
							display: "inline-flex",
							alignItems: "center",
							gap: 6,
							fontSize: 11,
							color: t.textSecondary,
						}}
					>
						<span>Showing:</span>
						<span
							style={{
								padding: "2px 8px",
								borderRadius: 20,
								background: `${t.primaryBrand}1A`,
								color: t.primaryBrand,
								fontWeight: 600,
								textTransform: "capitalize",
							}}
						>
							{filter}
						</span>
					</div>
				)}
			</div>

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
}

// ─── Device Card ─────────────────────────────────────────────────────────────
function DeviceCard({ device, isCriticalAlert, t, isDark }) {
	const statusPill = getStatusPill(device.status, t);
	const isWarning = device.status === "warning";
	const metricColor = isWarning ? t.yellow : t.green;

	return (
		<div
			style={{
				margin: "6px 12px",
				borderRadius: 8,
				border: isCriticalAlert ? `1px solid ${t.red}44` : `1px solid ${t.divider1}`,
				padding: "10px 12px",
				background: isCriticalAlert
					? isDark
						? `${t.redVeryLight}`
						: `${t.redSubtleBg}`
					: isDark
						? "#2A2A2A"
						: t.card2,
				transition: "border-color 0.15s",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 6,
				}}
			>
				<span style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{device.id}</span>
				<span
					style={{
						fontSize: 10,
						fontWeight: 600,
						padding: "2px 8px",
						borderRadius: 20,
						...statusPill,
					}}
				>
					{device.status.toUpperCase()}
				</span>
			</div>

			<div style={{ fontSize: 10, color: t.textSecondary, marginBottom: 6 }}>📍 {device.loc}</div>

			{isCriticalAlert ? (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 6 }}>
					{[
						["Type", device.type, t.text],
						["Last seen", device.lastSeen, t.primaryBrand],
					].map(([lbl, val, color]) => (
						<div
							key={lbl}
							style={{
								background: isDark ? "#1A1A1A" : t.card1,
								border: `1px solid ${t.divider1}`,
								borderRadius: 6,
								padding: "6px 8px",
							}}
						>
							<div style={{ fontSize: 9, color: t.textSecondary, marginBottom: 2 }}>{lbl}</div>
							<div style={{ fontSize: 11, fontWeight: 600, color }}>{val}</div>
						</div>
					))}
				</div>
			) : (
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 6 }}>
					{[
						["Voltage", device.voltage],
						["Current", device.current],
					].map(([lbl, val]) => (
						<div
							key={lbl}
							style={{
								background: isDark ? "#1A1A1A" : t.card1,
								border: `1px solid ${t.divider1}`,
								borderRadius: 6,
								padding: "6px 8px",
							}}
						>
							<div style={{ fontSize: 9, color: t.textSecondary, marginBottom: 2 }}>{lbl}</div>
							<div style={{ fontSize: 11, fontWeight: 600, color: metricColor }}>{val}</div>
						</div>
					))}
				</div>
			)}

			{isCriticalAlert ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 6,
						background: isDark ? `${t.red}15` : t.redVeryLight,
						border: `1px dashed ${t.red}44`,
						borderRadius: 6,
						padding: "4px 8px",
						fontSize: 10,
						color: t.red,
						marginTop: 6,
					}}
				>
					📡 No heartbeat — device data unavailable
				</div>
			) : (
				<div style={{ fontSize: 10, color: t.textSecondary }}>🕐 Last seen: {device.lastSeen}</div>
			)}
		</div>
	);
}

// ─── Detail Panel ──────────────────────────────────────────────────────────
function DetailPanel({ alert, t, isDark }) {
	if (!alert) {
		return (
			<div
				style={{
					flex: 1,
					background: isDark ? "#181818" : t.background,
					borderLeft: `1px solid ${t.divider1}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: t.textSecondary,
					fontSize: 14,
				}}
			>
				👆 Click an alert to view details
			</div>
		);
	}

	const typeStyles = getTypeStyles(t, isDark)[alert.type];
	const isCritical = alert.type === "critical";

	const infoRows = [
		["Voltage", alert.info.voltage],
		["Current", alert.info.current],
		["Threshold", alert.info.threshold],
		["Duration", alert.info.duration],
	];

	return (
		<div
			style={{
				flex: 1,
				background: isDark ? "#181818" : t.background,
				borderLeft: `1px solid ${t.divider1}`,
				overflowY: "auto",
				display: "flex",
				flexDirection: "column",
				minWidth: 0,
			}}
		>
			<div
				style={{
					padding: "16px",
					borderBottom: `1px solid ${t.divider1}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<span
					style={{
						fontSize: 14,
						fontWeight: 600,
						color: t.text,
						overflow: "hidden",
						textOverflow: "ellipsis",
						whiteSpace: "nowrap",
					}}
				>
					{alert.subtype} — {alert.device}
				</span>
				<span
					style={{
						fontSize: 10,
						fontWeight: 700,
						textTransform: "uppercase",
						letterSpacing: "0.08em",
						padding: "4px 12px",
						borderRadius: 20,
						marginLeft: 8,
						flexShrink: 0,
						...typeStyles.badge,
					}}
				>
					{alert.type}
				</span>
			</div>

			<div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.divider1}` }}>
				<div
					style={{
						fontSize: 11,
						fontWeight: 600,
						color: t.textSecondary,
						textTransform: "uppercase",
						letterSpacing: "0.1em",
						marginBottom: 10,
					}}
				>
					ℹ️ Alert Info
				</div>
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
					{infoRows.map(([label, val]) => (
						<div
							key={label}
							style={{
								background: isDark ? "#2A2A2A" : t.card1,
								border: `1px solid ${t.divider1}`,
								borderRadius: 8,
								padding: "8px 10px",
							}}
						>
							<div style={{ fontSize: 10, color: t.textSecondary, marginBottom: 2 }}>{label}</div>
							<div
								style={{
									fontSize: 13,
									fontWeight: 600,
									color: label === "Threshold" || label === "Duration" ? t.text : typeStyles.valColor,
								}}
							>
								{val}
							</div>
						</div>
					))}
				</div>
			</div>

			<div style={{ padding: "14px 16px", borderBottom: `1px solid ${t.divider1}` }}>
				<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
					<div>
						<div
							style={{
								fontSize: 11,
								fontWeight: 600,
								color: t.textSecondary,
								textTransform: "uppercase",
								letterSpacing: "0.1em",
								marginBottom: 8,
							}}
						>
							❓ Why this happens
						</div>
						<ul
							style={{
								listStyle: "none",
								padding: 0,
								margin: 0,
								display: "flex",
								flexDirection: "column",
								gap: 6,
							}}
						>
							{alert.why.map((w, i) => (
								<li
									key={i}
									style={{
										display: "flex",
										gap: 6,
										fontSize: 11,
										color: t.textSecondary,
										lineHeight: 1.4,
									}}
								>
									<span style={{ color: t.textSecondary, flexShrink: 0, marginTop: 2 }}>•</span> {w}
								</li>
							))}
						</ul>
					</div>
					<div>
						<div
							style={{
								fontSize: 11,
								fontWeight: 600,
								color: t.textSecondary,
								textTransform: "uppercase",
								letterSpacing: "0.1em",
								marginBottom: 8,
							}}
						>
							🛡️ Recommended actions
						</div>
						<ul
							style={{
								listStyle: "none",
								padding: 0,
								margin: 0,
								display: "flex",
								flexDirection: "column",
								gap: 6,
							}}
						>
							{alert.actions.map((ac, i) => (
								<li
									key={i}
									style={{
										display: "flex",
										gap: 6,
										fontSize: 11,
										color: t.textSecondary,
										lineHeight: 1.4,
									}}
								>
									<span style={{ color: t.green, flexShrink: 0, marginTop: 2 }}>✓</span> {ac}
								</li>
							))}
						</ul>
					</div>
				</div>
			</div>

			<div>
				<div
					style={{
						padding: "10px 16px",
						borderBottom: `1px solid ${t.divider1}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<span
						style={{
							fontSize: 11,
							fontWeight: 700,
							color: t.textSecondary,
							textTransform: "uppercase",
							letterSpacing: "0.1em",
						}}
					>
						🖥️ Affected Devices — {alert.loc.split(">")[0].trim()}
					</span>
					<span
						style={{
							fontSize: 10,
							background: isDark ? "#3A2A1060" : t.primaryLight,
							border: `1px solid ${t.primaryBrand}44`,
							color: t.primaryBrand,
							padding: "2px 8px",
							borderRadius: 20,
						}}
					>
						{alert.devices.length} devices
					</span>
				</div>
				<div style={{ paddingBottom: 12 }}>
					{alert.devices.map((d) => (
						<DeviceCard key={d.id} device={d} isCriticalAlert={isCritical} t={t} isDark={isDark} />
					))}
				</div>
			</div>
		</div>
	);
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function RecentAlertsScreen() {
	const [selectedId, setSelectedId] = useState("a1");
	const [filter, setFilter] = useState("all");
	const [isDark] = useState(true);
	const { theme } = useTheme();
	const t = theme.colors;
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);

	const selectedAlert = ALERTS.find((a) => a.id === selectedId) ?? null;
	const isDesktop = width >= 1024;

	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100vh",
				minHeight: 600,
				color: t.text,
				overflow: "hidden",
				background: t.background,
				fontFamily: "'DM Sans', system-ui, sans-serif",
				fontSize: 13,
				transition: "background 0.2s, color 0.2s",
			}}
		>
			<ScreenHeader
				title="Alerts"
				subtitle={isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null}
				rightSlot={<FilterDropdown filter={filter} onFilter={setFilter} t={t} isDark={isDark} />}
			/>

			<div style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden" }}>
				<AlertsPanel
					alerts={ALERTS}
					selectedId={selectedId}
					onSelect={setSelectedId}
					filter={filter}
					t={t}
					isDark={isDark}
				/>
				<DetailPanel alert={selectedAlert} t={t} isDark={isDark} />
			</div>
		</div>
	);
}
