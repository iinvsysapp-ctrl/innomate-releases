import { useTheme } from "@innomate/theme";
import { useState, useEffect, useRef, useCallback } from "react";
import FactoryImage from "../../assets/factory_image.jpg";

/* ---------- Inject layout/animation CSS (no color vars) ---------- */
const GLOBAL_CSS = `
body {
  font-family: sans-serif;
  min-height: 100vh;
}

.font-head { font-family: sans-serif; }
.font-mono { font-family: sans-serif; letter-spacing: 0.04em; }

.grid-bg {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}

/* Badge base */
.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-family: sans-serif;
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-weight: 600;
}

/* Nav tab base */
.ntab {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 10px;
  font-family: sans-serif;
  font-size: 11px;
  letter-spacing: 0.10em;
  text-transform: uppercase;
  cursor: pointer;
  border: none;
  background: transparent;
  transition: background 0.15s, color 0.15s;
}

/* Ticker */
.ticker-track {
  display: flex;
  gap: 32px;
  white-space: nowrap;
  animation: tickerScroll 28s linear infinite;
}
.ticker-track:hover { animation-play-state: paused; }
@keyframes tickerScroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}

/* KPI rail */
.kpi .rail {
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 3px;
  opacity: 0.6;
}

/* Shimmer */
.shimmer {
  position: relative;
  overflow: hidden;
}
.shimmer::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 30%, rgba(255,255,255,0.25) 50%, transparent 70%);
  animation: shimmerMove 2.2s ease-in-out infinite;
}
@keyframes shimmerMove {
  from { transform: translateX(-100%); }
  to   { transform: translateX(100%); }
}

/* Dot blink */
.dot-blink {
  animation: dotBlink 1.6s ease-in-out infinite;
}
@keyframes dotBlink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.25; }
}

/* Logo pulse */
.logo-pulse {
  animation: logoPulse 3s ease-in-out infinite;
}
@keyframes logoPulse {
  0%, 100% { box-shadow: 0 0 0 0 transparent; }
  50%       { box-shadow: 0 0 10px 2px currentColor; }
}

/* HR anim header */
.hr-anim { position: relative; }
.hr-anim::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, #e87722 0%, #2a7de1 50%, #22a86e 100%);
  animation: hrScan 4s linear infinite;
  background-size: 200% 100%;
}
@keyframes hrScan {
  0%   { background-position: 0% 0%; }
  100% { background-position: 200% 0%; }
}

/* Proto badge pulse */
.proto-b {
  animation: protoPulse 3s ease-in-out infinite;
}
@keyframes protoPulse {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.6; }
}

/* Alert rows */
.alert-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 10px;
}

/* Slide-in */
.slide-in {
  animation: slideIn 0.3s ease-out both;
}
@keyframes slideIn {
  from { opacity: 0; transform: translateY(-6px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Ring pulse */
@keyframes ringPulse {
  0%   { transform: scale(1); opacity: 0.6; }
  100% { transform: scale(2.6); opacity: 0; }
}

/* Layout helpers */
.flex { display: flex; }
.flex-col { flex-direction: column; }
.flex-1 { flex: 1; }
.flex-wrap { flex-wrap: wrap; }
.flex-nowrap { flex-wrap: nowrap; }
.items-center { align-items: center; }
.items-start  { align-items: flex-start; }
.items-baseline { align-items: baseline; }
.justify-between { justify-content: space-between; }
.justify-end { justify-content: flex-end; }
.shrink-0 { flex-shrink: 0; }
.min-w-0 { min-width: 0; }

.grid { display: grid; }
.place-items-center { place-items: center; }
.overflow-hidden { overflow: hidden; }
.overflow-y-auto { overflow-y: auto; }
.relative { position: relative; }
.absolute { position: absolute; }
.inset-0 { inset: 0; }

.w-full  { width: 100%; }
.h-full  { height: 100%; }
.mx-auto { margin-left: auto; margin-right: auto; }
.w-9  { width: 36px; }
.h-9  { height: 36px; }
.w-8  { width: 32px; }
.h-8  { height: 32px; }
.w-2  { width: 8px; }
.h-2  { height: 8px; }
.w-4  { width: 16px; }
.h-4  { height: 16px; }
.w-5  { width: 20px; }
.h-5  { height: 20px; }

.rounded    { border-radius: 6px; }
.rounded-md { border-radius: 8px; }
.rounded-sm { border-radius: 3px; }
.rounded-full { border-radius: 9999px; }

.p-3    { padding: 12px; }
.p-2    { padding: 8px; }
.p-2\\.5 { padding: 10px; }
.p-0    { padding: 0; }
.px-2   { padding-left: 8px; padding-right: 8px; }
.px-3   { padding-left: 12px; padding-right: 12px; }
.px-4   { padding-left: 16px; padding-right: 16px; }
.py-1   { padding-top: 4px; padding-bottom: 4px; }
.py-2   { padding-top: 8px; padding-bottom: 8px; }
.pt-3\\.5 { padding-top: 14px; }
.pb-2   { padding-bottom: 8px; }

.m-0 { margin: 0; }
.mb-1 { margin-bottom: 4px; }
.mb-2 { margin-bottom: 8px; }
.mb-3 { margin-bottom: 12px; }
.mb-4 { margin-bottom: 16px; }
.ml-1 { margin-left: 4px; }
.mr-2 { margin-right: 8px; }
.mt-1 { margin-top: 4px; }
.mt-2 { margin-top: 8px; }
.mt-3 { margin-top: 12px; }
.mx-4 { margin-left: 16px; margin-right: 16px; }

.gap-1   { gap: 4px; }
.gap-2   { gap: 8px; }
.gap-3   { gap: 12px; }
.gap-4   { gap: 16px; }
.gap-5   { gap: 20px; }
.gap-6   { gap: 24px; }

.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }

.text-center  { text-align: center; }
.text-left    { text-align: left; }
.uppercase    { text-transform: uppercase; }
.whitespace-nowrap { white-space: nowrap; }
.leading-none { line-height: 1; }
.leading-snug { line-height: 1.375; }

.font-bold    { font-weight: 700; }
.font-semibold { font-weight: 600; }

.tracking-wide { letter-spacing: 0.025em; }

.text-xs   { font-size: 12px; }
.text-sm   { font-size: 14px; }
.text-base { font-size: 16px; }
.text-lg   { font-size: 18px; }

.object-cover { object-fit: cover; }
.hidden { display: none; }
@media (min-width: 768px) {
  .md\\:flex { display: flex; }
}
.inline-flex { display: inline-flex; }
.block { display: block; }
.pointer-events-none { pointer-events: none; }
.fill-current { fill: currentColor; }
.opacity-40 { opacity: 0.4; }
.mix-blend-overlay { mix-blend-mode: overlay; }
.max-h-\\[420px\\] { max-height: 420px; }
`;

