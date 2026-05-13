import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";
import { useState, useEffect, useRef, useCallback, memo } from "react";
import FactoryImage from "../../assets/factory_image.jpg";

// ─── Global CSS (injected once, never changes) ───────────────────────────────
const GLOBAL_CSS = `
body { font-family: sans-serif; min-height: 100vh; }
.font-head { font-family: sans-serif; }
.font-mono { font-family: sans-serif; letter-spacing: 0.04em; }
.badge { display:inline-block; padding:2px 8px; border-radius:10px; font-size:10px; letter-spacing:0.08em; text-transform:uppercase; font-weight:600; }
.ntab { display:inline-block; padding:4px 12px; border-radius:10px; font-size:11px; letter-spacing:0.10em; text-transform:uppercase; cursor:pointer; border:none; background:transparent; transition:background 0.15s,color 0.15s; }
.ticker-track { display:flex; gap:32px; white-space:nowrap; animation:tickerScroll 28s linear infinite; }
.ticker-track:hover { animation-play-state:paused; }
@keyframes tickerScroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }
.kpi .rail { position:absolute; left:0; top:0; bottom:0; width:3px; opacity:0.6; }
.shimmer { position:relative; overflow:hidden; }
.shimmer::after { content:''; position:absolute; inset:0; background:linear-gradient(90deg,transparent 30%,rgba(255,255,255,0.25) 50%,transparent 70%); animation:shimmerMove 2.2s ease-in-out infinite; }
@keyframes shimmerMove { from{transform:translateX(-100%)} to{transform:translateX(100%)} }
.dot-blink { animation:dotBlink 1.6s ease-in-out infinite; }
@keyframes dotBlink { 0%,100%{opacity:1} 50%{opacity:0.25} }
.logo-pulse { animation:logoPulse 3s ease-in-out infinite; }
@keyframes logoPulse { 0%,100%{box-shadow:0 0 0 0 transparent} 50%{box-shadow:0 0 10px 2px currentColor} }
.hr-anim { position:relative; }
.hr-anim::after { content:''; position:absolute; bottom:0; left:0; right:0; height:2px; background:linear-gradient(90deg,#e87722 0%,#2a7de1 50%,#22a86e 100%); animation:hrScan 4s linear infinite; background-size:200% 100%; }
@keyframes hrScan { 0%{background-position:0% 0%} 100%{background-position:200% 0%} }
.proto-b { animation:protoPulse 3s ease-in-out infinite; }
@keyframes protoPulse { 0%,100%{opacity:1} 50%{opacity:0.6} }
.alert-row { display:flex; align-items:flex-start; gap:10px; padding:8px 10px; border-radius:10px; }
.slide-in { animation:slideIn 0.3s ease-out both; }
@keyframes slideIn { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
@keyframes ringPulse { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(2.6);opacity:0} }
`;

// Inject once at module level — no useEffect needed
if (typeof document !== "undefined" && !document.getElementById("ibms-style")) {
	const tag = document.createElement("style");
	tag.id = "ibms-style";
	tag.textContent = GLOBAL_CSS;
	document.head.appendChild(tag);
}

// ─── Stable interval hook ─────────────────────────────────────────────────────
function useInterval(fn, ms) {
	const fnRef = useRef(fn);
	useEffect(() => {
		fnRef.current = fn;
	}, [fn]);
	useEffect(() => {
		const id = setInterval(() => fnRef.current(), ms);
		return () => clearInterval(id);
	}, [ms]);
}

// ─── Load Chart.js once ───────────────────────────────────────────────────────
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

// ─── Atoms ────────────────────────────────────────────────────────────────────
const Badge = memo(({ kind = "info", children, theme }) => {
	const c = theme.colors;
	const styles = {
		info: { background: c.blueVeryLight, color: c.blueIcon },
		ok: { background: c.greenHierarchy1, color: c.greenHierarchy2 },
		warn: { background: c.primaryLight, color: c.brown },
		danger: { background: c.redVeryLight, color: c.red },
	};
	return (
		<span className="badge" style={styles[kind] || styles.info}>
			{children}
		</span>
	);
});

const CardTitle = memo(({ children, theme }) => (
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
));

const Card = memo(({ children, className = "", theme }) => (
	<div className={`rounded-md p-3 ${className}`} style={{ background: theme.colors.card1 }}>
		{children}
	</div>
));

