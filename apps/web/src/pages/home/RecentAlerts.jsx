import { useTheme } from "@innomate/theme";
import { useEffect, useRef, useState } from "react";
import ScreenHeader from "../../components/common/ScreenHeader";
import { elementProps, SearchIcon } from "@packages/shared";
import DetailPanel from "../../components/recentAlertsScreen/DetailPanel";
import AlertsPanel from "../../components/recentAlertsScreen/AlertPanel";
import FilterDropdown from "../../components/recentAlertsScreen/FilterDropdown";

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

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function RecentAlertsScreen() {
	const [selectedId, setSelectedId] = useState("a1");
	const [filter, setFilter] = useState("all");
	const { theme } = useTheme();
	const t = theme.colors;
	const isDark = theme.mode === "dark";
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