/* ---------- Inject CSS ---------- */
function useGlobalCSS() {
	useEffect(() => {
		const existing = document.getElementById("ibms-style");
		if (existing) return;
		const tag = document.createElement("style");
		tag.id = "ibms-style";
		tag.textContent = GLOBAL_CSS;
		document.head.appendChild(tag);
		return () => tag.remove();
	}, []);
}

/* ---------- Load Chart.js from CDN ---------- */
function useChartJS() {
	const [ready, setReady] = useState(typeof window !== "undefined" && !!window.Chart);
	useEffect(() => {
		if (window.Chart) {
			setReady(true);
			return;
		}
		const s = document.createElement("script");
		s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js";
		s.onload = () => setReady(true);
		document.head.appendChild(s);
	}, []);
	return ready;
}

/* ---------- Helpers ---------- */
const fmtNum = (v) => (v >= 1000 ? v.toLocaleString() : String(v));

const useInterval = (fn, ms) => {
	const fnRef = useRef(fn);
	useEffect(() => {
		fnRef.current = fn;
	}, [fn]);
	useEffect(() => {
		const id = setInterval(() => fnRef.current(), ms);
		return () => clearInterval(id);
	}, [ms]);
};

/* ---------- Animated counter ---------- */
const AnimatedNumber = ({ target, duration = 1800 }) => {
	const [v, setV] = useState(0);
	useEffect(() => {
		const start = Date.now();
		let raf;
		const step = () => {
			const p = Math.min((Date.now() - start) / duration, 1);
			const ease = 1 - Math.pow(1 - p, 3);
			setV(Math.round(target * ease));
			if (p < 1) raf = requestAnimationFrame(step);
		};
		step();
		return () => cancelAnimationFrame(raf);
	}, [target, duration]);
	return <span>{fmtNum(v)}</span>;
};

/* ---------- Live clock ---------- */
const useClock = () => {
	const [t, setT] = useState(() => new Date());
	useInterval(() => setT(new Date()), 1000);
	return t.toLocaleTimeString("en-IN", { hour12: false });
};

/* ---------- Atoms ---------- */
const Badge = ({ kind = "info", children, theme }) => {
	const c = theme.colors;
	const map = {
		info: { background: c.blueVeryLight, color: c.blueIcon },
		ok: { background: c.greenHierarchy1, color: c.greenHierarchy2 },
		warn: { background: c.primaryLight, color: c.brown },
		danger: { background: c.redVeryLight, color: c.red },
	};
	return (
		<span className="badge" style={map[kind] || map.info}>
			{children}
		</span>
	);
};

const CardTitle = ({ children, theme }) => (
	<div
		className="font-head font-semibold"
		style={{
			fontSize: 13,
			letterSpacing: "0.12em",
			textTransform: "uppercase",
			color: theme.colors.primaryBrand,
		}}
	>
		{children}
	</div>
);

const Card = ({ children, className = "", theme }) => (
	<div className={`rounded-md p-3 ${className}`} style={{ background: theme.colors.card1 }}>
		{children}
	</div>
);

/* ---------- Header ---------- */
const Header = ({ theme, clock }) => {
	const c = theme.colors;
	const tabs = ["Overview", "Energy", "Machines", "Network", "Reports"];
	const [active, setActive] = useState("Overview");

	return (
		<div
			className="hr-anim flex items-center justify-between gap-4 px-4 py-2 mb-3 rounded-md overflow-hidden"
			style={{ background: c.card1, flexWrap: "wrap" }}
		>
			{/* Left — logo + wordmark */}
			<div className="flex items-center gap-3">
				<div
					className="logo-pulse w-9 h-9 rounded grid place-items-center"
					style={{ color: c.primaryBrand }}
				>
					<svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
						<path
							d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
							stroke="currentColor"
							strokeWidth="1.5"
							fill="none"
						/>
					</svg>
				</div>
				<div>
					<div
						className="font-head font-bold uppercase"
						style={{ letterSpacing: "0.18em", fontSize: 16, color: c.primaryBrand }}
					>
						IInvsys
					</div>
					<div className="font-mono text-[10px] tracking-[0.12em] text-secondary">
						INDUSTRIAL INTELLIGENCE
					</div>
				</div>
			</div>

			{/* Right — nav + status + clock */}
			<div className="flex items-center gap-4" style={{ flexWrap: "wrap" }}>
				<nav className="hidden md:flex gap-1 mr-2">
					{tabs.map((t) => (
						<button
							key={t}
							onClick={() => setActive(t)}
							className="ntab"
							style={{
								color: active === t ? "#000" : c.textSecondary,
								background: active === t ? c.primaryLight : "transparent",
							}}
							onMouseEnter={(e) => {
								if (active !== t) {
									e.currentTarget.style.background = c.card2;
									e.currentTarget.style.color = c.textPrimary;
								}
							}}
							onMouseLeave={(e) => {
								if (active !== t) {
									e.currentTarget.style.background = "transparent";
									e.currentTarget.style.color = c.textSecondary;
								}
							}}
						>
							{t}
						</button>
					))}
				</nav>

				<div className="flex items-center gap-2">
					<span
						className="w-2 h-2 rounded-full dot-blink"
						style={{ background: c.green, boxShadow: `0 0 6px ${c.green}` }}
					/>
					<span
						className="font-mono"
						style={{ fontSize: 11, letterSpacing: "0.10em", color: c.greenHierarchy2 }}
					>
						ALL SYSTEMS ONLINE
					</span>
				</div>

				<div className="font-mono text-xs" style={{ color: c.textSecondary }}>
					{clock}
				</div>
			</div>
		</div>
	);
};