// ─── AnimatedNumber — memoized so RAF only restarts when target actually changes
const AnimatedNumber = memo(({ target, duration = 1800 }) => {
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
	return <span>{v >= 1000 ? v.toLocaleString() : v}</span>;
});

// ─── Clock — isolated so its 1-second tick never touches the rest of the tree ─
const LiveClock = memo(() => {
	const [t, setT] = useState(() => new Date());
	useInterval(() => setT(new Date()), 1000);
	return <>{t.toLocaleTimeString("en-IN", { hour12: false })}</>;
});

// ─── Header ───────────────────────────────────────────────────────────────────
const TABS = ["Overview", "Energy", "Machines", "Network", "Reports"];

const Header = memo(({ theme }) => {
	const c = theme.colors;
	const [active, setActive] = useState("Overview");
	// Stable hover handlers via closure over c (c is stable within a render)
	const onEnter = useCallback(
		(e, isActive) => {
			if (!isActive) {
				e.currentTarget.style.background = c.card2;
				e.currentTarget.style.color = c.textPrimary;
			}
		},
		[c.card2, c.textPrimary],
	);
	const onLeave = useCallback(
		(e, isActive) => {
			if (!isActive) {
				e.currentTarget.style.background = "transparent";
				e.currentTarget.style.color = c.textSecondary;
			}
		},
		[c.textSecondary],
	);

	return (
		<div
			className="hr-anim flex items-center justify-between gap-4 px-4 py-2 mb-3 rounded-md overflow-hidden"
			style={{ background: c.card1, flexWrap: "wrap" }}
		>
			<div className="flex items-center gap-3">
				<div
					className="logo-pulse w-9 h-9 rounded grid place-items-center"
					style={{ color: c.primaryBrand }}
				>
					<svg
						viewBox="0 0 24 24"
						className="w-5 h-5"
						style={{ fill: "none", stroke: "currentColor", strokeWidth: 1.5 }}
					>
						<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
					</svg>
				</div>
				<div>
					<div
						className="font-head font-bold uppercase"
						style={{ letterSpacing: "0.18em", fontSize: 16, color: c.primaryBrand }}
					>
						IInvsys
					</div>
					<div
						className="font-mono"
						style={{ fontSize: 10, letterSpacing: "0.12em", color: c.textSecondary }}
					>
						INDUSTRIAL INTELLIGENCE
					</div>
				</div>
			</div>
			<div className="flex items-center gap-4" style={{ flexWrap: "wrap" }}>
				<nav className="hidden md:flex gap-1 mr-2">
					{TABS.map((t) => {
						const isActive = active === t;
						return (
							<button
								{...elementProps("IbmsDashboardScreen_Button")}
								key={t}
								onClick={() => setActive(t)}
								className="ntab"
								style={{
									color: isActive ? "#000" : c.textSecondary,
									background: isActive ? c.primaryLight : "transparent",
								}}
								onMouseEnter={(e) => onEnter(e, isActive)}
								onMouseLeave={(e) => onLeave(e, isActive)}
							>
								{t}
							</button>
						);
					})}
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
					<LiveClock />
				</div>
			</div>
		</div>
	);
});

// ─── Ticker ───────────────────────────────────────────────────────────────────
const TICKER_ITEMS = [
	["TOTAL kWh", "2,847"],
	["POWER FACTOR", "0.94"],
	["FREQUENCY", "49.98 Hz"],
	["CO LEVEL", "12 ppm"],
	["AIR QUALITY", "GOOD"],
	["FIBER RING", "INTACT"],
	["AMBIENT TEMP", "38°C"],
	["UPTIME", "99.7%"],
];

const Ticker = memo(({ theme }) => {
	const c = theme.colors;
	const all = [...TICKER_ITEMS, ...TICKER_ITEMS];
	return (
		<div className="overflow-hidden rounded-md mb-3 px-3 py-1" style={{ background: c.card1 }}>
			<div className="ticker-track font-mono" style={{ fontSize: 10 }}>
				{all.map(([k, v], i) => (
					<span key={i} style={{ display: "flex", gap: 6 }}>
						<span style={{ color: c.textSecondary }}>{k}</span>
						<span style={{ color: c.primaryBrand }}>{v}</span>
					</span>
				))}
			</div>
		</div>
	);
});

