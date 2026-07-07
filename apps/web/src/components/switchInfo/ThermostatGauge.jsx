import { THERMO_MODE_STATUS, elementProps } from "@packages/shared";
import { useEffect, useRef, useState } from "react";

// ─── Constants — mirrors mobile exactly ───────────────────────────────────────
const MIN_TEMP = 16;
const MAX_TEMP = 40;

const CX = 96;
const CY = 100;
const R = 85;
const Ri = 68;
const SVG_W = 192;
const SVG_H = 116;

const ARC_X_MIN = CX - R; // 11
const ARC_X_MAX = CX + R; // 181

// ─── Pure geometry helpers — identical to mobile ──────────────────────────────
function ptScreen(r, phi) {
	const rad = (phi * Math.PI) / 180;
	return [CX - r * Math.cos(rad), CY - r * Math.sin(rad)];
}

function semiPath(r) {
	const [x1, y1] = ptScreen(r, 0);
	const [x2, y2] = ptScreen(r, 180);
	return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

function buildArcPath(r, endPhi) {
	if (endPhi <= 0.5) return "";
	const [x1, y1] = ptScreen(r, 0);
	const [ex, ey] = ptScreen(r, endPhi);
	const large = endPhi >= 180 ? 1 : 0;
	return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large},1 ${ex.toFixed(1)},${ey.toFixed(1)}`;
}

function tempToPct(temp) {
	return Math.max(0, Math.min(1, (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)));
}

function arcColorAt(phi) {
	const [x] = ptScreen(R, phi);
	const t = Math.max(0, Math.min(1, (x - ARC_X_MIN) / (ARC_X_MAX - ARC_X_MIN)));
	const lerp = (a, b, s) => Math.round(a + (b - a) * s);
	const hex = (h) => [
		parseInt(h.slice(1, 3), 16),
		parseInt(h.slice(3, 5), 16),
		parseInt(h.slice(5, 7), 16),
	];
	const [r1, g1, b1] = hex("#4a3510");
	const [r2, g2, b2] = hex("#c9952a");
	const [r3, g3, b3] = hex("#f5d060");
	if (t <= 0.5) {
		const s = t / 0.5;
		return `rgb(${lerp(r1, r2, s)},${lerp(g1, g2, s)},${lerp(b1, b2, s)})`;
	}
	const s = (t - 0.5) / 0.5;
	return `rgb(${lerp(r2, r3, s)},${lerp(g2, g3, s)},${lerp(b2, b3, s)})`;
}

// ─── Animated arcs — mirrors mobile AnimatedArcs using requestAnimationFrame ──
function AnimatedArcs({ pct, opacity }) {
	const outerPathRef = useRef(null);
	const innerPathRef = useRef(null);
	const outerEndCapRef = useRef(null);
	const innerEndCapRef = useRef(null);
	const outerStartCapRef = useRef(null);
	const outerStartRingRef = useRef(null);
	const innerStartCapRef = useRef(null);

	const animRef = useRef(null);
	const currentPctRef = useRef(pct);
	const targetPctRef = useRef(pct);

	const initPhi = pct * 180;
	const [iEx, iEy] = ptScreen(R, initPhi);
	const [iEix, iEiy] = ptScreen(Ri, initPhi);
	const initCol = arcColorAt(initPhi);
	const startCol = arcColorAt(0);

	const [START_X_R, START_Y_R] = ptScreen(R, 0);
	const [START_X_Ri, START_Y_Ri] = ptScreen(Ri, 0);

	// Animate currentPct → targetPct over ~600ms, mirrors mobile Animated.timing duration
	useEffect(() => {
		targetPctRef.current = pct;
		const DURATION = 600;
		let startTime = null;
		const fromPct = currentPctRef.current;

		const tick = (now) => {
			if (!startTime) startTime = now;
			const elapsed = now - startTime;
			const progress = Math.min(elapsed / DURATION, 1);
			// ease-in-out
			const eased =
				progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;

			const value = fromPct + (targetPctRef.current - fromPct) * eased;
			currentPctRef.current = value;

			const phi = value * 180;
			const outerD = buildArcPath(R, phi) || "M-1,-1";
			const innerD = buildArcPath(Ri, phi) || "M-1,-1";
			const [ex, ey] = ptScreen(R, phi);
			const [eix, eiy] = ptScreen(Ri, phi);
			const col = arcColorAt(phi);

			outerPathRef.current?.setAttribute("d", outerD);
			innerPathRef.current?.setAttribute("d", innerD);
			outerEndCapRef.current?.setAttribute("cx", ex.toFixed(1));
			outerEndCapRef.current?.setAttribute("cy", ey.toFixed(1));
			outerEndCapRef.current?.setAttribute("fill", col);
			innerEndCapRef.current?.setAttribute("cx", eix.toFixed(1));
			innerEndCapRef.current?.setAttribute("cy", eiy.toFixed(1));
			innerEndCapRef.current?.setAttribute("fill", col);

			if (progress < 1) {
				animRef.current = requestAnimationFrame(tick);
			}
		};

		cancelAnimationFrame(animRef.current);
		animRef.current = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(animRef.current);
	}, [pct]);

	return (
		<>
			{/* Outer colored arc */}
			<path
				ref={outerPathRef}
				d={buildArcPath(R, initPhi) || "M-1,-1"}
				fill="none"
				stroke="url(#arcG)"
				strokeWidth={10}
				strokeLinecap={pct ? "butt" : "round"}
				opacity={opacity ?? 1}
			/>

			{/* Outer start cap ring + filled dot */}
			{pct ? (
				<circle
					ref={outerStartRingRef}
					cx={START_X_R.toFixed(1)}
					cy={START_Y_R.toFixed(1)}
					r={4.5}
					fill="none"
					stroke={startCol}
					strokeWidth={1}
				/>
			) : null}
			{pct ? (
				<circle
					ref={outerStartCapRef}
					cx={START_X_R.toFixed(1)}
					cy={START_Y_R.toFixed(1)}
					r={5}
					fill={startCol}
				/>
			) : null}

			{/* Outer end cap */}
			{pct ? (
				<circle
					ref={outerEndCapRef}
					cx={iEx.toFixed(1)}
					cy={iEy.toFixed(1)}
					r={5}
					fill={initCol}
				/>
			) : null}

			{/* Inner dashed colored arc — strokeWidth + dasharray match grey track */}
			<path
				ref={innerPathRef}
				d={buildArcPath(Ri, initPhi) || "M-1,-1"}
				fill="none"
				stroke="url(#arcGi)"
				strokeWidth={1.5}
				strokeLinecap="butt"
				strokeDasharray="3 6"
				strokeDashoffset="0"
			/>

			{/* Inner start dot */}
			<circle
				ref={innerStartCapRef}
				cx={START_X_Ri.toFixed(1)}
				cy={START_Y_Ri.toFixed(1)}
				r={0.75}
				fill={startCol}
			/>

			{/* Inner end dot */}
			<circle
				ref={innerEndCapRef}
				cx={iEix.toFixed(1)}
				cy={iEiy.toFixed(1)}
				r={0.75}
				fill={initCol}
			/>
		</>
	);
}

// ─── Main component — mirrors mobile ThermostatGauge props exactly ─────────────
export default function ThermostatGauge({
	temperature = 24,
	connectivity = false,
	theme,
	displayTemp = "Room Temperature",
	activeMode,
}) {
	const pct = tempToPct(temperature);

	return (
		<div
          {...elementProps("ThermostatGauge_Container")}
			style={{
				width: "100%",
				aspectRatio: `${SVG_W} / ${SVG_H}`,
				position: "relative",
				display: "flex",
				alignItems: "center",
				justifyContent: "flex-end",
				overflow: "visible",
			}}
		>
			<svg
				width={SVG_W}
				height={SVG_H}
				viewBox={`0 0 ${SVG_W} ${SVG_H}`}
				overflow="visible"
				style={{ display: "block", width: "100%", height: "auto" }}
			>
				<defs>
					<linearGradient
						id="arcG"
						x1={ARC_X_MIN}
						y1="0"
						x2={ARC_X_MAX}
						y2="0"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor="#4a3510" />
						<stop offset="50%" stopColor="#c9952a" />
						<stop offset="100%" stopColor="#f5d060" />
					</linearGradient>
					<linearGradient
						id="arcGi"
						x1={ARC_X_MIN}
						y1="0"
						x2={ARC_X_MAX}
						y2="0"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor="#4a3510" stopOpacity="0.6" />
						<stop offset="50%" stopColor="#c9952a" stopOpacity="0.7" />
						<stop offset="100%" stopColor="#f5d060" stopOpacity="0.8" />
					</linearGradient>
				</defs>

				{/* Grey background outer track */}
				<path
					d={semiPath(R)}
					fill="none"
					stroke="rgba(150,150,150,0.25)"
					strokeWidth={10}
					strokeLinecap="round"
				/>

				{/* Grey background inner dashed ring — same strokeWidth + dasharray as colored arc */}
				<path
					d={semiPath(Ri)}
					fill="none"
					stroke="rgba(200,200,200,0.22)"
					strokeWidth={1.5}
					strokeLinecap="butt"
					strokeDasharray="3 6"
				/>

				{/* Colored animated arcs */}
				<AnimatedArcs pct={connectivity ? pct : 0} opacity={connectivity ? 1 : 0.3} />
			</svg>

			{/* Info overlay — absolute centred at bottom, mirrors mobile styles.info */}
			<div
				style={{
					position: "absolute",
					bottom: -8,
					left: 0,
					right: 0,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
				}}
			>
				{/* Mode badge — mirrors mobile badge style */}
				{connectivity && activeMode ? (
					<div
						style={{
							display: "flex",
							flexDirection: "row",
							alignItems: "center",
							gap: 4,
							backgroundColor: "rgba(201,184,138,0.09)",
							border: "1px solid rgba(201,184,138,0.22)",
							borderRadius: 20,
							paddingLeft: 8,
							paddingRight: 8,
							paddingTop: 2,
							paddingBottom: 2,
							marginBottom: 4,
						}}
					>
						<div
							style={{
								width: 5,
								height: 5,
								borderRadius: "50%",
								backgroundColor: "#c9b88a",
							}}
						/>
						<span
							style={{
								fontSize: 9,
								fontWeight: "500",
								color: "#c9b88a",
								letterSpacing: 1,
							}}
						>
							{THERMO_MODE_STATUS[activeMode]?.toUpperCase()}
						</span>
					</div>
				) : null}

				{/* Temperature number + degree symbol */}
				<div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start" }}>
					<span
						style={{
							fontSize: 38,
							fontWeight: "300",
							lineHeight: "42px",
							color: theme?.colors?.primaryBrand,
						}}
					>
						{connectivity ? temperature : "--"}
					</span>
					<span
						style={{
							fontSize: 16,
							marginTop: 5,
							color: theme?.colors?.primaryBrand,
						}}
					>
						°
					</span>
				</div>

				{/* Room label */}
				<span
					style={{
						fontSize: 7,
						letterSpacing: 1.5,
						marginTop: 1,
						color: theme?.colors?.primaryBrand,
					}}
				>
					{displayTemp.toUpperCase()}
				</span>
			</div>
		</div>
	);
}