/* ---------- Ticker ---------- */
const Ticker = ({ theme }) => {
	const c = theme.colors;
	const items = [
		["TOTAL kWh", "2,847"],
		["POWER FACTOR", "0.94"],
		["FREQUENCY", "49.98 Hz"],
		["CO LEVEL", "12 ppm"],
		["AIR QUALITY", "GOOD"],
		["FIBER RING", "INTACT"],
		["AMBIENT TEMP", "38°C"],
		["UPTIME", "99.7%"],
	];
	const all = [...items, ...items];
	return (
		<div className="overflow-hidden rounded-md mb-3 px-3 py-1" style={{ background: c.card1 }}>
			<div className="ticker-track font-mono" style={{ fontSize: 10 }}>
				{all.map(([k, v], i) => (
					<span key={i} className="flex" style={{ gap: 6 }}>
						<span style={{ color: c.textSecondary }}>{k}</span>
						<span style={{ color: c.primaryBrand }}>{v}</span>
					</span>
				))}
			</div>
		</div>
	);
};

/* ---------- KPI ---------- */
const KPI = ({ label, value, suffix, delta, deltaColor, barPct, barColor, theme }) => {
	const c = theme.colors;
	return (
		<div
			className="kpi relative overflow-hidden rounded-md p-3"
			style={{ background: c.card1, cursor: "default" }}
			onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-2px)")}
			onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
		>
			<div
				className="font-mono uppercase mb-1"
				style={{ fontSize: 9, letterSpacing: "0.15em", color: c.textSecondary }}
			>
				{label}
			</div>
			<div
				className="font-head font-bold leading-none"
				style={{ fontSize: 26, color: c.textPrimary }}
			>
				<AnimatedNumber target={value} />
				<span style={{ fontSize: 11, color: c.textSecondary }}>{suffix}</span>
			</div>
			<div
				className="font-mono mt-1"
				style={{ fontSize: 10, color: deltaColor || c.greenHierarchy2 }}
			>
				{delta}
			</div>
			<div className="rounded mt-2 overflow-hidden" style={{ height: 4, background: c.card3 }}>
				<div
					className="shimmer h-full rounded"
					style={{ width: `${barPct}%`, background: barColor }}
				/>
			</div>
			<div className="rail" style={{ background: barColor }} />
		</div>
	);
};

/* ---------- Phase tile ---------- */
const PhaseTile = ({ label, color, voltState, ampState, theme }) => (
	<div className="rounded p-2 text-center" style={{ background: theme.colors.card2 }}>
		<div
			className="font-mono"
			style={{
				fontSize: 9,
				letterSpacing: "0.10em",
				color: theme.colors.textSecondary,
				marginBottom: 4,
			}}
		>
			{label}
		</div>
		<div className="font-head font-bold" style={{ fontSize: 20, color }}>
			{voltState}
		</div>
		<div style={{ fontSize: 9, color: theme.colors.textSecondary }}>Volts</div>
		<div className="font-mono" style={{ fontSize: 9, color: theme.colors.textSecondary }}>
			{ampState} A
		</div>
	</div>
);

/* ---------- Energy Card ---------- */
const EnergyCard = ({ phase, kwh, theme, chartReady }) => {
	const c = theme.colors;
	const ref = useRef(null);
	const chartRef = useRef(null);

	const build = useCallback(() => {
		if (!ref.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}

		const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
		const base = [
			82, 71, 65, 60, 58, 62, 75, 88, 96, 102, 108, 112, 115, 118, 112, 108, 105, 98, 94, 88, 85,
			82, 80, 78,
		];
		const now = new Date().getHours();
		const data = base.map((v, i) => (i <= now ? v + (Math.random() * 6 - 3) : null));

		chartRef.current = new window.Chart(ref.current, {
			type: "line",
			data: {
				labels,
				datasets: [
					{
						data,
						borderColor: c.blue,
						backgroundColor: c.blue + "22",
						fill: true,
						tension: 0.4,
						pointRadius: 0,
						spanGaps: false,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					x: {
						ticks: {
							color: c.textSecondary,
							font: { size: 8 },
							maxRotation: 0,
							autoSkip: true,
							maxTicksLimit: 6,
						},
						grid: { color: c.divider1 + "44" },
						border: { display: false },
					},
					y: {
						ticks: { color: c.textSecondary, font: { size: 8 } },
						grid: { color: c.divider1 + "44" },
						border: { display: false },
					},
				},
			},
		});
	}, [theme]);

	useEffect(() => {
		if (!chartReady) return;
		build();
		return () => {
			if (chartRef.current) {
				chartRef.current.destroy();
				chartRef.current = null;
			}
		};
	}, [build, chartReady]);

	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>⚡ Energy Metering</CardTitle>
				<Badge kind="info" theme={theme}>
					LIVE MFM
				</Badge>
			</div>
			<div className="grid grid-cols-3 gap-2">
				<PhaseTile
					label="PHASE L1"
					color={c.blueIcon}
					voltState={phase.l1.v}
					ampState={phase.l1.a}
					theme={theme}
				/>
				<PhaseTile
					label="PHASE L2"
					color={c.green}
					voltState={phase.l2.v}
					ampState={phase.l2.a}
					theme={theme}
				/>
				<PhaseTile
					label="PHASE L3"
					color={c.yellow}
					voltState={phase.l3.v}
					ampState={phase.l3.a}
					theme={theme}
				/>
			</div>
			<div className="relative w-full" style={{ height: 140, marginTop: 12 }}>
				<canvas ref={ref} style={{ width: "100%", height: "100%" }} />
			</div>
			<div className="flex justify-between mt-2">
				<div className="text-center">
					<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
						FREQUENCY
					</div>
					<div className="font-head font-bold text-base" style={{ color: c.blueIcon }}>
						49.98<span style={{ fontSize: 10, color: c.textSecondary }}> Hz</span>
					</div>
				</div>
				<div className="text-center">
					<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
						POWER FACTOR
					</div>
					<div className="font-head font-bold text-base" style={{ color: c.green }}>
						0.94
					</div>
				</div>
				<div className="text-center">
					<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
						TOTAL kWh
					</div>
					<div className="font-head font-bold text-base" style={{ color: c.primaryBrand }}>
						{kwh.toLocaleString()}
					</div>
				</div>
			</div>
		</Card>
	);
};