// ─── KPI ──────────────────────────────────────────────────────────────────────
const KPI = memo(({ label, value, suffix, delta, deltaColor, barPct, barColor, theme }) => {
	const c = theme.colors;
	return (
		<div
			className="kpi relative overflow-hidden rounded-md p-3"
			style={{ background: c.card1, cursor: "default", transition: "transform 0.15s" }}
			onMouseEnter={(e) => {
				e.currentTarget.style.transform = "translateY(-2px)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.transform = "translateY(0)";
			}}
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
});

// ─── PhaseTile ────────────────────────────────────────────────────────────────
const PhaseTile = memo(({ label, color, voltState, ampState, theme }) => (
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
));

// ─── EnergyCard — live data isolated inside, chart colors via ref ──────────────
const EnergyCard = memo(({ theme, chartReady }) => {
	const c = theme.colors;

	// Live phase data lives HERE, not in root — only this component re-renders
	const [phase, setPhase] = useState({
		l1: { v: 228, a: "18.4" },
		l2: { v: 231, a: "17.9" },
		l3: { v: 229, a: "18.2" },
	});
	const [kwh, setKwh] = useState(2847);
	useInterval(() => {
		setPhase({
			l1: { v: Math.round(225 + Math.random() * 7), a: (17 + Math.random() * 3).toFixed(1) },
			l2: { v: Math.round(228 + Math.random() * 6), a: (16 + Math.random() * 4).toFixed(1) },
			l3: { v: Math.round(227 + Math.random() * 5), a: (17 + Math.random() * 3).toFixed(1) },
		});
	}, 3000);
	useInterval(() => setKwh((k) => +(k + Math.random() * 0.3).toFixed(0)), 5000);

	const canvasRef = useRef(null);
	const chartRef = useRef(null);
	// ⚠️ Store colors in a ref so chart builder doesn't need `theme` as a dep
	const colorsRef = useRef(c);
	useEffect(() => {
		colorsRef.current = c;
	}, [c]);

	// Build chart — only depends on chartReady, not on theme
	const build = useCallback(() => {
		if (!canvasRef.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}
		const cc = colorsRef.current;
		const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
		const base = [
			82, 71, 65, 60, 58, 62, 75, 88, 96, 102, 108, 112, 115, 118, 112, 108, 105, 98, 94, 88, 85,
			82, 80, 78,
		];
		const now = new Date().getHours();
		const data = base.map((v, i) => (i <= now ? v + (Math.random() * 6 - 3) : null));
		chartRef.current = new window.Chart(canvasRef.current, {
			type: "line",
			data: {
				labels,
				datasets: [
					{
						data,
						borderColor: cc.blue,
						backgroundColor: cc.blue + "22",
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
							color: cc.textSecondary,
							font: { size: 8 },
							maxRotation: 0,
							autoSkip: true,
							maxTicksLimit: 6,
						},
						grid: { color: cc.divider1 + "44" },
						border: { display: false },
					},
					y: {
						ticks: { color: cc.textSecondary, font: { size: 8 } },
						grid: { color: cc.divider1 + "44" },
						border: { display: false },
					},
				},
			},
		});
	}, [chartReady]); // ← only chartReady, not theme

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
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>⚡ Energy Metering</CardTitle>
				<Badge kind="info" theme={theme}>
					LIVE MFM
				</Badge>
			</div>
			<div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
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
			<div style={{ position: "relative", width: "100%", height: 140, marginTop: 12 }}>
				<canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
			</div>
			<div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
				{[
					["FREQUENCY", "49.98", "Hz", c.blueIcon],
					["POWER FACTOR", "0.94", "", c.green],
					["TOTAL kWh", kwh.toLocaleString(), "", c.primaryBrand],
				].map(([lbl, val, unit, col]) => (
					<div key={lbl} className="text-center">
						<div className="font-mono" style={{ fontSize: 9, color: c.textSecondary }}>
							{lbl}
						</div>
						<div className="font-head font-bold text-base" style={{ color: col }}>
							{val}
							<span style={{ fontSize: 10, color: c.textSecondary }}>{unit && ` ${unit}`}</span>
						</div>
					</div>
				))}
			</div>
		</Card>
	);
});

