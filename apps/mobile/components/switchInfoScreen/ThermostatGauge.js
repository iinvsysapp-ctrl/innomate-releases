// ThermostatGauge.jsx
import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Path, G, Line, Circle } from "react-native-svg";

const MIN_TEMP = 16;
const MAX_TEMP = 40;

const CX = 96;
const CY = 100;
const R = 85;
const Ri = 68;
const SVG_W = 192;
const SVG_H = 116; // ← increased: gives the info overlay room below the dashed arc

const ARC_X_MIN = CX - R; // 11
const ARC_X_MAX = CX + R; // 181

function ptScreen(r, phi) {
	const rad = (phi * Math.PI) / 180;
	return [CX - r * Math.cos(rad), CY - r * Math.sin(rad)];
}

function semiPath(r) {
	const [x1, y1] = ptScreen(r, 0);
	const [x2, y2] = ptScreen(r, 180);
	return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(
		1,
	)}`;
}

function buildArcPath(r, endPhi) {
	if (endPhi <= 0.5) return "";
	const [x1, y1] = ptScreen(r, 0);
	const [ex, ey] = ptScreen(r, endPhi);
	const large = endPhi >= 180 ? 1 : 0;
	return `M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large},1 ${ex.toFixed(
		1,
	)},${ey.toFixed(1)}`;
}

function tempToPct(temp) {
	return Math.max(0, Math.min(1, (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)));
}

function arcColorAt(phi) {
	const [x] = ptScreen(R, phi);
	const t = Math.max(0, Math.min(1, (x - ARC_X_MIN) / (ARC_X_MAX - ARC_X_MIN)));
	const lerp = (a, b, t) => Math.round(a + (b - a) * t);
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

const [START_X_R, START_Y_R] = ptScreen(R, 0);
const [START_X_Ri, START_Y_Ri] = ptScreen(Ri, 0);

function GaugeTicks() {
	return (
		<G>
			{Array.from({ length: 19 }, (_, i) => {
				const phi = (180 * i) / 18;
				const isMaj = i % 3 === 0;
				const r1 = R - (isMaj ? 10 : 6);
				const [x1, y1] = ptScreen(r1, phi);
				const [x2, y2] = ptScreen(R + 2, phi);
				return (
					<Line
						key={i}
						x1={x1.toFixed(1)}
						y1={y1.toFixed(1)}
						x2={x2.toFixed(1)}
						y2={y2.toFixed(1)}
						stroke={isMaj ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.10)"}
						strokeWidth={isMaj ? 1.5 : 1}
						strokeLinecap="round"
					/>
				);
			})}
		</G>
	);
}

function AnimatedArcs({ pct, opacity }) {
	const animPct = useRef(new Animated.Value(pct)).current;
	const outerRef = useRef(null);
	const innerRef = useRef(null);
	const outerEndCapRef = useRef(null);
	const innerEndCapRef = useRef(null);

	useEffect(() => {
		Animated.timing(animPct, { toValue: pct, duration: 600, useNativeDriver: false }).start();
	}, [pct]);

	useEffect(() => {
		const id = animPct.addListener(({ value }) => {
			const phi = value * 180;
			outerRef.current?.setNativeProps({ d: buildArcPath(R, phi) || "M-1,-1" });
			innerRef.current?.setNativeProps({ d: buildArcPath(Ri, phi) || "M-1,-1" });
			const [ex, ey] = ptScreen(R, phi);
			const [eix, eiy] = ptScreen(Ri, phi);
			const col = arcColorAt(phi);
			outerEndCapRef.current?.setNativeProps({ cx: ex.toFixed(1), cy: ey.toFixed(1), fill: col });
			innerEndCapRef.current?.setNativeProps({
				cx: eix.toFixed(1),
				cy: eiy.toFixed(1),
				fill: col,
			});
		});
		return () => animPct.removeListener(id);
	}, []);

	const initPhi = pct * 180;
	const [iEx, iEy] = ptScreen(R, initPhi);
	const [iEix, iEiy] = ptScreen(Ri, initPhi);
	const initCol = arcColorAt(initPhi);
	const startCol = arcColorAt(0);

	return (
		<>
			<Path
				ref={outerRef}
				d={buildArcPath(R, initPhi) || "M-1,-1"}
				fill="none"
				stroke="url(#arcG)"
				strokeWidth={10}
				strokeLinecap={pct ? "butt" : "round"}
				opacity={opacity ?? 1}
			/>
			{pct ? (
				<Circle
					cx={START_X_R.toFixed(1)}
					cy={START_Y_R.toFixed(1)}
					r={4.5}
					fill="none"
					stroke={startCol}
					strokeWidth={1}
				/>
			) : null}
			{pct ? (
				<Circle cx={START_X_R.toFixed(1)} cy={START_Y_R.toFixed(1)} r={5} fill={startCol} />
			) : null}
			{pct ? (
				<Circle
					ref={outerEndCapRef}
					cx={iEx.toFixed(1)}
					cy={iEy.toFixed(1)}
					r={5}
					fill={initCol}
				/>
			) : null}

			<Path
				ref={innerRef}
				d={buildArcPath(Ri, initPhi) || "M-1,-1"}
				fill="none"
				stroke="url(#arcGi)"
				strokeWidth={1.5}
				strokeLinecap="butt"
				strokeDasharray="3 6"
			/>
			<Circle cx={START_X_Ri.toFixed(1)} cy={START_Y_Ri.toFixed(1)} r={0.75} fill={startCol} />
			<Circle
				ref={innerEndCapRef}
				cx={iEix.toFixed(1)}
				cy={iEiy.toFixed(1)}
				r={0.75}
				fill={initCol}
			/>
		</>
	);
}

export default function ThermostatGauge({
	temperature = 24,
	connectivity = false,
	theme,
	displayTemp = "Room Temperature",
	activeMode,
}) {
	const pct = tempToPct(temperature);
	return (
		<View style={styles.wrapper}>
			<Svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} overflow="visible">
				<Defs>
					<LinearGradient
						id="arcG"
						x1={ARC_X_MIN}
						y1="0"
						x2={ARC_X_MAX}
						y2="0"
						gradientUnits="userSpaceOnUse"
					>
						<Stop offset="0%" stopColor="#4a3510" />
						<Stop offset="50%" stopColor="#c9952a" />
						<Stop offset="100%" stopColor="#f5d060" />
					</LinearGradient>
					<LinearGradient
						id="arcGi"
						x1={ARC_X_MIN}
						y1="0"
						x2={ARC_X_MAX}
						y2="0"
						gradientUnits="userSpaceOnUse"
					>
						<Stop offset="0%" stopColor="#4a3510" stopOpacity="0.6" />
						<Stop offset="50%" stopColor="#c9952a" stopOpacity="0.7" />
						<Stop offset="100%" stopColor="#f5d060" stopOpacity="0.8" />
					</LinearGradient>
				</Defs>
				{/* Grey background outer track */}
				<Path
					d={semiPath(R)}
					fill="none"
					stroke="rgba(150,150,150,0.25)"
					strokeWidth={10}
					strokeLinecap="round"
				/>
				{/* Grey background inner dashed ring */}
				<Path
					d={semiPath(Ri)}
					fill="none"
					stroke="rgba(200,200,200,0.22)"
					strokeWidth={2.5}
					strokeLinecap="round"
					strokeDasharray="4 7"
				/>
				{/* Ticks */}
				<GaugeTicks />
				{/* Colored animated arcs */}
				<AnimatedArcs pct={connectivity ? pct : 0} opacity={connectivity ? 1 : 0.3} />
			</Svg>

			<View style={styles.info}>
				{connectivity ? (
					<View style={styles.badge}>
						<View style={styles.dot} />
						<Text style={styles.badgeText}>{activeMode?.toUpperCase()}</Text>
					</View>
				) : null}

				<View style={styles.tempRow}>
					<Text style={[styles.tempNum, { color: theme.colors.primaryBrand }]}>
						{connectivity ? temperature : "--"}
					</Text>
					<Text style={[styles.tempDeg, { color: theme.colors.primaryBrand }]}>°</Text>
				</View>
				<Text style={[styles.roomLbl, { color: theme.colors.primaryBrand }]}>
					{displayTemp.toUpperCase()}
				</Text>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	wrapper: {
		width: "100%",
		aspectRatio: SVG_W / SVG_H,
		alignItems: "center",
		justifyContent: "flex-end",
		overflow: "visible",
	},
	info: {
		position: "absolute",
		bottom: -8, // ← was 0; lifts text clear of the dashed arc baseline
		alignItems: "center",
	},
	badge: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		backgroundColor: "rgba(201,184,138,0.09)",
		borderColor: "rgba(201,184,138,0.22)",
		borderWidth: 1,
		borderRadius: 20,
		paddingHorizontal: 8,
		paddingVertical: 2,
		marginBottom: 4, // ← was 2; a touch more gap between badge and temp number
	},
	dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#c9b88a" },
	badgeText: { fontSize: 9, fontWeight: "500", color: "#c9b88a", letterSpacing: 1 },
	tempRow: { flexDirection: "row", alignItems: "flex-start" },
	tempNum: { fontSize: 38, fontWeight: "300", lineHeight: 42 },
	tempDeg: { fontSize: 16, marginTop: 5 },
	roomLbl: { fontSize: 7, letterSpacing: 1.5, marginTop: 1 },
});