/* ---------- Machine Row ---------- */
const MachineRow = ({
	icon,
	iconBg,
	name,
	meta,
	metaColor,
	barPct,
	barColor,
	statusDot,
	statusLabel,
	statusColor,
	active,
	theme,
}) => {
	const c = theme.colors;
	return (
		<div
			className="flex items-center gap-2 px-2 py-2 rounded"
			style={{ background: active ? c.primaryLight : c.card2 }}
		>
			<div
				className="w-8 h-8 rounded grid place-items-center text-base shrink-0"
				style={{ background: iconBg }}
			>
				{icon}
			</div>
			<div className="flex-1 min-w-0">
				<div className="font-head font-semibold" style={{ fontSize: 11, color: c.textPrimary }}>
					{name}
				</div>
				<div className="font-mono" style={{ fontSize: 9, color: metaColor || c.textSecondary }}>
					{meta}
				</div>
				<div className="rounded mt-1 overflow-hidden" style={{ height: 4, background: c.card3 }}>
					<div className="h-full rounded" style={{ width: `${barPct}%`, background: barColor }} />
				</div>
			</div>
			<div className="flex items-center gap-1 font-mono" style={{ fontSize: 9 }}>
				<span
					className={`rounded-full ${statusDot ? "dot-blink" : ""}`}
					style={{ width: 8, height: 8, background: statusColor, display: "inline-block" }}
				/>
				<span style={{ color: statusColor }}>{statusLabel}</span>
			</div>
		</div>
	);
};

const MachineStatusCard = ({ theme }) => {
	const c = theme.colors;
	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>⚙ Machine Status</CardTitle>
				<Badge kind="ok" theme={theme}>
					14 ACTIVE
				</Badge>
			</div>
			<div className="flex flex-col gap-2">
				<MachineRow
					theme={theme}
					icon="🌀"
					iconBg={c.blueVeryLight}
					name="HVLS Fan Array"
					meta="Runtime: 4,820 hrs · Next svc: 180 hrs"
					barPct={96}
					barColor={c.blue}
					statusDot
					statusLabel="RUN"
					statusColor={c.greenHierarchy2}
				/>
				<MachineRow
					theme={theme}
					icon="💧"
					iconBg={c.greenLight}
					name="3-Phase Pump A"
					meta="Runtime: 3,210 hrs · Load: 78%"
					barPct={78}
					barColor={c.green}
					statusDot
					statusLabel="RUN"
					statusColor={c.greenHierarchy2}
				/>
				<MachineRow
					theme={theme}
					icon="🔧"
					iconBg={c.primaryLight}
					name="Compressor Unit B"
					active
					meta="⚠ PF anomaly detected · Maint due"
					metaColor={c.brown}
					barPct={45}
					barColor={c.primaryBrand}
					statusDot
					statusLabel="WARN"
					statusColor={c.brown}
				/>
				<MachineRow
					theme={theme}
					icon="💡"
					iconBg={c.primaryLight}
					name="High Mast Lights"
					meta="Runtime: 1,540 hrs · 24/24 active"
					barPct={100}
					barColor={c.yellow}
					statusDot
					statusLabel="ON"
					statusColor={c.greenHierarchy2}
				/>
				<MachineRow
					theme={theme}
					icon="🔩"
					iconBg={c.cardPassive}
					name="Motor Drive C"
					meta="Standby · Last run: 2h ago"
					barPct={0}
					barColor={c.textSecondary}
					statusDot={false}
					statusLabel="STBY"
					statusColor={c.textSecondary}
				/>
			</div>
		</Card>
	);
};

/* ---------- Gauge ---------- */
const Gauge = ({ value, unit, color, dash, label, theme }) => (
	<div className="flex flex-col items-center gap-1">
		<div className="relative" style={{ width: 90, height: 90 }}>
			<svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
				<circle cx="50" cy="50" r="38" fill="none" stroke={theme.colors.card3} strokeWidth="8" />
				<circle
					cx="50"
					cy="50"
					r="38"
					fill="none"
					stroke={color}
					strokeWidth="8"
					strokeDasharray={`${dash} 239`}
					strokeDashoffset="60"
					strokeLinecap="round"
				/>
				<circle cx="50" cy="50" r="28" fill={theme.colors.card2} />
			</svg>
			<div
				className="absolute"
				style={{
					top: "50%",
					left: "50%",
					transform: "translate(-50%, -45%)",
					textAlign: "center",
				}}
			>
				<div className="font-head font-bold" style={{ fontSize: 17, color }}>
					{value}
				</div>
				<span
					className="font-mono"
					style={{ fontSize: 9, color: theme.colors.textSecondary, display: "block" }}
				>
					{unit}
				</span>
			</div>
		</div>
		<div className="font-mono" style={{ fontSize: 10, color: theme.colors.textSecondary }}>
			{label}
		</div>
	</div>
);

const SafetyTile = ({ icon, label, state, theme }) => {
	const c = theme.colors;
	return (
		<div className="rounded p-2 flex items-center gap-2" style={{ background: c.card2 }}>
			<span style={{ fontSize: 18 }}>{icon}</span>
			<div>
				<div
					className="font-mono"
					style={{ fontSize: 9, letterSpacing: "0.10em", color: c.textSecondary }}
				>
					{label}
				</div>
				<div className="font-head font-bold text-sm" style={{ color: c.greenHierarchy2 }}>
					{state}
				</div>
			</div>
		</div>
	);
};

const EnvironmentCard = ({ env, theme }) => (
	<Card theme={theme}>
		<div className="flex items-center justify-between mb-3">
			<CardTitle theme={theme}>🌡 Environment Sensors</CardTitle>
			<Badge kind="ok" theme={theme}>
				NORMAL
			</Badge>
		</div>
		<div className="grid grid-cols-3 gap-2 mb-3">
			<Gauge
				value={env.temp}
				unit="°C"
				color={theme.colors.yellow}
				dash={180}
				label="TEMPERATURE"
				theme={theme}
			/>
			<Gauge
				value={env.hum}
				unit="%RH"
				color={theme.colors.blueIcon}
				dash={128}
				label="HUMIDITY"
				theme={theme}
			/>
			<Gauge
				value={12}
				unit="ppm"
				color={theme.colors.green}
				dash={28}
				label="CO LEVEL"
				theme={theme}
			/>
		</div>
		<div className="grid grid-cols-2 gap-1">
			<SafetyTile icon="💨" label="SMOKE" state="CLEAR" theme={theme} />
			<SafetyTile icon="🔥" label="FIRE" state="NONE" theme={theme} />
			<SafetyTile icon="💨" label="AIR QUALITY" state="GOOD" theme={theme} />
			<SafetyTile icon="⛽" label="GAS LEAK" state="SAFE" theme={theme} />
		</div>
	</Card>
);