// ─── MachineRow ───────────────────────────────────────────────────────────────
const MachineRow = memo(
	({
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
				style={{
					display: "flex",
					alignItems: "center",
					gap: 8,
					padding: "8px",
					borderRadius: 6,
					background: active ? c.primaryLight : c.card2,
				}}
			>
				<div
					style={{
						width: 32,
						height: 32,
						borderRadius: 6,
						display: "grid",
						placeItems: "center",
						fontSize: 18,
						flexShrink: 0,
						background: iconBg,
					}}
				>
					{icon}
				</div>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div className="font-head font-semibold" style={{ fontSize: 11, color: c.textPrimary }}>
						{name}
					</div>
					<div className="font-mono" style={{ fontSize: 9, color: metaColor || c.textSecondary }}>
						{meta}
					</div>
					<div
						style={{
							borderRadius: 3,
							marginTop: 4,
							overflow: "hidden",
							height: 4,
							background: c.card3,
						}}
					>
						<div
							style={{ width: `${barPct}%`, height: "100%", background: barColor, borderRadius: 3 }}
						/>
					</div>
				</div>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 4,
						fontFamily: "sans-serif",
						fontSize: 9,
					}}
				>
					<span
						className={statusDot ? "dot-blink" : ""}
						style={{
							width: 8,
							height: 8,
							borderRadius: "50%",
							background: statusColor,
							display: "inline-block",
						}}
					/>
					<span style={{ color: statusColor }}>{statusLabel}</span>
				</div>
			</div>
		);
	},
);

const MACHINES = [
	{
		icon: "🌀",
		iconBg: "blueVeryLight",
		name: "HVLS Fan Array",
		meta: "Runtime: 4,820 hrs · Next svc: 180 hrs",
		barPct: 96,
		barColorKey: "blue",
		statusDot: true,
		statusLabel: "RUN",
		statusColorKey: "greenHierarchy2",
	},
	{
		icon: "💧",
		iconBg: "greenLight",
		name: "3-Phase Pump A",
		meta: "Runtime: 3,210 hrs · Load: 78%",
		barPct: 78,
		barColorKey: "green",
		statusDot: true,
		statusLabel: "RUN",
		statusColorKey: "greenHierarchy2",
	},
	{
		icon: "🔧",
		iconBg: "primaryLight",
		name: "Compressor Unit B",
		meta: "⚠ PF anomaly detected · Maint due",
		barPct: 45,
		barColorKey: "primaryBrand",
		statusDot: true,
		statusLabel: "WARN",
		statusColorKey: "brown",
		metaColorKey: "brown",
		active: true,
	},
	{
		icon: "💡",
		iconBg: "primaryLight",
		name: "High Mast Lights",
		meta: "Runtime: 1,540 hrs · 24/24 active",
		barPct: 100,
		barColorKey: "yellow",
		statusDot: true,
		statusLabel: "ON",
		statusColorKey: "greenHierarchy2",
	},
	{
		icon: "🔩",
		iconBg: "cardPassive",
		name: "Motor Drive C",
		meta: "Standby · Last run: 2h ago",
		barPct: 0,
		barColorKey: "textSecondary",
		statusDot: false,
		statusLabel: "STBY",
		statusColorKey: "textSecondary",
	},
];

const MachineStatusCard = memo(({ theme }) => {
	const c = theme.colors;
	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>⚙ Machine Status</CardTitle>
				<Badge kind="ok" theme={theme}>
					14 ACTIVE
				</Badge>
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
				{MACHINES.map((m) => (
					<MachineRow
						key={m.name}
						theme={theme}
						icon={m.icon}
						iconBg={c[m.iconBg] || m.iconBg}
						name={m.name}
						meta={m.meta}
						metaColor={m.metaColorKey ? c[m.metaColorKey] : undefined}
						barPct={m.barPct}
						barColor={c[m.barColorKey]}
						statusDot={m.statusDot}
						statusLabel={m.statusLabel}
						statusColor={c[m.statusColorKey]}
						active={m.active}
					/>
				))}
			</div>
		</Card>
	);
});

