import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { elementProps } from "@packages/shared";

// ─── Static data (defined once, outside component) ──────────────────────────

const BUILDINGS = [
	{ id: 1, name: "Apt 101", position: [-5, 0, -5], scale: 0.2, rotation: [0, -0.1, 0] },
	{ id: 2, name: "Apt 204", position: [5, 0, -5], scale: 0.2, rotation: [0, 0.1, 0] },
	{ id: 3, name: "Apt 302", position: [-5, 0, 5], scale: 0.2, rotation: [0, -0.1, 0] },
	{ id: 4, name: "Apt 405", position: [5, 0, 5], scale: 0.2, rotation: [0, 0.1, 0] },
];

const APARTMENTS = [
	{
		id: "101",
		name: "Apt 101",
		energy: 28.4,
		monthly: 620,
		quota: 800,
		devices: 18,
		totalDevices: 21,
		color: "#C9A35F",
		accentDark: "#a07830",
		floors: 4,
		winCols: 3,
		connectivity: "100%",
		type: "Premium Suite",
		alerts: [{ type: "warn", msg: "High energy spike ↑38%", time: "08:52 AM" }],
		hourlyData: [
			1.2, 0.9, 0.8, 0.7, 0.9, 1.4, 2.1, 2.8, 3.2, 3.6, 3.1, 2.9, 3.4, 3.1, 2.8, 3.0, 2.7, 2.5,
			2.2, 1.9, 1.6, 3.4, 3.1, 1.2,
		],
		yesterdayData: [
			1.0, 0.7, 0.7, 1.2, 2.5, 2.8, 3.0, 2.5, 2.4, 2.0, 2.2, 1.4, 2.8, 2.6, 2.4, 2.6, 2.3, 2.1,
			1.8, 1.6, 1.4, 2.9, 2.6, 1.0,
		],
		weeklyAvgData: [
			0.9, 0.7, 0.6, 1.1, 2.4, 2.7, 2.8, 2.3, 2.2, 1.8, 2.6, 1.4, 2.5, 2.3, 2.1, 2.2, 2.0, 1.8,
			1.5, 1.3, 1.1, 2.5, 2.2, 0.9,
		],
	},
	{
		id: "204",
		name: "Apt 204",
		energy: 21.6,
		monthly: 490,
		quota: 800,
		devices: 14,
		totalDevices: 21,
		color: "#2E96FD",
		accentDark: "#1a70cc",
		floors: 3,
		winCols: 2,
		connectivity: "95.2%",
		type: "Executive Unit",
		alerts: [{ type: "warn", msg: "Smart plug unresponsive", time: "07:30 AM" }],
		hourlyData: [
			0.8, 0.7, 0.6, 0.6, 0.8, 1.0, 1.6, 2.1, 2.4, 2.7, 2.3, 2.1, 2.5, 2.3, 2.0, 2.2, 2.0, 1.8,
			1.6, 1.4, 1.2, 2.8, 2.3, 1.0,
		],
		yesterdayData: [
			0.7, 0.5, 0.5, 0.9, 1.9, 2.1, 2.3, 1.8, 1.8, 1.4, 2.0, 1.0, 2.2, 2.0, 1.8, 1.9, 1.7, 1.5,
			1.3, 1.1, 0.9, 2.5, 2.0, 0.8,
		],
		weeklyAvgData: [
			0.6, 0.5, 0.5, 0.8, 1.7, 2.0, 2.1, 1.7, 1.7, 1.3, 2.0, 0.9, 1.9, 1.7, 1.5, 1.6, 1.4, 1.2,
			1.0, 0.8, 0.7, 2.1, 1.7, 0.7,
		],
	},
	{
		id: "302",
		name: "Apt 302",
		energy: 18.9,
		monthly: 420,
		quota: 800,
		devices: 15,
		totalDevices: 21,
		color: "#4CAF50",
		accentDark: "#2d8c3a",
		floors: 5,
		winCols: 3,
		connectivity: "88.9%",
		type: "Garden View",
		alerts: [{ type: "danger", msg: "AC unit offline — needs maintenance", time: "09:14 AM" }],
		hourlyData: [
			0.7, 0.6, 0.6, 0.5, 0.7, 0.9, 1.4, 1.8, 2.1, 2.3, 2.0, 1.8, 2.1, 1.9, 1.8, 1.9, 1.7, 1.6,
			1.4, 1.2, 1.0, 2.4, 2.0, 0.8,
		],
		yesterdayData: [
			0.6, 0.5, 0.4, 0.8, 1.7, 1.9, 2.0, 1.7, 1.6, 1.3, 1.8, 0.9, 1.9, 1.7, 1.5, 1.6, 1.4, 1.2,
			1.0, 0.8, 0.7, 2.1, 1.7, 0.6,
		],
		weeklyAvgData: [
			0.5, 0.4, 0.4, 0.7, 1.5, 1.7, 1.8, 1.5, 1.4, 1.2, 1.8, 0.8, 1.6, 1.4, 1.3, 1.3, 1.1, 0.9,
			0.8, 0.6, 0.6, 1.8, 1.5, 0.5,
		],
	},
	{
		id: "405",
		name: "Apt 405",
		energy: 2.1,
		monthly: 52,
		quota: 800,
		devices: 2,
		totalDevices: 21,
		color: "#9CA3AF",
		accentDark: "#6B7280",
		floors: 3,
		winCols: 2,
		connectivity: "9.5%",
		type: "Vacant Unit",
		alerts: [],
		hourlyData: Array(24).fill(0.1),
		yesterdayData: Array(24).fill(0.1),
		weeklyAvgData: Array(24).fill(0.1),
	},
];

const HOUR_LABELS = [
	"12AM",
	"2AM",
	"4AM",
	"6AM",
	"8AM",
	"10AM",
	"12PM",
	"2PM",
	"4PM",
	"6PM",
	"8PM",
	"10PM",
];