/* ---------- AI Predictive ---------- */
const PredictiveCard = ({ theme }) => {
	const c = theme.colors;
	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>🤖 AI Predictive Maintenance</CardTitle>
				<Badge kind="warn" theme={theme}>
					1 ALERT
				</Badge>
			</div>
			<div className="flex flex-col gap-2">
				<div className="rounded p-2" style={{ background: c.primaryLight }}>
					<div className="flex justify-between items-center mb-1">
						<div className="font-head font-semibold" style={{ fontSize: 11, color: c.brown }}>
							⚠ Compressor B — Mechanical Stress
						</div>
						<Badge kind="warn" theme={theme}>
							URGENT
						</Badge>
					</div>
					<div className="font-mono" style={{ fontSize: 10, color: c.textSecondary }}>
						PF drop: 0.91→0.83 · Predict failure in ~48h
					</div>
					<div className="mt-2 rounded overflow-hidden" style={{ height: 4, background: c.card3 }}>
						<div className="h-full rounded" style={{ width: "83%", background: c.primaryBrand }} />
					</div>
					<div className="font-mono mt-1" style={{ fontSize: 9, color: c.textSecondary }}>
						Health: 83% → Service recommended
					</div>
				</div>

				{[
					{
						name: "Pump A — Next Service",
						meta: "Based on 3,210 actual running hours",
						badge: "info",
						text: "180 HRS",
					},
					{
						name: "HVLS Fan — Healthy",
						meta: "Runtime: 4,820 hrs · PF stable at 0.95",
						badge: "ok",
						text: "GOOD",
					},
					{
						name: "High Mast Lights",
						meta: "Runtime: 1,540 hrs · All 24 units active",
						badge: "ok",
						text: "NOMINAL",
					},
				].map((row, i) => (
					<div key={i} className="rounded p-2" style={{ background: c.card2 }}>
						<div className="flex justify-between items-center">
							<div className="font-head font-semibold" style={{ fontSize: 11, color: c.textPrimary }}>
								{row.name}
							</div>
							<Badge kind={row.badge} theme={theme}>
								{row.text}
							</Badge>
						</div>
						<div className="font-mono mt-1" style={{ fontSize: 10, color: c.textSecondary }}>
							{row.meta}
						</div>
					</div>
				))}
			</div>
		</Card>
	);
};

/* ---------- Network ---------- */
const NetworkCard = ({ theme }) => {
	const c = theme.colors;
	const gridStroke = c.divider1 + "55";

	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>🌐 Network &amp; Connectivity</CardTitle>
				<Badge kind="ok" theme={theme}>
					RING INTACT
				</Badge>
			</div>

			<div
				className="rounded overflow-hidden"
				style={{ height: 150, position: "relative", background: c.card2 }}
			>
				<svg viewBox="0 0 400 150" style={{ width: "100%", height: "100%" }}>
					<defs>
						<pattern id="grid-net" width="20" height="20" patternUnits="userSpaceOnUse">
							<path d="M 20 0 L 0 0 0 20" fill="none" stroke={gridStroke} strokeWidth="0.5" />
						</pattern>
					</defs>
					<rect width="400" height="150" fill={`url(#grid-net)`} />
					<ellipse
						cx="200"
						cy="75"
						rx="160"
						ry="55"
						fill="none"
						stroke={c.primaryBrand}
						strokeOpacity="0.55"
						strokeWidth="1"
						strokeDasharray="4 4"
					>
						<animateTransform
							attributeName="transform"
							type="rotate"
							from="0 200 75"
							to="360 200 75"
							dur="30s"
							repeatCount="indefinite"
						/>
					</ellipse>
					{[
						[200, 75, 50, 40, c.blueIcon],
						[200, 75, 350, 40, c.green],
						[200, 75, 60, 120, c.primaryBrand],
						[200, 75, 340, 120, c.blueIcon],
						[200, 75, 200, 20, c.red],
					].map(([x1, y1, x2, y2, stroke], i) => (
						<line
							key={i}
							x1={x1}
							y1={y1}
							x2={x2}
							y2={y2}
							stroke={stroke}
							strokeOpacity="0.5"
							strokeWidth="1"
						/>
					))}
					<circle
						cx="200"
						cy="75"
						r="9"
						fill={c.primaryLight}
						stroke={c.primaryBrand}
						strokeWidth="1.5"
					/>
					<text
						x="200"
						y="79"
						textAnchor="middle"
						fill={c.primaryBrand}
						fontSize="7"
						fontFamily="sans-serif"
					>
						Industrial Intelligence
					</text>
					{[
						{
							x: 50,
							y: 40,
							fill: c.blueVeryLight,
							stroke: c.blueIcon,
							tx: 50,
							ty: 30,
							txt: "GW-01",
							color: c.blueIcon,
							dur: "2s",
						},
						{
							x: 350,
							y: 40,
							fill: c.greenLight,
							stroke: c.green,
							tx: 350,
							ty: 30,
							txt: "PUMP-A",
							color: c.greenHierarchy2,
							dur: "2.5s",
						},
						{
							x: 60,
							y: 120,
							fill: c.primaryLight,
							stroke: c.primaryBrand,
							tx: 60,
							ty: 135,
							txt: "COMP-B⚠",
							color: c.brown,
							dur: "1.8s",
						},
						{
							x: 340,
							y: 120,
							fill: c.blueVeryLight,
							stroke: c.blueIcon,
							tx: 340,
							ty: 135,
							txt: "LIGHT-24",
							color: c.blueIcon,
							dur: "3s",
						},
						{
							x: 200,
							y: 20,
							fill: c.redVeryLight,
							stroke: c.red,
							tx: 200,
							ty: 12,
							txt: "HVLS-FAN",
							color: c.red,
							dur: "2.2s",
						},
					].map((n, i) => (
						<g key={i}>
							<circle cx={n.x} cy={n.y} r="5" fill={n.fill} stroke={n.stroke} strokeWidth="1">
								<animate attributeName="r" values="5;7;5" dur={n.dur} repeatCount="indefinite" />
							</circle>
							<text
								x={n.tx}
								y={n.ty}
								textAnchor="middle"
								fill={n.color}
								fontSize="6"
								fontFamily="sans-serif"
							>
								{n.txt}
							</text>
						</g>
					))}
				</svg>
			</div>

			<div className="flex gap-1" style={{ flexWrap: "wrap", marginTop: 8 }}>
				{[
					{ label: "MODBUS", bg: c.blueVeryLight, color: c.blueIcon, delay: "0s" },
					{ label: "BACnet", bg: c.greenHierarchy1, color: c.greenHierarchy2, delay: "1s" },
					{ label: "MQTT", bg: c.primaryLight, color: c.brown, delay: "2s" },
				].map((p) => (
					<span
						key={p.label}
						className="proto-b px-2 py-1 rounded font-mono"
						style={{
							fontSize: 10,
							letterSpacing: "0.10em",
							background: p.bg,
							color: p.color,
							animationDelay: p.delay,
						}}
					>
						{p.label}
					</span>
				))}
			</div>

			<div className="grid grid-cols-2 gap-1" style={{ marginTop: 8 }}>
				<div className="rounded p-2" style={{ background: c.card2 }}>
					<div
						className="font-mono"
						style={{ fontSize: 9, letterSpacing: "0.10em", color: c.textSecondary }}
					>
						EDGE NODES
					</div>
					<div className="font-head font-bold" style={{ fontSize: 20, color: c.blueIcon }}>
						7/8
					</div>
					<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
						1 LTE fallback
					</div>
				</div>
				<div className="rounded p-2" style={{ background: c.card2 }}>
					<div
						className="font-mono"
						style={{ fontSize: 9, letterSpacing: "0.10em", color: c.textSecondary }}
					>
						FIBER RING
					</div>
					<div className="font-head font-bold text-base" style={{ color: c.greenHierarchy2 }}>
						INTACT
					</div>
					<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
						10G · 0 breaks
					</div>
				</div>
			</div>
		</Card>
	);
};