// ─── EnvironmentCard — live data isolated inside ──────────────────────────────
const Gauge = memo(({ value, unit, color, dash, label, theme }) => (
	<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
		<div style={{ position: "relative", width: 90, height: 90 }}>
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
				style={{
					position: "absolute",
					top: "50%",
					left: "50%",
					transform: "translate(-50%,-45%)",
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
));

const SafetyTile = memo(({ icon, label, state, theme }) => {
	const c = theme.colors;
	return (
		<div
			style={{
				borderRadius: 6,
				padding: 8,
				display: "flex",
				alignItems: "center",
				gap: 8,
				background: c.card2,
			}}
		>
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
});

const EnvironmentCard = memo(({ theme }) => {
	// Live env data lives HERE
	const [env, setEnv] = useState({ temp: 38, hum: 54 });
	useInterval(
		() =>
			setEnv({
				temp: Math.round(36 + Math.random() * 4),
				hum: Math.round(50 + Math.random() * 8),
			}),
		4000,
	);
	const c = theme.colors;
	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>🌡 Environment Sensors</CardTitle>
				<Badge kind="ok" theme={theme}>
					NORMAL
				</Badge>
			</div>
			<div
				style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 12 }}
			>
				<Gauge
					value={env.temp}
					unit="°C"
					color={c.yellow}
					dash={180}
					label="TEMPERATURE"
					theme={theme}
				/>
				<Gauge
					value={env.hum}
					unit="%RH"
					color={c.blueIcon}
					dash={128}
					label="HUMIDITY"
					theme={theme}
				/>
				<Gauge value={12} unit="ppm" color={c.green} dash={28} label="CO LEVEL" theme={theme} />
			</div>
			<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
				<SafetyTile icon="💨" label="SMOKE" state="CLEAR" theme={theme} />
				<SafetyTile icon="🔥" label="FIRE" state="NONE" theme={theme} />
				<SafetyTile icon="💨" label="AIR QUALITY" state="GOOD" theme={theme} />
				<SafetyTile icon="⛽" label="GAS LEAK" state="SAFE" theme={theme} />
			</div>
		</Card>
	);
});

// ─── PredictiveCard ───────────────────────────────────────────────────────────
const PRED_ROWS = [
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
];

const PredictiveCard = memo(({ theme }) => {
	const c = theme.colors;
	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>🤖 AI Predictive Maintenance</CardTitle>
				<Badge kind="warn" theme={theme}>
					1 ALERT
				</Badge>
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
				<div style={{ borderRadius: 6, padding: 8, background: c.primaryLight }}>
					<div
						style={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							marginBottom: 4,
						}}
					>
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
					<div
						style={{
							marginTop: 8,
							borderRadius: 3,
							overflow: "hidden",
							height: 4,
							background: c.card3,
						}}
					>
						<div
							style={{ width: "83%", height: "100%", borderRadius: 3, background: c.primaryBrand }}
						/>
					</div>
					<div className="font-mono mt-1" style={{ fontSize: 9, color: c.textSecondary }}>
						Health: 83% → Service recommended
					</div>
				</div>
				{PRED_ROWS.map((row) => (
					<div key={row.name} style={{ borderRadius: 6, padding: 8, background: c.card2 }}>
						<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
});

// ─── NetworkCard ──────────────────────────────────────────────────────────────
const NetworkCard = memo(({ theme }) => {
	const c = theme.colors;
	const gridStroke = c.divider1 + "55";
	const nodes = [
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
	];
	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>🌐 Network &amp; Connectivity</CardTitle>
				<Badge kind="ok" theme={theme}>
					RING INTACT
				</Badge>
			</div>
			<div
				style={{
					borderRadius: 6,
					overflow: "hidden",
					height: 150,
					position: "relative",
					background: c.card2,
				}}
			>
				<svg viewBox="0 0 400 150" style={{ width: "100%", height: "100%" }}>
					<defs>
						<pattern id="grid-net" width="20" height="20" patternUnits="userSpaceOnUse">
							<path d="M 20 0 L 0 0 0 20" fill="none" stroke={gridStroke} strokeWidth="0.5" />
						</pattern>
					</defs>
					<rect width="400" height="150" fill="url(#grid-net)" />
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
						IInvsys
					</text>
					{nodes.map((n, i) => (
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
			<div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 8 }}>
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
			<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginTop: 8 }}>
				<div style={{ borderRadius: 6, padding: 8, background: c.card2 }}>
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
				<div style={{ borderRadius: 6, padding: 8, background: c.card2 }}>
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
});

// ─── AlertsCard — live alert feed isolated ────────────────────────────────────
const ALERT_ICONS = { ok: "✓", warn: "⚠", info: "ℹ", danger: "✕" };
const SEED_ALERTS = [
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
const LIVE_ALERTS = [
	{ type: "info", msg: "Edge node GW-03: LTE backup activated, primary fiber route stable." },
	{ type: "ok", msg: "Scheduled automation: Zone 3 pump activated per timer sequence." },
	{
		type: "warn",
		msg: "Ambient temp in Machinery Hall reached 42°C. Ventilation response triggered.",
	},
];

const AlertsCard = memo(({ theme }) => {
	const c = theme.colors;
	const alertBg = {
		ok: c.greenHierarchy1,
		warn: c.primaryLight,
		info: c.blueVeryLight,
		danger: c.redVeryLight,
	};
	const [list, setList] = useState(SEED_ALERTS);
	const liveIdx = useRef(0);
	useInterval(() => {
		if (liveIdx.current >= LIVE_ALERTS.length) return;
		const a = LIVE_ALERTS[liveIdx.current++];
		const t = new Date().toLocaleTimeString("en-IN", { hour12: false });
		setList((prev) => [{ ...a, time: `${t} · Live Feed` }, ...prev].slice(0, 8));
	}, 8000);

	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>🔔 Live Alerts &amp; Events</CardTitle>
				<Badge kind="warn" theme={theme}>
					1 CRITICAL
				</Badge>
			</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: 4,
					maxHeight: 420,
					overflowY: "auto",
				}}
			>
				{list.map((a, i) => (
					<div
						key={`${a.time}-${i}`}
						className="alert-row slide-in"
						style={{ background: alertBg[a.type] || alertBg.info, animationDelay: `${i * 0.06}s` }}
					>
						<div style={{ fontSize: 16, flexShrink: 0, marginTop: 2 }}>
							{ALERT_ICONS[a.type] || "ℹ"}
						</div>
						<div style={{ flex: 1, minWidth: 0 }}>
							<div style={{ fontSize: 11, color: c.textPrimary, lineHeight: 1.375 }}>{a.msg}</div>
							<div className="font-mono mt-1" style={{ fontSize: 9, color: c.textSecondary }}>
								{a.time}
							</div>
						</div>
					</div>
				))}
			</div>
		</Card>
	);
});