const resolveModelPath = (assetPath) => {
	if (typeof window !== "undefined" && window.location?.href) {
		return new URL(assetPath, window.location.href).toString();
	}

	return assetPath;
};

const MODEL_PATHS = [
	resolveModelPath("models/building.glb"),
	resolveModelPath("building.glb"),
	resolveModelPath("assets/models/building.glb"),
	resolveModelPath("static/models/building.glb"),
	"/models/building.glb",
	"/building.glb",
	"/assets/models/building.glb",
	"/static/models/building.glb",
];

// ─── Pure helper: dispose a Three.js object tree ─────────────────────────────
function disposeObject(obj) {
	obj.traverse((child) => {
		if (child.isMesh) {
			child.geometry?.dispose();
			const mats = Array.isArray(child.material) ? child.material : [child.material];
			mats.forEach((m) => {
				if (!m) return;
				Object.values(m).forEach((v) => {
					if (v?.isTexture) v.dispose();
				});
				m.dispose();
			});
		}
	});
}

// ─── EnergyChartPopup ────────────────────────────────────────────────────────
const EnergyChartPopup = React.memo(({ apartment, onClose, isDark }) => {
	const [chartType, setChartType] = useState("today");
	if (!apartment) return null;

	const chartData = useMemo(() => {
		const raw =
			chartType === "yesterday"
				? apartment.yesterdayData
				: chartType === "avg"
					? apartment.weeklyAvgData
					: apartment.hourlyData;
		return HOUR_LABELS.map((hour, i) => ({
			hour,
			energy: +((raw[i * 2] + raw[i * 2 + 1]) / 2).toFixed(1),
		}));
	}, [apartment, chartType]);

	const totals = useMemo(() => {
		const vals = chartData.map((d) => d.energy);
		const sum = vals.reduce((a, b) => a + b, 0);
		return {
			total: sum.toFixed(1),
			peak: Math.max(...vals).toFixed(1),
			avg: (sum / 12).toFixed(1),
		};
	}, [chartData]);

	const bg = isDark ? "#1E1E22" : "#FFFFFF";
	const card = isDark ? "#2A2A2E" : "#F4F4F4";
	const text = isDark ? "#F5F5F5" : "#1C1C1E";
	const sub = isDark ? "#B3B3B3" : "#6B6B6B";
	const bdr = "#CBCED4";

	return (
		<div
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose();
			}}
			style={{
				position: "fixed",
				inset: 0,
				background: "rgba(0,0,0,0.85)",
				zIndex: 1001,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backdropFilter: "blur(8px)",
				padding: 20,
			}}
		>
			<div
				style={{
					background: bg,
					border: `1px solid ${apartment.color}66`,
					borderRadius: 24,
					width: "100%",
					maxWidth: 800,
					maxHeight: "90vh",
					overflowY: "auto",
					animation: "popupSlideIn 0.3s cubic-bezier(0.34,1.36,0.64,1)",
				}}
			>
				{/* Header */}
				<div
					style={{
						padding: "20px 24px",
						borderBottom: `1px solid ${isDark ? "#2A2A2E" : "#D8D2CA"}`,
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						position: "sticky",
						top: 0,
						background: bg,
						zIndex: 2,
						borderRadius: "24px 24px 0 0",
					}}
				>
					<div>
						<div
							style={{
								position: "absolute",
								top: 0,
								left: 0,
								right: 0,
								height: 3,
								background: apartment.color,
							}}
						/>
						<div style={{ fontSize: 20, fontWeight: 700, color: text }}>
							Energy Consumption Trend
						</div>
						<div style={{ fontSize: 13, color: sub, marginTop: 4 }}>
							{apartment.name} · {apartment.type}
						</div>
					</div>
					<button
						onClick={onClose}
						style={{
							width: 36,
							height: 36,
							borderRadius: 10,
							border: `1px solid ${bdr}`,
							background: card,
							cursor: "pointer",
							fontSize: 18,
							color: sub,
						}}
					>
						✕
					</button>
				</div>

				{/* Tab bar */}
				<div
					style={{
						padding: "16px 24px 0",
						display: "flex",
						gap: 12,
						borderBottom: `1px solid ${isDark ? "#2A2A2E" : "#D8D2CA"}`,
					}}
				>
					{[
						{ id: "today", label: "Today" },
						{ id: "yesterday", label: "Yesterday" },
						{ id: "avg", label: "7-Day Avg" },
					].map((t) => (
						<button
							key={t.id}
							onClick={() => setChartType(t.id)}
							style={{
								padding: "10px 24px",
								borderRadius: 24,
								fontSize: 14,
								fontWeight: 600,
								cursor: "pointer",
								border: "none",
								marginBottom: -1,
								background: chartType === t.id ? apartment.color : "transparent",
								color: chartType === t.id ? "#fff" : sub,
							}}
						>
							{t.label}
						</button>
					))}
				</div>

				{/* Body */}
				<div style={{ padding: 24 }}>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
							gap: 12,
							marginBottom: 24,
						}}
					>
						{[
							{ label: "Total Energy", val: `${totals.total} kWh`, color: apartment.color },
							{ label: "Peak Usage", val: `${totals.peak} kWh`, color: "#F4C430" },
							{ label: "Average", val: `${totals.avg} kWh`, color: "#4CAF50" },
						].map(({ label, val, color }) => (
							<div
								key={label}
								style={{ background: card, borderRadius: 16, padding: 16, border: `1px solid ${bdr}` }}
							>
								<div style={{ fontSize: 11, color: sub, marginBottom: 6 }}>{label}</div>
								<div style={{ fontSize: 28, fontWeight: 700, color }}>{val}</div>
							</div>
						))}
					</div>

					<div
						style={{ background: card, borderRadius: 20, padding: 20, border: `1px solid ${bdr}` }}
					>
						<div
							style={{
								fontSize: 14,
								fontWeight: 600,
								color: text,
								marginBottom: 20,
								textAlign: "center",
							}}
						>
							{chartType === "today"
								? "Today's Energy"
								: chartType === "yesterday"
									? "Yesterday's Energy"
									: "7-Day Average"}
						</div>
						<div style={{ width: "100%", height: 350 }}>
							<ResponsiveContainer>
								<AreaChart data={chartData}>
									<defs>
										<linearGradient id={`cg-${apartment.id}`} x1="0" y1="0" x2="0" y2="1">
											<stop offset="5%" stopColor={apartment.color} stopOpacity={0.4} />
											<stop offset="95%" stopColor={apartment.color} stopOpacity={0.02} />
										</linearGradient>
									</defs>
									<XAxis
										dataKey="hour"
										tick={{ fill: sub, fontSize: 10 }}
										axisLine={{ stroke: bdr }}
										tickLine={false}
										interval={2}
									/>
									<YAxis
										tick={{ fill: sub, fontSize: 10 }}
										axisLine={{ stroke: bdr }}
										tickLine={false}
										label={{ value: "kWh", angle: -90, position: "insideLeft", fill: sub, fontSize: 11 }}
									/>
									<Tooltip
										contentStyle={{
											background: card,
											border: `1px solid ${apartment.color}`,
											borderRadius: 12,
											padding: "8px 12px",
										}}
										labelStyle={{ color: text, fontWeight: 600 }}
										formatter={(v) => [`${v} kWh`, "Energy"]}
									/>
									<Area
										type="monotone"
										dataKey="energy"
										stroke={apartment.color}
										strokeWidth={3}
										fill={`url(#cg-${apartment.id})`}
										dot={{ fill: apartment.color, r: 4, strokeWidth: 2, stroke: card }}
										activeDot={{ r: 7, fill: apartment.color }}
									/>
								</AreaChart>
							</ResponsiveContainer>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Building3DView({ theme: externalTheme }) {
	const [isDark, setIsDark] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [loadProgress, setLoadProgress] = useState(0);
	const [loadError, setLoadError] = useState(null);
	const [selectedApt, setSelectedApt] = useState(null);
	const [showChart, setShowChart] = useState(false);
	const [activeTab, setActiveTab] = useState("overview");
	const [hoveredIdx, setHoveredIdx] = useState(null);
	const [isMobile, setIsMobile] = useState(false);

	// ── Refs for Three.js (never triggers re-renders) ─────────────────────────
	const mountRef = useRef(null);
	const rendererRef = useRef(null);
	const sceneRef = useRef(null);
	const cameraRef = useRef(null);
	const frameRef = useRef(null);
	const buildingsRef = useRef([]);
	const meshCacheRef = useRef([]); // flat mesh list for raycasting
	const modelCacheRef = useRef(null); // cached GLTF scene
	const rafIdRef = useRef(null); // hover-raycast raf
	const clockRef = useRef(new THREE.Clock());
	const timeRef = useRef(0);
	const lightsRef = useRef({});
	const isDarkRef = useRef(isDark); // mirror of isDark for use inside closures

	// Camera control refs
	const rotY = useRef(-0.65);
	const rotX = useRef(0.38);
	const targetY = useRef(-0.65);
	const targetX = useRef(0.38);
	const autoRotate = useRef(true);
	const dragging = useRef(false);
	const prevMouse = useRef({ x: 0, y: 0 });
	const lastMouse = useRef({ x: 0, y: 0 });
	const autoTimer = useRef(null);
	const resizeTimer = useRef(null);
	const raycaster = useRef(new THREE.Raycaster());
	const mouse2d = useRef(new THREE.Vector2());

	// Keep isDarkRef in sync
	useEffect(() => {
		isDarkRef.current = isDark;
	}, [isDark]);

	// ── Mobile detection ──────────────────────────────────────────────────────
	useEffect(() => {
		const check = () => setIsMobile(window.innerWidth <= 768);
		check();
		window.addEventListener("resize", check, { passive: true });
		return () => window.removeEventListener("resize", check);
	}, []);

	// ── Theme detection (no Three.js involvement) ─────────────────────────────
	useEffect(() => {
		if (externalTheme) {
			setIsDark(externalTheme.mode === "dark");
			return;
		}
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const apply = () =>
			setIsDark(document.documentElement.classList.contains("dark") || mq.matches);
		apply();
		const obs = new MutationObserver(apply);
		obs.observe(document.documentElement, { attributes: true });
		mq.addEventListener("change", apply);
		return () => {
			obs.disconnect();
			mq.removeEventListener("change", apply);
		};
	}, [externalTheme]);

	// ── Update scene colours when theme toggles (no scene rebuild!) ───────────
	useEffect(() => {
		const scene = sceneRef.current;
		const renderer = rendererRef.current;
		if (!scene || !renderer) return;

		const bg = new THREE.Color(isDark ? 0x0a0a1a : 0xe8f0e0);
		scene.background = bg;
		scene.fog = new THREE.FogExp2(isDark ? 0x0a0a1a : 0xe8f0e0, 0.008);
		renderer.setClearColor(bg);

		if (lightsRef.current.ambient) {
			lightsRef.current.ambient.color.set(isDark ? 0x2a2a35 : 0xe8e0d8);
			lightsRef.current.ambient.intensity = isDark ? 0.55 : 0.65;
		}
		if (lightsRef.current.sun) {
			lightsRef.current.sun.intensity = isDark ? 1.1 : 1.4;
		}
	}, [isDark]);

	// ── Callbacks (stable – no deps that change) ──────────────────────────────
	const handleBuildingClick = useCallback((index) => {
		setSelectedApt(APARTMENTS[index]);
		setActiveTab("overview");
		setShowChart(false);
	}, []);

	const handleCloseSidebar = useCallback(() => {
		setSelectedApt(null);
		setShowChart(false);
	}, []);

	// ── Three.js scene init (runs once) ──────────────────────────────────────
	useEffect(() => {
		const container = mountRef.current;
		if (!container) return;

		// ── Renderer ────────────────────────────────────────────────────────────
		const renderer = new THREE.WebGLRenderer({
			antialias: true,
			powerPreference: "high-performance",
		});
		renderer.setSize(container.clientWidth, container.clientHeight);
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFSoftShadowMap;
		renderer.setClearColor(isDarkRef.current ? 0x0a0a1a : 0xe8f0e0);
		// Hint the browser to composite this on the GPU
		renderer.domElement.style.willChange = "transform";
		container.appendChild(renderer.domElement);
		rendererRef.current = renderer;

		// ── Scene ────────────────────────────────────────────────────────────────
		const dark = isDarkRef.current;
		const scene = new THREE.Scene();
		scene.background = new THREE.Color(dark ? 0x0a0a1a : 0xe8f0e0);
		scene.fog = new THREE.FogExp2(dark ? 0x0a0a1a : 0xe8f0e0, 0.008);
		sceneRef.current = scene;

		// ── Camera ────────────────────────────────────────────────────────────────
		const camera = new THREE.PerspectiveCamera(
			42,
			container.clientWidth / container.clientHeight,
			0.1,
			80,
		);
		camera.position.set(16, 11, 18);
		camera.lookAt(0, 1.2, 0);
		cameraRef.current = camera;

		// ── Lighting ─────────────────────────────────────────────────────────────
		const ambient = new THREE.AmbientLight(dark ? 0x2a2a35 : 0xe8e0d8, dark ? 0.55 : 0.65);
		scene.add(ambient);
		lightsRef.current.ambient = ambient;

		const sun = new THREE.DirectionalLight(dark ? 0xfff5e6 : 0xfff8ed, dark ? 1.1 : 1.4);
		sun.position.set(14, 22, 10);
		sun.castShadow = true;
		Object.assign(sun.shadow.mapSize, { width: 1024, height: 1024 });
		sun.shadow.camera.near = 0.5;
		sun.shadow.camera.far = 45;
		sun.shadow.camera.left = -15;
		sun.shadow.camera.right = 15;
		sun.shadow.camera.top = 15;
		sun.shadow.camera.bottom = -15;
		scene.add(sun);
		lightsRef.current.sun = sun;

		// ── Environment geometry ─────────────────────────────────────────────────
		// Ground
		const groundMat = new THREE.MeshStandardMaterial({
			color: dark ? 0x18181c : 0xf0eae3,
			roughness: 0.75,
			metalness: 0.03,
		});
		const ground = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), groundMat);
		ground.rotation.x = -Math.PI / 2;
		ground.position.y = -0.12;
		ground.receiveShadow = true;
		scene.add(ground);

		const grid = new THREE.GridHelper(
			40,
			20,
			dark ? 0x4a6a4a : 0xa0c0a0,
			dark ? 0x2a4a2a : 0xc0d8c0,
		);
		grid.position.y = -0.12;
		grid.material.transparent = true;
		grid.material.opacity = dark ? 0.1 : 0.15;
		scene.add(grid);

		// Bushes – share one geometry
		const bushGeo = new THREE.SphereGeometry(0.35, 5, 5);
		const bushMat = new THREE.MeshStandardMaterial({
			color: dark ? 0x3a6a3a : 0x6a9a4a,
			roughness: 0.6,
		});
		[
			[-9.5, -9.5],
			[-6.5, -9.5],
			[6.5, -9.5],
			[9.5, -9.5],
			[-9.5, 9.5],
			[-6.5, 9.5],
			[6.5, 9.5],
			[9.5, 9.5],
			[-11, -4.5],
			[11, -4.5],
			[-11, 4.5],
			[11, 4.5],
			[-4.5, -11],
			[4.5, -11],
			[-4.5, 11],
			[4.5, 11],
		].forEach(([x, z]) => {
			const b = new THREE.Mesh(bushGeo, bushMat);
			b.position.set(x, 0.08, z);
			b.castShadow = true;
			scene.add(b);
		});

		// Lamp posts – shared geometries
		const poleMat = new THREE.MeshStandardMaterial({
			color: dark ? 0x4a5560 : 0x7a6a54,
			metalness: 0.7,
			roughness: 0.4,
		});
		const lampHeadMat = new THREE.MeshStandardMaterial({
			color: dark ? 0xbbaa77 : 0xc9a35f,
			metalness: 0.8,
			roughness: 0.3,
			emissive: dark ? 0xc9a35f : 0xd4b070,
			emissiveIntensity: dark ? 0.35 : 0.25,
		});
		const glowMat = new THREE.MeshStandardMaterial({
			color: 0xffcc88,
			emissive: 0xffaa55,
			emissiveIntensity: dark ? 0.5 : 0.35,
			transparent: true,
			opacity: 0.8,
		});
		const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 3.0, 5);
		const armGeo = new THREE.BoxGeometry(0.7, 0.08, 0.32);
		const headGeo = new THREE.BoxGeometry(0.48, 0.1, 0.42);
		const glowGeo = new THREE.SphereGeometry(0.14, 6, 6);

		[
			[-4.5, -4.5],
			[4.5, -4.5],
			[-4.5, 4.5],
			[4.5, 4.5],
			[-10, -10],
			[10, -10],
			[-10, 10],
			[10, 10],
		].forEach(([x, z]) => {
			const pole = new THREE.Mesh(poleGeo, poleMat);
			pole.position.set(x, 1.5, z);
			pole.castShadow = true;
			scene.add(pole);
			const arm = new THREE.Mesh(armGeo, poleMat);
			arm.position.set(x + 0.45, 3.05, z);
			scene.add(arm);
			const head = new THREE.Mesh(headGeo, lampHeadMat);
			head.position.set(x + 0.78, 3.02, z);
			scene.add(head);
			const glow = new THREE.Mesh(glowGeo, glowMat);
			glow.position.set(x + 0.78, 2.98, z);
			scene.add(glow);
		});

		// Particles
		const pCount = 150;
		const pGeo = new THREE.BufferGeometry();
		const pPos = new Float32Array(pCount * 3);
		for (let i = 0; i < pCount; i++) {
			pPos[i * 3] = (Math.random() - 0.5) * 48;
			pPos[i * 3 + 1] = Math.random() * 7;
			pPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
		}
		pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
		const pMat = new THREE.PointsMaterial({
			color: dark ? 0xc9a35f : 0xb89a6a,
			size: 0.04,
			transparent: true,
			opacity: dark ? 0.12 : 0.08,
			blending: THREE.AdditiveBlending,
		});
		const particles = new THREE.Points(pGeo, pMat);
		scene.add(particles);
		lightsRef.current.particles = particles;

		// ── Load buildings ────────────────────────────────────────────────────────
		const placeBuildingScene = (gltfScene) => {
			BUILDINGS.forEach((b, i) => {
				const clone = gltfScene.clone(true);
				clone.position.set(...b.position);
				clone.scale.setScalar(b.scale);
				clone.rotation.set(...b.rotation);
				clone.userData = { buildingId: b.id, aptIndex: i };
				scene.add(clone);
				buildingsRef.current.push(clone);
			});
			// Build flat mesh cache for raycasting
			const meshes = [];
			buildingsRef.current.forEach((g) =>
				g.traverse((c) => {
					if (c.isMesh) meshes.push(c);
				}),
			);
			meshCacheRef.current = meshes;
			setIsLoading(false);
		};

		if (modelCacheRef.current) {
			placeBuildingScene(modelCacheRef.current);
		} else {
			const loader = new GLTFLoader();
			let idx = 0;
			const tryNext = () => {
				if (idx >= MODEL_PATHS.length) {
					setLoadError(
						"Could not load building model. Check that the asset is packaged with the desktop app.",
					);
					setIsLoading(false);
					return;
				}
				loader.load(
					MODEL_PATHS[idx],
					(gltf) => {
						modelCacheRef.current = gltf.scene;
						placeBuildingScene(gltf.scene);
					},
					(p) => setLoadProgress((p.loaded / p.total) * 100),
					() => {
						idx++;
						tryNext();
					},
				);
			};
			tryNext();
		}

		// ── Render loop (stored in ref, never recreated) ───────────────────────
		const loop = () => {
			frameRef.current = requestAnimationFrame(loop);
			const delta = Math.min(clockRef.current.getDelta(), 0.033);
			timeRef.current += delta;

			rotY.current += (targetY.current - rotY.current) * 0.055;
			rotX.current += (targetX.current - rotX.current) * 0.055;
			if (autoRotate.current) targetY.current += 0.0012;

			const dist = 19.5;
			camera.position.set(
				dist * Math.sin(rotY.current) * Math.cos(rotX.current),
				dist * Math.sin(rotX.current) + 2.8,
				dist * Math.cos(rotY.current) * Math.cos(rotX.current),
			);
			camera.lookAt(0, 1.2, 0);

			if (Math.floor(timeRef.current * 30) % 2 === 0) {
				particles.rotation.y += 0.0005;
				particles.rotation.x = Math.sin(timeRef.current * 0.1) * 0.03;
			}

			renderer.render(scene, camera);
		};
		loop();

		// ── Page visibility – pause when tab hidden ────────────────────────────
		const onVisibility = () => {
			if (document.hidden) {
				cancelAnimationFrame(frameRef.current);
			} else {
				clockRef.current.getDelta(); // drain elapsed so no spike
				loop();
			}
		};
		document.addEventListener("visibilitychange", onVisibility);

		// ── Input handlers ────────────────────────────────────────────────────
		const getRayIdx = (cx, cy) => {
			const rect = container.getBoundingClientRect();
			mouse2d.current.x = ((cx - rect.left) / rect.width) * 2 - 1;
			mouse2d.current.y = ((cy - rect.top) / rect.height) * -2 + 1;
			raycaster.current.setFromCamera(mouse2d.current, camera);
			const hits = raycaster.current.intersectObjects(meshCacheRef.current);
			if (!hits.length) return null;
			let obj = hits[0].object;
			while (obj && obj.parent !== scene) obj = obj.parent;
			return obj?.userData?.aptIndex ?? null;
		};

		const onMouseDown = (e) => {
			dragging.current = false;
			prevMouse.current = { x: e.clientX, y: e.clientY };
			autoRotate.current = false;
			clearTimeout(autoTimer.current);
		};

		const onMouseMove = (e) => {
			const dx = e.clientX - prevMouse.current.x;
			const dy = e.clientY - prevMouse.current.y;
			if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragging.current = true;

			if (dragging.current && e.buttons === 1) {
				targetY.current += dx * 0.0055;
				targetX.current = Math.max(0.18, Math.min(0.68, targetX.current - dy * 0.005));
				prevMouse.current = { x: e.clientX, y: e.clientY };
				setHoveredIdx(null);
				container.style.cursor = "grabbing";
			} else {
				container.style.cursor = "grab";
				const mx = Math.abs(e.clientX - lastMouse.current.x);
				const my = Math.abs(e.clientY - lastMouse.current.y);
				if (mx > 5 || my > 5) {
					lastMouse.current = { x: e.clientX, y: e.clientY };
					cancelAnimationFrame(rafIdRef.current);
					const cx = e.clientX;
					const cy = e.clientY;
					rafIdRef.current = requestAnimationFrame(() => {
						setHoveredIdx(getRayIdx(cx, cy));
						rafIdRef.current = null;
					});
				}
			}
		};

		const onMouseUp = (e) => {
			if (!dragging.current) {
				const idx = getRayIdx(e.clientX, e.clientY);
				if (idx !== null) handleBuildingClick(idx);
			}
			clearTimeout(autoTimer.current);
			autoTimer.current = setTimeout(() => {
				autoRotate.current = true;
			}, 4000);
			container.style.cursor = "grab";
		};

		const onMouseLeave = () => {
			setHoveredIdx(null);
			container.style.cursor = "grab";
		};

		// Touch support
		const onTouchEnd = (e) => {
			if (e.changedTouches.length) {
				const t = e.changedTouches[0];
				const idx = getRayIdx(t.clientX, t.clientY);
				if (idx !== null) handleBuildingClick(idx);
			}
		};

		container.addEventListener("mousedown", onMouseDown, { passive: true });
		container.addEventListener("mousemove", onMouseMove, { passive: true });
		container.addEventListener("mouseup", onMouseUp);
		container.addEventListener("mouseleave", onMouseLeave, { passive: true });
		container.addEventListener("touchend", onTouchEnd);
		container.style.cursor = "grab";

		// ── Resize ────────────────────────────────────────────────────────────
		const onResize = () => {
			clearTimeout(resizeTimer.current);
			resizeTimer.current = setTimeout(() => {
				if (!mountRef.current) return;
				const w = mountRef.current.clientWidth;
				const h = mountRef.current.clientHeight;
				camera.aspect = w / h;
				camera.updateProjectionMatrix();
				renderer.setSize(w, h);
			}, 100);
		};
		window.addEventListener("resize", onResize, { passive: true });

		// ── Cleanup ───────────────────────────────────────────────────────────
		return () => {
			cancelAnimationFrame(frameRef.current);
			cancelAnimationFrame(rafIdRef.current);
			clearTimeout(autoTimer.current);
			clearTimeout(resizeTimer.current);

			document.removeEventListener("visibilitychange", onVisibility);
			window.removeEventListener("resize", onResize);
			container.removeEventListener("mousedown", onMouseDown);
			container.removeEventListener("mousemove", onMouseMove);
			container.removeEventListener("mouseup", onMouseUp);
			container.removeEventListener("mouseleave", onMouseLeave);
			container.removeEventListener("touchend", onTouchEnd);

			// Dispose every mesh, geometry, material and texture
			scene.traverse(disposeObject);
			scene.clear();

			renderer.dispose();
			renderer.forceContextLoss();
			if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);

			buildingsRef.current = [];
			meshCacheRef.current = [];
			lightsRef.current = {};
		};
		// ⚠️  Empty deps: scene is built once. Theme changes go through the separate effect above.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// ── Derived theme values (pure computation, no Three.js) ─────────────────
	const C = useMemo(
		() => ({
			bg: isDark ? "#0a0a1a" : "#e8f0e0",
			panel: isDark ? "#1E1E22" : "#FFFFFF",
			card: isDark ? "#2A2A2E" : "#F4F4F4",
			text: isDark ? "#F5F5F5" : "#1C1C1E",
			sub: isDark ? "#B3B3B3" : "#6B6B6B",
			div: isDark ? "#2A2A2E" : "#D8D2CA",
			bdr: "#CBCED4",
			brand: "#C9A35F",
			yellow: "#F4C430",
			green: "#4CAF50",
			red: "#D92D20",
			redBg: isDark ? "#2A1517" : "#FEF2F2",
			yelBg: isDark ? "#332800" : "#FEF3C7",
		}),
		[isDark],
	);

	return (
		<div
			style={{
				fontFamily: "DM Sans,sans-serif",
				background: C.bg,
				borderRadius: isMobile ? 0 : 20,
				overflow: "hidden",
				boxShadow: isMobile ? "none" : "0 4px 28px rgba(0,0,0,0.09)",
				height: "100%",
				display: "flex",
				flexDirection: "column",
			}}
		>
			{/* ── Header ── */}
			<div
				style={{
					background: C.panel,
					padding: isMobile ? "8px 16px" : "10px 20px",
					borderBottom: `1px solid ${C.div}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 16,
					flexWrap: "wrap",
				}}
			>
				<div>
					<div
						style={{
							fontSize: isMobile ? 13 : 15,
							fontWeight: 600,
							color: C.text,
							letterSpacing: -0.2,
						}}
					>
						Building View
					</div>
					<div style={{ fontSize: isMobile ? 9 : 11, color: C.sub }}>
						Skyline Residences · Block A · 4 Units
					</div>
				</div>
				<div
					style={{ display: "flex", gap: 8, overflowX: "auto", flexShrink: 0, maxWidth: "60%" }}
				>
					{APARTMENTS.map((apt, i) => (
						<div
							key={apt.id}
							onClick={() => handleBuildingClick(i)}
							style={{
								display: "flex",
								alignItems: "center",
								gap: 6,
								cursor: "pointer",
								opacity: selectedApt?.id === apt.id ? 1 : 0.6,
								padding: "4px 10px",
								borderRadius: 20,
								flexShrink: 0,
								transition: "all 0.2s",
								background: selectedApt?.id === apt.id ? `${apt.color}15` : "transparent",
								border:
									selectedApt?.id === apt.id ? `1px solid ${apt.color}30` : "1px solid transparent",
							}}
						>
							<div style={{ width: 8, height: 8, borderRadius: "50%", background: apt.color }} />
							<span style={{ fontSize: 11, fontWeight: 500, color: C.text }}>{apt.name}</span>
							<span style={{ fontSize: 10, color: C.sub }}>{apt.energy} kWh</span>
						</div>
					))}
				</div>
			</div>

			{/* ── Canvas + Sidebar ── */}
			<div
				style={{
					display: "flex",
					flexDirection: "row",
					height: 450,
					flexShrink: 0,
					position: "relative",
				}}
			>
				{/* Canvas */}
				<div style={{ flex: 1, height: "100%", position: "relative", overflow: "hidden" }}>
					<div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab" }} />

					{/* Loading */}
					{isLoading && !loadError && (
						<div
							style={{
								position: "absolute",
								inset: 0,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								background: "rgba(0,0,0,0.4)",
								backdropFilter: "blur(8px)",
								zIndex: 20,
							}}
						>
							<div
								style={{
									background: isDark ? "rgba(30,30,34,0.9)" : "rgba(255,255,255,0.9)",
									borderRadius: 16,
									padding: "16px 24px",
									display: "flex",
									flexDirection: "column",
									alignItems: "center",
									gap: 12,
								}}
							>
								<div
									style={{
										width: 32,
										height: 32,
										border: `3px solid ${C.brand}`,
										borderTopColor: "transparent",
										borderRadius: "50%",
										animation: "spin 0.75s linear infinite",
									}}
								/>
								<span style={{ fontSize: 13, color: C.sub }}>
									Loading… {Math.round(loadProgress)}%
								</span>
							</div>
						</div>
					)}

					{/* Error */}
					{loadError && (
						<div
							style={{
								position: "absolute",
								inset: 0,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								background: "rgba(0,0,0,0.5)",
								backdropFilter: "blur(8px)",
								zIndex: 20,
							}}
						>
							<div
								style={{
									background: C.panel,
									borderRadius: 16,
									padding: 20,
									textAlign: "center",
									maxWidth: 300,
								}}
							>
								<div style={{ fontSize: 14, fontWeight: 500, color: C.red, marginBottom: 8 }}>
									Error Loading Model
								</div>
								<div style={{ fontSize: 12, color: C.sub }}>{loadError}</div>
							</div>
						</div>
					)}

					{/* Hover tooltip */}
					{hoveredIdx !== null && !selectedApt && (
						<div
							style={{
								position: "absolute",
								top: 14,
								left: "50%",
								transform: "translateX(-50%)",
								background: isDark ? "rgba(30,30,34,0.96)" : "rgba(255,255,255,0.96)",
								backdropFilter: "blur(10px)",
								border: `1.5px solid ${APARTMENTS[hoveredIdx].color}66`,
								borderRadius: 14,
								padding: "6px 16px",
								display: "flex",
								alignItems: "center",
								gap: 8,
								pointerEvents: "none",
								boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
								whiteSpace: "nowrap",
								zIndex: 5,
							}}
						>
							<span
								style={{
									width: 8,
									height: 8,
									borderRadius: "50%",
									background: APARTMENTS[hoveredIdx].color,
									display: "inline-block",
								}}
							/>
							<span style={{ fontWeight: 700, color: APARTMENTS[hoveredIdx].color, fontSize: 12 }}>
								{APARTMENTS[hoveredIdx].name}
							</span>
							<span style={{ color: isDark ? "#4a4a55" : "#d0c8bc" }}>|</span>
							<span style={{ color: C.text, fontSize: 11, fontWeight: 500 }}>
								{APARTMENTS[hoveredIdx].energy} kWh
							</span>
						</div>
					)}

					{/* Instruction hint */}
					<div
						style={{
							position: "absolute",
							bottom: 14,
							left: "50%",
							transform: "translateX(-50%)",
							background: isDark ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.82)",
							backdropFilter: "blur(6px)",
							border: `1px solid ${C.bdr}`,
							borderRadius: 20,
							padding: "4px 14px",
							fontSize: isMobile ? 9 : 11,
							color: C.sub,
							pointerEvents: "none",
							whiteSpace: "nowrap",
							zIndex: 10,
						}}
					>
						Drag to rotate · Click any building to inspect
					</div>
				</div>

				{/* ── Sidebar ── */}
				{selectedApt && (
					<div
						style={{
							position: "absolute",
							top: 0,
							right: 0,
							bottom: 0,
							width: isMobile ? "80%" : 300,
							background: C.panel,
							boxShadow: "-8px 0 32px rgba(0,0,0,0.12)",
							zIndex: 30,
							display: "flex",
							flexDirection: "column",
							overflowY: "auto",
							borderLeft: `1px solid ${C.div}`,
							animation: "slideIn 0.3s ease-out",
							borderRadius: "16px 0 0 16px",
						}}
					>
						{/* Sidebar header */}
						<div
							style={{
								padding: "20px 20px 16px",
								borderBottom: `1px solid ${C.div}`,
								background: `linear-gradient(135deg,${selectedApt.color}08 0%,${selectedApt.color}02 100%)`,
								position: "sticky",
								top: 0,
								zIndex: 10,
							}}
						>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									alignItems: "flex-start",
									marginBottom: 12,
								}}
							>
								<div>
									<div
										style={{
											fontSize: 24,
											fontWeight: 800,
											color: selectedApt.color,
											letterSpacing: -0.5,
										}}
									>
										{selectedApt.name}
									</div>
									<div
										style={{
											fontSize: 12,
											color: C.sub,
											marginTop: 4,
											display: "flex",
											alignItems: "center",
											gap: 6,
										}}
									>
										<span
											style={{
												display: "inline-block",
												width: 6,
												height: 6,
												borderRadius: "50%",
												background: selectedApt.color,
											}}
										/>
										{selectedApt.floors} Floors · {selectedApt.type}
									</div>
								</div>
								<button
									onClick={handleCloseSidebar}
									style={{
										width: 32,
										height: 32,
										borderRadius: 10,
										border: `1px solid ${C.bdr}`,
										background: C.card,
										cursor: "pointer",
										fontSize: 16,
										color: C.sub,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									✕
								</button>
							</div>
							{selectedApt.alerts.length > 0 && (
								<div
									onClick={() => setActiveTab("alerts")}
									style={{
										display: "inline-flex",
										alignItems: "center",
										gap: 6,
										padding: "6px 14px",
										borderRadius: 24,
										fontSize: 11,
										fontWeight: 600,
										cursor: "pointer",
										background: C.yelBg,
										color: "#D97706",
										border: "1px solid rgba(217,119,6,0.2)",
									}}
								>
									{selectedApt.alerts.length} Alert{selectedApt.alerts.length > 1 ? "s" : ""} →
								</div>
							)}
						</div>

						{/* Tabs */}
						<div
							style={{
								display: "flex",
								padding: "0 20px",
								gap: 24,
								borderBottom: `1px solid ${C.div}`,
								background: C.panel,
							}}
						>
							{["overview", "alerts"].map((tab) => (
								<button
									key={tab}
									onClick={() => setActiveTab(tab)}
									style={{
										padding: "12px 0",
										fontSize: 13,
										fontWeight: 600,
										textTransform: "capitalize",
										cursor: "pointer",
										border: "none",
										background: "transparent",
										color: activeTab === tab ? selectedApt.color : C.sub,
										borderBottom: `2px solid ${activeTab === tab ? selectedApt.color : "transparent"}`,
										transition: "all 0.2s",
									}}
								>
									{tab}
								</button>
							))}
						</div>

						{/* Tab content */}
						<div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
							{activeTab === "overview" && (
								<>
									{/* Stats grid */}
									<div
										style={{
											display: "grid",
											gridTemplateColumns: "1fr 1fr",
											gap: 12,
											marginBottom: 20,
										}}
									>
										{[
											{ label: "Energy Today", val: `${selectedApt.energy}`, unit: "kWh" },
											{ label: "Monthly", val: `${selectedApt.monthly}`, unit: "kWh" },
											{ label: "Total Devices", val: `${selectedApt.totalDevices}`, unit: "" },
											{
												label: "Active Devices",
												val: `${selectedApt.devices}`,
												unit: `/${selectedApt.totalDevices}`,
											},
										].map(({ label, val, unit }) => (
											<div
												key={label}
												style={{
													background: C.card,
													borderRadius: 16,
													padding: 14,
													border: `1px solid ${C.bdr}`,
												}}
											>
												<div style={{ fontSize: 11, color: C.sub, marginBottom: 6, fontWeight: 500 }}>
													{label}
												</div>
												<div style={{ fontSize: 24, fontWeight: 800, color: selectedApt.color }}>
													{val}
													<span style={{ fontSize: 12, fontWeight: 400 }}>{unit}</span>
												</div>
											</div>
										))}
									</div>

									{/* Connectivity bar */}
									<div
										style={{
											background: C.card,
											borderRadius: 16,
											padding: 16,
											marginBottom: 20,
											border: `1px solid ${C.bdr}`,
										}}
									>
										<div
											style={{
												display: "flex",
												justifyContent: "space-between",
												alignItems: "center",
												marginBottom: 10,
											}}
										>
											<span style={{ fontSize: 12, fontWeight: 600, color: C.sub }}>Connectivity</span>
											<span
												style={{
													fontSize: 14,
													fontWeight: 700,
													color: selectedApt.connectivity === "100%" ? C.green : selectedApt.color,
												}}
											>
												{selectedApt.connectivity}
											</span>
										</div>
										<div style={{ height: 6, background: C.bdr, borderRadius: 3, overflow: "hidden" }}>
											<div
												style={{
													width: selectedApt.connectivity,
													height: "100%",
													background: selectedApt.color,
													borderRadius: 3,
												}}
											/>
										</div>
									</div>

									<button
										onClick={() => setShowChart(true)}
										style={{
											width: "100%",
											padding: 14,
											borderRadius: 40,
											fontWeight: 600,
											cursor: "pointer",
											background: `${selectedApt.color}15`,
											border: `1px solid ${selectedApt.color}40`,
											color: selectedApt.color,
											fontSize: 13,
											transition: "all 0.2s",
											display: "flex",
											alignItems: "center",
											justifyContent: "center",
											gap: 8,
										}}
									>
										View Energy Trends
									</button>
								</>
							)}

							{activeTab === "alerts" && (
								<div>
									{selectedApt.alerts.length === 0 ? (
										<div
											style={{
												textAlign: "center",
												padding: "48px 20px",
												background: C.card,
												borderRadius: 16,
												border: `1px solid ${C.bdr}`,
											}}
										>
											<div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 6 }}>
												No Active Alerts
											</div>
											<div style={{ fontSize: 12, color: C.sub }}>All systems operating normally</div>
										</div>
									) : (
										selectedApt.alerts.map((alert, idx) => (
											<div
												key={idx}
												style={{
													padding: 14,
													borderRadius: 14,
													marginBottom: 12,
													display: "flex",
													gap: 12,
													background: alert.type === "danger" ? C.redBg : C.yelBg,
													border: `1px solid ${alert.type === "danger" ? `${C.red}30` : "rgba(217,119,6,0.2)"}`,
												}}
											>
												<div
													style={{
														width: 8,
														height: 8,
														borderRadius: "50%",
														marginTop: 4,
														background: alert.type === "danger" ? C.red : "#D97706",
													}}
												/>
												<div>
													<div
														style={{
															fontSize: 13,
															fontWeight: 600,
															marginBottom: 4,
															color: alert.type === "danger" ? C.red : "#D97706",
														}}
													>
														{alert.msg}
													</div>
													<div style={{ fontSize: 11, color: C.sub }}>{alert.time} · Today</div>
												</div>
											</div>
										))
									)}
								</div>
							)}
						</div>
					</div>
				)}
			</div>

			<style>{`
        @keyframes spin        { to { transform: rotate(360deg); } }
        @keyframes slideIn     { from { opacity:0; transform:translateX(100%); } to { opacity:1; transform:translateX(0); } }
        @keyframes popupSlideIn{ from { opacity:0; transform:scale(0.93) translateY(24px); } to { opacity:1; transform:scale(1) translateY(0); } }
      `}</style>

			{showChart && selectedApt && (
				<EnergyChartPopup
					apartment={selectedApt}
					onClose={() => setShowChart(false)}
					isDark={isDark}
				/>
			)}
		</div>
	);
}