/* ---------- Alerts ---------- */
const ALERT_ICONS = { ok: "✓", warn: "⚠", info: "ℹ", danger: "✕" };

const AlertsCard = ({ theme }) => {
	const c = theme.colors;

	const alertBg = {
		ok: c.greenHierarchy1,
		warn: c.primaryLight,
		info: c.blueVeryLight,
		danger: c.redVeryLight,
	};

	const seed = [
		{
			type: "warn",
			msg: "Compressor B: Power factor drop detected. Mechanical stress anomaly — schedule preventive maintenance.",
			time: "12:47:03 · AI Predictive Engine",
		},
		{
			type: "info",
			msg: "Pump A service reminder in 180 running hours based on actual uptime tracking.",
			time: "11:22:15 · Scheduled Maintenance",
		},
		{
			type: "ok",
			msg: "Fiber ring self-healed after temporary interruption at Node SW-04. Network remained live.",
			time: "09:05:44 · OFES Network",
		},
		{
			type: "ok",
			msg: "All 3-phase voltage levels within ±2% tolerance across L1, L2, L3.",
			time: "08:30:00 · Energy Metering MFM",
		},
		{
			type: "info",
			msg: "HVLS Fan automated schedule triggered. Zone 2 ventilation active per timer.",
			time: "06:00:00 · Scheduled Automation",
		},
	];
	const live = [
		{ type: "info", msg: "Edge node GW-03: LTE backup activated, primary fiber route stable." },
		{ type: "ok", msg: "Scheduled automation: Zone 3 pump activated per timer sequence." },
		{
			type: "warn",
			msg: "Ambient temp in Machinery Hall reached 42°C. Ventilation response triggered.",
		},
	];
	const [list, setList] = useState(seed);
	const idx = useRef(0);
	useInterval(() => {
		if (idx.current >= live.length) return;
		const a = live[idx.current++];
		const t = new Date().toLocaleTimeString("en-IN", { hour12: false });
		setList((prev) => [{ ...a, time: `${t} · Live Feed` }, ...prev].slice(0, 8));
	}, 8000);

	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>🔔 Live Alerts &amp; Events</CardTitle>
				<Badge kind="warn" theme={theme}>
					1 CRITICAL
				</Badge>
			</div>
			<div className="flex flex-col gap-1" style={{ maxHeight: 420, overflowY: "auto" }}>
				{list.map((a, i) => (
					<div
						key={`${a.time}-${i}`}
						className="alert-row slide-in"
						style={{ background: alertBg[a.type] || alertBg.info, animationDelay: `${i * 0.06}s` }}
					>
						<div style={{ fontSize: 16, flexShrink: 0, marginTop: 2 }}>
							{ALERT_ICONS[a.type] || "ℹ"}
						</div>
						<div className="flex-1 min-w-0">
							<div className="leading-snug" style={{ fontSize: 11, color: c.textPrimary }}>
								{a.msg}
							</div>
							<div className="font-mono mt-1" style={{ fontSize: 9, color: c.textSecondary }}>
								{a.time}
							</div>
						</div>
					</div>
				))}
			</div>
		</Card>
	);
};