// ─── TrendCard — chart colors via ref ─────────────────────────────────────────
const TrendCard = memo(({ theme, chartReady }) => {
	const c = theme.colors;
	const canvasRef = useRef(null);
	const chartRef = useRef(null);
	const colorsRef = useRef(c);
	useEffect(() => {
		colorsRef.current = c;
	}, [c]);

	const build = useCallback(() => {
		if (!canvasRef.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}
		const cc = colorsRef.current;
		const labels = Array.from({ length: 24 }, (_, i) => `${i}:00`);
		const base = [
			82, 71, 65, 60, 58, 62, 75, 88, 96, 102, 108, 112, 115, 118, 112, 108, 105, 98, 94, 88, 85,
			82, 80, 78,
		];
		const trend = base.map((v) => v + (Math.random() * 8 - 4));
		const now = new Date().getHours();
		const gc = cc.divider1 + "44";
		chartRef.current = new window.Chart(canvasRef.current, {
			type: "bar",
			data: {
				labels,
				datasets: [
					{
						data: trend,
						backgroundColor: trend.map((_, i) => (i <= now ? cc.primaryBrand + "AA" : gc)),
						borderColor: trend.map((_, i) => (i <= now ? cc.primaryBrand : gc)),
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
							color: cc.textSecondary,
							font: { size: 8 },
							maxRotation: 45,
							autoSkip: true,
							maxTicksLimit: 8,
						},
						grid: { color: gc },
						border: { display: false },
					},
					y: {
						ticks: { color: cc.textSecondary, font: { size: 8 } },
						grid: { color: gc },
						border: { display: false },
					},
				},
			},
		});
	}, [chartReady]); // ← only chartReady, not theme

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
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>📊 24h Energy Consumption Trend</CardTitle>
				<Badge kind="info" theme={theme}>
					kWh PER HOUR
				</Badge>
			</div>
			<div style={{ position: "relative", width: "100%", height: 180 }}>
				<canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
			</div>
		</Card>
	);
});