/* ---------- Trend (24h) ---------- */
const TrendCard = ({ theme, chartReady }) => {
	const c = theme.colors;
	const ref = useRef(null);
	const chartRef = useRef(null);

	const build = useCallback(() => {
		if (!ref.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}

		const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
		const base = [
			82, 71, 65, 60, 58, 62, 75, 88, 96, 102, 108, 112, 115, 118, 112, 108, 105, 98, 94, 88, 85,
			82, 80, 78,
		];
		const trend = base.map((v) => v + (Math.random() * 8 - 4));
		const now = new Date().getHours();
		const gridColor = c.divider1 + "44";

		chartRef.current = new window.Chart(ref.current, {
			type: "bar",
			data: {
				labels,
				datasets: [
					{
						data: trend,
						backgroundColor: trend.map((_, i) => (i <= now ? c.primaryBrand + "AA" : gridColor)),
						borderColor: trend.map((_, i) => (i <= now ? c.primaryBrand : gridColor)),
						borderWidth: 1,
						borderRadius: 2,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: { legend: { display: false } },
				scales: {
					x: {
						ticks: {
							color: c.textSecondary,
							font: { size: 8 },
							maxRotation: 45,
							autoSkip: true,
							maxTicksLimit: 8,
						},
						grid: { color: gridColor },
						border: { display: false },
					},
					y: {
						ticks: { color: c.textSecondary, font: { size: 8 } },
						grid: { color: gridColor },
						border: { display: false },
					},
				},
			},
		});
	}, [theme]);

	useEffect(() => {
		if (!chartReady) return;
		build();
		return () => {
			if (chartRef.current) {
				chartRef.current.destroy();
				chartRef.current = null;
			}
		};
	}, [build, chartReady]);

	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>📊 24h Energy Consumption Trend</CardTitle>
				<Badge kind="info" theme={theme}>
					kWh PER HOUR
				</Badge>
			</div>
			<div className="relative w-full" style={{ height: 180 }}>
				<canvas ref={ref} style={{ width: "100%", height: "100%" }} />
			</div>
		</Card>
	);
};

/* ---------- Load Donut ---------- */
const LoadCard = ({ theme, chartReady }) => {
	const c = theme.colors;
	const ref = useRef(null);
	const chartRef = useRef(null);

	const build = useCallback(() => {
		if (!ref.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}

		chartRef.current = new window.Chart(ref.current, {
			type: "doughnut",
			data: {
				labels: ["HVAC", "Pumps", "Lighting", "Compressors"],
				datasets: [
					{
						data: [32, 28, 18, 22],
						backgroundColor: [c.blue, c.green, c.yellow, c.primaryBrand],
						borderColor: c.card1,
						borderWidth: 2,
						hoverOffset: 6,
					},
				],
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				cutout: "68%",
				plugins: {
					legend: { display: false },
					tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%` } },
				},
			},
		});
	}, [theme]);

	useEffect(() => {
		if (!chartReady) return;
		build();
		return () => {
			if (chartRef.current) {
				chartRef.current.destroy();
				chartRef.current = null;
			}
		};
	}, [build, chartReady]);

	return (
		<Card theme={theme}>
			<div className="flex items-center justify-between mb-3">
				<CardTitle theme={theme}>🏭 Load Distribution</CardTitle>
				<Badge kind="info" theme={theme}>
					BY ZONE
				</Badge>
			</div>
			<div className="relative" style={{ height: 180 }}>
				<canvas ref={ref} style={{ width: "100%", height: "100%" }} />
			</div>
			<div className="flex flex-wrap gap-2 mt-2" style={{ fontSize: 10 }}>
				{[
					["HVAC 32%", c.blue],
					["Pumps 28%", c.green],
					["Lighting 18%", c.yellow],
					["Compressors 22%", c.primaryBrand],
				].map(([t, col]) => (
					<span key={t} className="flex items-center gap-1">
						<span
							className="rounded-sm"
							style={{ width: 8, height: 8, background: col, display: "inline-block" }}
						/>
						<span style={{ color: c.textSecondary }}>{t}</span>
					</span>
				))}
			</div>
		</Card>
	);
};

/* ---------- Plant View ---------- */
const PlantViewCard = ({ clock, theme }) => {
	const c = theme.colors;
	const zones = [
		{ id: "Z-A", label: "Plant A", kwh: "982 kWh", color: c.blueIcon },
		{ id: "Z-B", label: "Plant B", kwh: "714 kWh", color: c.green },
		{ id: "Z-C", label: "Utility", kwh: "623 kWh", color: c.yellow },
		{ id: "Z-D", label: "Warehouse", kwh: "528 kWh", color: c.primaryBrand },
	];

	return (
		<div className="relative overflow-hidden rounded-md p-0" style={{ background: c.card1 }}>
			<div
				className="flex items-start justify-between gap-3 px-4 pt-3 pb-2"
				style={{ flexWrap: "wrap" }}
			>
				<div>
					<div
						className="font-head font-semibold"
						style={{ fontSize: 15, letterSpacing: "0.04em", color: c.textPrimary }}
					>
						Plant View
					</div>
					<div
						className="font-mono mt-1"
						style={{ fontSize: 10, letterSpacing: "0.10em", color: c.textSecondary }}
					>
						INDUSTRIAL CAMPUS · BLOCK A · 4 ZONES
					</div>
				</div>
				<div className="flex flex-wrap gap-3 justify-end">
					{zones.map((z) => (
						<div key={z.id} className="flex items-center gap-1">
							<span
								className="w-2 h-2 rounded-full"
								style={{ background: z.color, boxShadow: `0 0 6px ${z.color}` }}
							/>
							<span
								className="font-head font-semibold"
								style={{ fontSize: 11, color: c.textPrimary }}
							>
								{z.label}
							</span>
							<span className="font-mono" style={{ fontSize: 10, color: z.color }}>
								{z.kwh}
							</span>
						</div>
					))}
				</div>
			</div>

			<div
				className="relative mx-4 mb-4 rounded-md overflow-hidden"
				style={{ aspectRatio: "21/9", minHeight: 220, background: c.card2 }}
			>
				<img
					src={FactoryImage}
					alt="Industrial plant view"
					className="absolute inset-0 w-full h-full object-cover"
					style={{ filter: "saturate(0.92) contrast(1.02)" }}
				/>
				<div
					className="absolute inset-0"
					style={{
						background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.25) 100%)",
					}}
				/>
				<div
					className="absolute inset-0"
					style={{
						background: `linear-gradient(135deg, ${c.primaryBrand} 0%, transparent 60%)`,
						opacity: 0.4,
						mixBlendMode: "overlay",
					}}
				/>
				<svg
					className="absolute inset-0 w-full h-full pointer-events-none"
					viewBox="0 0 400 170"
					preserveAspectRatio="none"
				>
					<defs>
						<pattern id="plant-grid" width="20" height="20" patternUnits="userSpaceOnUse">
							<path
								d="M 20 0 L 0 0 0 20"
								fill="none"
								stroke="rgba(255,255,255,0.08)"
								strokeWidth="0.4"
							/>
						</pattern>
					</defs>
					<rect width="400" height="170" fill="url(#plant-grid)" />
				</svg>

				{[
					{ x: 18, y: 38, ...zones[0] },
					{ x: 42, y: 60, ...zones[1] },
					{ x: 66, y: 44, ...zones[2] },
					{ x: 84, y: 66, ...zones[3] },
				].map((p) => (
					<div
						key={p.id}
						className="absolute"
						style={{ left: `${p.x}%`, top: `${p.y}%`, transform: "translate(-50%, -50%)" }}
					>
						<div style={{ position: "relative", width: 10, height: 10 }}>
							<span
								className="absolute rounded-full"
								style={{
									background: p.color,
									opacity: 0.35,
									width: 26,
									height: 26,
									left: -7.5,
									top: -7.5,
									animation: "ringPulse 2s ease-out infinite",
								}}
							/>
							<span
								className="absolute inset-0 rounded-full dot-blink"
								style={{ background: p.color, boxShadow: `0 0 10px ${p.color}` }}
							/>
						</div>
						<div
							style={{
								marginTop: 6,
								padding: "2px 8px",
								borderRadius: 4,
								fontFamily: "sans-serif",
								fontSize: 9,
								letterSpacing: "0.10em",
								whiteSpace: "nowrap",
								background: "rgba(0,0,0,0.55)",
								color: "#fff",
								backdropFilter: "blur(4px)",
							}}
						>
							{p.id} · {p.kwh}
						</div>
					</div>
				))}

				<div
					className="absolute"
					style={{
						bottom: 12,
						left: "50%",
						transform: "translateX(-50%)",
						padding: "4px 12px",
						borderRadius: 9999,
						fontFamily: "sans-serif",
						fontSize: 10,
						letterSpacing: "0.10em",
						background: "rgba(0,0,0,0.55)",
						color: "#fff",
						backdropFilter: "blur(6px)",
						border: "1px solid rgba(255,255,255,0.18)",
						whiteSpace: "nowrap",
					}}
				>
					◐ DRAG TO ROTATE · CLICK A ZONE TO INSPECT
				</div>

				<div
					className="absolute flex items-center gap-1"
					style={{
						top: 12,
						left: 12,
						padding: "4px 8px",
						borderRadius: 4,
						fontFamily: "sans-serif",
						fontSize: 10,
						letterSpacing: "0.10em",
						background: "rgba(0,0,0,0.55)",
						color: "#fff",
						backdropFilter: "blur(6px)",
					}}
				>
					<span
						className="dot-blink"
						style={{
							width: 6,
							height: 6,
							background: c.green,
							display: "inline-block",
							borderRadius: "50%",
						}}
					/>
					&nbsp;LIVE · {clock}
				</div>
			</div>
		</div>
	);
};

/* ---------- Root ---------- */
const IBMS_DashboardScreen = () => {
	useGlobalCSS();
	const { theme } = useTheme();
	const c = theme.colors;
	const clock = useClock();
	const chartReady = useChartJS();

	const [phase, setPhase] = useState({
		l1: { v: 228, a: "18.4" },
		l2: { v: 231, a: "17.9" },
		l3: { v: 229, a: "18.2" },
	});
	const [env, setEnv] = useState({ temp: 38, hum: 54 });
	const [kwh, setKwh] = useState(2847);

	useInterval(() => {
		setPhase({
			l1: { v: Math.round(225 + Math.random() * 7), a: (17 + Math.random() * 3).toFixed(1) },
			l2: { v: Math.round(228 + Math.random() * 6), a: (16 + Math.random() * 4).toFixed(1) },
			l3: { v: Math.round(227 + Math.random() * 5), a: (17 + Math.random() * 3).toFixed(1) },
		});
	}, 3000);

	useInterval(() => {
		setEnv({
			temp: Math.round(36 + Math.random() * 4),
			hum: Math.round(50 + Math.random() * 8),
		});
	}, 4000);

	useInterval(() => {
		setKwh((k) => +(k + Math.random() * 0.3).toFixed(0));
	}, 5000);

	return (
		<div style={{ background: c.background, minHeight: "100vh" }}>
			<div className="relative" style={{ zIndex: 10, padding: 12 }}>
				<Header theme={theme} clock={clock} />
				<Ticker theme={theme} />

				{/* KPI row */}
				<div
					className="grid gap-2"
					style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", marginBottom: 12 }}
				>
					<KPI
						theme={theme}
						label="Total Energy"
						value={2847}
						suffix="kWh"
						delta="▲ 3.2% vs yesterday"
						barPct={72}
						barColor={c.blue}
					/>
					<KPI
						theme={theme}
						label="Power Factor"
						value={94}
						suffix="%"
						delta="▲ Optimal range"
						barPct={94}
						barColor={c.green}
					/>
					<KPI
						theme={theme}
						label="Active Machines"
						value={14}
						suffix="/18"
						delta="— 4 in standby"
						barPct={78}
						barColor={c.primaryBrand}
						deltaColor={c.textSecondary}
					/>
					<KPI
						theme={theme}
						label="System Uptime"
						value={997}
						suffix="‰"
						delta="▲ 99.7% availability"
						barPct={99.7}
						barColor={c.green}
					/>
					<KPI
						theme={theme}
						label="Ambient Temp"
						value={38}
						suffix="°C"
						delta="▲ +2°C from baseline"
						barPct={55}
						barColor={c.yellow}
						deltaColor={c.brown}
					/>
					<KPI
						theme={theme}
						label="CO Level"
						value={12}
						suffix="ppm"
						delta="▲ Safe threshold"
						barPct={12}
						barColor={c.green}
					/>
				</div>

				{/* Plant view */}
				<div style={{ marginBottom: 12 }}>
					<PlantViewCard clock={clock} theme={theme} />
				</div>

				{/* Energy + Machines + Environment */}
				<div
					className="grid gap-2"
					style={{ gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", marginBottom: 12 }}
				>
					<EnergyCard phase={phase} kwh={kwh} theme={theme} chartReady={chartReady} />
					<MachineStatusCard theme={theme} />
					<EnvironmentCard env={env} theme={theme} />
				</div>

				{/* Predictive + Network + Alerts */}
				<div
					className="grid gap-2"
					style={{ gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", marginBottom: 12 }}
				>
					<PredictiveCard theme={theme} />
					<NetworkCard theme={theme} />
					<AlertsCard theme={theme} />
				</div>

				{/* Trend + Load */}
				<div className="grid gap-2" style={{ gridTemplateColumns: "2fr 1fr", marginBottom: 12 }}>
					<TrendCard theme={theme} chartReady={chartReady} />
					<LoadCard theme={theme} chartReady={chartReady} />
				</div>

				{/* Footer */}
				<div
					className="flex justify-between items-center px-3 py-2 rounded-md"
					style={{ background: c.card1 }}
				>
					<div className="font-mono" style={{ fontSize: 10, color: c.textSecondary }}>
						IInvsys · Made in India · -10°C to 85°C · 5A–200A · Non-Invasive CT
					</div>
					<div className="font-mono" style={{ fontSize: 10, color: c.textSecondary }}>
						www.iinvsys.com · Industrial Intelligence v3.2.1
					</div>
				</div>
			</div>
		</div>
	);
};

export default IBMS_DashboardScreen;