// ─── LoadCard — chart colors via ref ─────────────────────────────────────────
const LoadCard = memo(({ theme, chartReady }) => {
	const c = theme.colors;
	const canvasRef = useRef(null);
	const chartRef = useRef(null);
	const colorsRef = useRef(c);
	useEffect(() => {
		colorsRef.current = c;
	}, [c]);

	const build = useCallback(() => {
		if (!canvasRef.current || !window.Chart) return;
		if (chartRef.current) {
			chartRef.current.destroy();
			chartRef.current = null;
		}
		const cc = colorsRef.current;
		chartRef.current = new window.Chart(canvasRef.current, {
			type: "doughnut",
			data: {
				labels: ["HVAC", "Pumps", "Lighting", "Compressors"],
				datasets: [
					{
						data: [32, 28, 18, 22],
						backgroundColor: [cc.blue, cc.green, cc.yellow, cc.primaryBrand],
						borderColor: cc.card1,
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
	}, [chartReady]);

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

	const legend = [
		["HVAC 32%", c.blue],
		["Pumps 28%", c.green],
		["Lighting 18%", c.yellow],
		["Compressors 22%", c.primaryBrand],
	];
	return (
		<Card theme={theme}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: 12,
				}}
			>
				<CardTitle theme={theme}>🏭 Load Distribution</CardTitle>
				<Badge kind="info" theme={theme}>
					BY ZONE
				</Badge>
			</div>
			<div style={{ position: "relative", height: 180 }}>
				<canvas ref={canvasRef} style={{ width: "100%", height: "100%" }} />
			</div>
			<div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, fontSize: 10 }}>
				{legend.map(([t, col]) => (
					<span key={t} style={{ display: "flex", alignItems: "center", gap: 4 }}>
						<span
							style={{
								width: 8,
								height: 8,
								borderRadius: 2,
								background: col,
								display: "inline-block",
							}}
						/>
						<span style={{ color: c.textSecondary }}>{t}</span>
					</span>
				))}
			</div>
		</Card>
	);
});

// ─── PlantViewCard ────────────────────────────────────────────────────────────
const ZONES_STATIC = [
	{ id: "Z-A", label: "Plant A", kwh: "982 kWh", colorKey: "blueIcon" },
	{ id: "Z-B", label: "Plant B", kwh: "714 kWh", colorKey: "green" },
	{ id: "Z-C", label: "Utility", kwh: "623 kWh", colorKey: "yellow" },
	{ id: "Z-D", label: "Warehouse", kwh: "528 kWh", colorKey: "primaryBrand" },
];
const ZONE_PINS = [
	{ x: 18, y: 38, zi: 0 },
	{ x: 42, y: 60, zi: 1 },
	{ x: 66, y: 44, zi: 2 },
	{ x: 84, y: 66, zi: 3 },
];

const PlantViewCard = memo(({ theme }) => {
	const c = theme.colors;
	const zones = ZONES_STATIC.map((z) => ({ ...z, color: c[z.colorKey] }));
	return (
		<div
			style={{ position: "relative", overflow: "hidden", borderRadius: 8, background: c.card1 }}
		>
			<div
				style={{
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "space-between",
					gap: 12,
					padding: "12px 16px 8px",
					flexWrap: "wrap",
				}}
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
				<div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "flex-end" }}>
					{zones.map((z) => (
						<div key={z.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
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
				style={{
					position: "relative",
					margin: "0 16px 16px",
					borderRadius: 8,
					overflow: "hidden",
					aspectRatio: "21/9",
					minHeight: 220,
					background: c.card2,
				}}
			>
				<img
					src={FactoryImage}
					alt="Industrial plant"
					style={{
						position: "absolute",
						inset: 0,
						width: "100%",
						height: "100%",
						objectFit: "cover",
						filter: "saturate(0.92) contrast(1.02)",
					}}
				/>
				<div
					style={{
						position: "absolute",
						inset: 0,
						background: "linear-gradient(180deg,rgba(0,0,0,0.05) 0%,rgba(0,0,0,0.25) 100%)",
					}}
				/>
				<div
					style={{
						position: "absolute",
						inset: 0,
						background: `linear-gradient(135deg,${c.primaryBrand} 0%,transparent 60%)`,
						opacity: 0.4,
						mixBlendMode: "overlay",
					}}
				/>
				<svg
					style={{
						position: "absolute",
						inset: 0,
						width: "100%",
						height: "100%",
						pointerEvents: "none",
					}}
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
				{ZONE_PINS.map((p) => {
					const z = zones[p.zi];
					return (
						<div
							key={z.id}
							style={{
								position: "absolute",
								left: `${p.x}%`,
								top: `${p.y}%`,
								transform: "translate(-50%,-50%)",
							}}
						>
							<div style={{ position: "relative", width: 10, height: 10 }}>
								<span
									style={{
										position: "absolute",
										background: z.color,
										opacity: 0.35,
										width: 26,
										height: 26,
										left: -7.5,
										top: -7.5,
										borderRadius: "50%",
										animation: "ringPulse 2s ease-out infinite",
									}}
								/>
								<span
									className="absolute inset-0 rounded-full dot-blink"
									style={{
										background: z.color,
										boxShadow: `0 0 10px ${z.color}`,
										position: "absolute",
										inset: 0,
										borderRadius: "50%",
									}}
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
								{z.id} · {z.kwh}
							</div>
						</div>
					);
				})}
				<div
					style={{
						position: "absolute",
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
					style={{
						position: "absolute",
						top: 12,
						left: 12,
						display: "flex",
						alignItems: "center",
						gap: 4,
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
					&nbsp;LIVE · <LiveClock />
				</div>
			</div>
		</div>
	);
});

// ─── KPI_ROW — static data, defined outside component ────────────────────────
const KPI_DEFS = [
	{
		label: "Total Energy",
		value: 2847,
		suffix: "kWh",
		delta: "▲ 3.2% vs yesterday",
		barPct: 72,
		barColorKey: "blue",
	},
	{
		label: "Power Factor",
		value: 94,
		suffix: "%",
		delta: "▲ Optimal range",
		barPct: 94,
		barColorKey: "green",
	},
	{
		label: "Active Machines",
		value: 14,
		suffix: "/18",
		delta: "— 4 in standby",
		barPct: 78,
		barColorKey: "primaryBrand",
		deltaColorKey: "textSecondary",
	},
	{
		label: "System Uptime",
		value: 997,
		suffix: "‰",
		delta: "▲ 99.7% availability",
		barPct: 99.7,
		barColorKey: "green",
	},
	{
		label: "Ambient Temp",
		value: 38,
		suffix: "°C",
		delta: "▲ +2°C from baseline",
		barPct: 55,
		barColorKey: "yellow",
		deltaColorKey: "brown",
	},
	{
		label: "CO Level",
		value: 12,
		suffix: "ppm",
		delta: "▲ Safe threshold",
		barPct: 12,
		barColorKey: "green",
	},
];

// ─── Root — now contains NO interval state, NO clock state ───────────────────
const IBMS_DashboardScreen = () => {
	const { theme } = useTheme();
	const c = theme.colors;
	const chartReady = useChartJS();

	return (
		<div style={{ background: c.background, minHeight: "100vh" }} {...elementProps("IBMS_DashboardScreen_Container")}>
			<div style={{ position: "relative", zIndex: 10, padding: 12 }}>
				{/* Header — clock is a leaf component inside, doesn't bubble up */}
				<Header theme={theme} />
				<Ticker theme={theme} />

				{/* KPI row — static values, no intervals */}
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))",
						gap: 8,
						marginBottom: 12,
					}}
				>
					{KPI_DEFS.map((k) => (
						<KPI
							key={k.label}
							theme={theme}
							label={k.label}
							value={k.value}
							suffix={k.suffix}
							delta={k.delta}
							barPct={k.barPct}
							barColor={c[k.barColorKey]}
							deltaColor={k.deltaColorKey ? c[k.deltaColorKey] : undefined}
						/>
					))}
				</div>

				{/* Plant view */}
				<div style={{ marginBottom: 12 }}>
					<PlantViewCard theme={theme} />
				</div>

				{/* Energy (has own live data) + Machines + Environment (has own live data) */}
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))",
						gap: 8,
						marginBottom: 12,
					}}
				>
					<EnergyCard theme={theme} chartReady={chartReady} />
					<MachineStatusCard theme={theme} />
					<EnvironmentCard theme={theme} />
				</div>

				{/* Predictive + Network + Alerts (has own live feed) */}
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit,minmax(340px,1fr))",
						gap: 8,
						marginBottom: 12,
					}}
				>
					<PredictiveCard theme={theme} />
					<NetworkCard theme={theme} />
					<AlertsCard theme={theme} />
				</div>

				{/* Trend + Load */}
				<div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8, marginBottom: 12 }}>
					<TrendCard theme={theme} chartReady={chartReady} />
					<LoadCard theme={theme} chartReady={chartReady} />
				</div>

				{/* Footer */}
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						padding: "8px 12px",
						borderRadius: 8,
						background: c.card1,
					}}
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
