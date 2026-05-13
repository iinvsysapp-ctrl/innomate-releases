/**
 * LoadingScreen Component
 * Full-screen loading/splash screen
 */

import "./LoadingScreen.css";

import { useState, useEffect } from "react";
import { elementProps } from "@packages/shared";

const GOLD = "#C9A96E";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@800;900&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes letterIn {
    0%   { opacity: 0; transform: translateY(22px); filter: blur(6px); }
    100% { opacity: 1; transform: translateY(0); filter: blur(0); }
  }

  @keyframes dotDrop {
    0%   { transform: translateY(-90px) scale(0.4); opacity: 0; }
    48%  { opacity: 1; }
    63%  { transform: translateY(6px) scale(1.25); }
    76%  { transform: translateY(-10px) scale(0.9); }
    87%  { transform: translateY(4px) scale(1.08); }
    94%  { transform: translateY(-2px) scale(0.98); }
    100% { transform: translateY(0px) scale(1); opacity: 1; }
  }

  /* Each wifi path draws in */
  @keyframes pathDraw {
    0%   { stroke-dashoffset: 800; opacity: 0; fill-opacity: 0; }
    20%  { opacity: 1; }
    80%  { fill-opacity: 0; }
    100% { stroke-dashoffset: 0; opacity: 1; fill-opacity: 1; }
  }

  @keyframes centerDotPop {
    0%   { opacity: 0; transform: scale(0) rotate(0deg); }
    60%  { transform: scale(1.35); opacity: 1; }
    80%  { transform: scale(0.88); }
    100% { transform: scale(1); opacity: 1; }
  }

  /* SMART ECO fill */
  @keyframes textFill {
    0%   { clip-path: inset(0 100% 0 0); opacity: 1; }
    100% { clip-path: inset(0 0% 0 0); opacity: 1; }
  }

  @keyframes underlineDraw {
    0%   { transform: scaleX(0); }
    100% { transform: scaleX(1); }
  }

  @keyframes glowPulse {
    0%, 100% { opacity: 0.4; transform: scale(1); }
    50%       { opacity: 0.7; transform: scale(1.1); }
  }
  @keyframes fadeOut {
    0%   { opacity: 1; }
    100% { opacity: 0; pointer-events: none; }
  }
  @keyframes loginIn {
    0%   { opacity: 0; transform: translateY(28px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position: 200% center; }
  }

  .letter {
    display: inline-block;
    opacity: 0;
    animation: letterIn 0.38s cubic-bezier(0.22,1,0.36,1) forwards;
  }
  .dot-drop {
    opacity: 0;
    animation: dotDrop 0.88s cubic-bezier(0.34,1.56,0.64,1) forwards;
  }
  .glow-bg { animation: glowPulse 2.8s ease-in-out infinite; }
  .loader-exit { animation: fadeOut 0.5s ease forwards; }
  .login-enter { animation: loginIn 0.6s cubic-bezier(0.22,1,0.36,1) forwards; }

  .gold-shimmer {
    background: linear-gradient(90deg, #C9A96E 20%, #f5dfa0 50%, #C9A96E 80%);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    animation: shimmer 2s linear infinite;
  }

  input:focus {
    outline: none;
    border-color: ${GOLD} !important;
    box-shadow: 0 0 0 3px rgba(201,169,110,0.18);
  }
`;

const T_LETTER_START = 180;
const T_LETTER_STEP = 70;
const T_DOT = 820;
const T_WIFI_BASE = 740;
const T_SMARTECO = 820;
const T_EXIT = 2700;
const T_LOGIN = 3200;

/*
  Exact paths from the uploaded wifi SVG, rendered white,
  rotated 90deg (transform="rotate(90, 171.956, 171.956)")
  so arcs point UP and DOWN.
  Each path animates in with stroke draw then fill.
  Center dot uses GOLD color.
*/
function WifiO({ delayMs = 0 }) {
	const cx = 171.956;
	const cy = 171.951;

	// stagger delays for each ring: inner first, outer last
	const delays = [0, 100, 200, 300, 400, 500];

	const pathStyle = (d) => ({
		strokeDasharray: 800,
		strokeDashoffset: 800,
		fill: "white",
		fillOpacity: 0,
		stroke: "white",
		strokeWidth: 2,
		opacity: 0,
		animation: `pathDraw 0.5s ease-out ${delayMs + d}ms forwards`,
	});

	return (
		<span
			style={{
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				width: "0.72em",
				height: "1em",
				marginTop: "0.2em", // ← change this line
				position: "relative",
			}}
		>
			{/* 
        viewBox matches original: 343.912 x 343.912
        rotate(90) around center so arcs go top/bottom
      */}
			<svg
				viewBox="0 0 343.912 343.912"
				width="0.72em"
				height="0.72em"
				xmlns="http://www.w3.org/2000/svg"
				style={{ overflow: "visible" }}
			>
				<g transform={`rotate(90, ${cx}, ${cy})`}>
					{/* Center dot — GOLD */}
					<circle
						cx={cx}
						cy={cy}
						r="22.703"
						fill={GOLD}
						style={{
							opacity: 0,
							transformOrigin: `${cx}px ${cy}px`,
							animation: `centerDotPop 0.4s cubic-bezier(0.34,1.56,0.64,1) ${delayMs + 260}ms forwards`,
						}}
					/>

					{/* Outer right arc → becomes bottom arc after rotation */}
					<path
						d="M284.659,297.223c-3.22,0-6.44-1.235-8.893-3.688c-4.906-4.911-4.906-12.869,0-17.78
              c27.728-27.712,42.996-64.578,42.996-103.799S303.5,95.864,275.766,68.146c-4.906-4.911-4.906-12.874,0-17.786
              c4.911-4.895,12.88-4.895,17.791-0.005c32.466,32.482,50.366,75.663,50.355,121.601c-0.005,45.949-17.889,89.125-50.355,121.585
              C291.104,295.989,287.879,297.223,284.659,297.223z"
						style={pathStyle(delays[0])}
					/>

					{/* Outer left arc → becomes top arc after rotation */}
					<path
						d="M59.259,297.223c-3.22,0-6.44-1.235-8.893-3.677C17.884,261.075,0,217.889,0,171.951
              c0-45.933,17.895-89.114,50.366-121.596c4.911-4.884,12.863-4.884,17.78,0c4.911,4.911,4.911,12.885,0,17.791
              C40.418,95.864,25.161,132.73,25.161,171.945s15.262,76.092,42.985,103.81c4.911,4.911,4.911,12.874,0,17.78
              C65.688,295.989,62.473,297.223,59.259,297.223z"
						style={pathStyle(delays[1])}
					/>

					{/* Mid right → becomes mid bottom */}
					<path
						d="M247.102,259.661c-3.22,0-6.44-1.224-8.893-3.671c-4.911-4.911-4.911-12.88,0-17.786
              c36.523-36.529,36.523-95.972,0-132.506c-4.911-4.901-4.911-12.863,0-17.775c4.917-4.895,12.874-4.895,17.78,0.005
              c46.335,46.33,46.335,121.721,0,168.056C253.526,258.437,250.322,259.661,247.102,259.661z"
						style={pathStyle(delays[2])}
					/>

					{/* Mid left → becomes mid top */}
					<path
						d="M96.821,259.65c-3.22,0-6.44-1.224-8.893-3.671c-22.442-22.447-34.799-52.291-34.799-84.028
              s12.358-61.581,34.799-84.012c4.917-4.895,12.874-4.895,17.791,0.005c4.906,4.911,4.906,12.874,0,17.786
              c-17.704,17.677-27.451,41.206-27.451,66.221c0,25.036,9.747,48.549,27.451,66.237c4.906,4.911,4.906,12.885,0,17.78
              C103.255,258.427,100.041,259.65,96.821,259.65z"
						style={pathStyle(delays[3])}
					/>

					{/* Inner right → becomes inner bottom */}
					<path
						d="M209.535,222.105c-3.22,0-6.44-1.224-8.893-3.677c-4.906-4.911-4.906-12.869,0-17.78
              c15.806-15.822,15.806-41.56,0-57.377c-4.906-4.911-4.906-12.874,0-17.786c4.911-4.911,12.88-4.884,17.791,0.016
              c25.591,25.607,25.591,67.298,0,92.916C215.98,220.87,212.754,222.105,209.535,222.105z"
						style={pathStyle(delays[4])}
					/>

					{/* Inner left → becomes inner top */}
					<path
						d="M134.399,222.105c-3.225,0-6.445-1.235-8.898-3.688c-25.607-25.629-25.607-67.308,0-92.932
              c4.911-4.884,12.869-4.884,17.786,0c4.906,4.911,4.906,12.885,0,17.791c-15.817,15.806-15.817,41.544,0.005,57.366
              c4.901,4.911,4.895,12.869-0.016,17.78C140.828,220.875,137.608,222.105,134.399,222.105z"
						style={pathStyle(delays[5])}
					/>
				</g>
			</svg>
		</span>
	);
}

/* SMART ECO — invisible until triggered, then fills left→right */
function SmartEco({ delayMs }) {
	return (
		<div style={{ position: "relative", display: "inline-block", marginTop: 14 }}>
			<span
				className="gold-shimmer"
				style={{
					display: "block",
					fontSize: "clamp(0.82rem, 2vw, 0.85rem)",
					fontWeight: 800,
					letterSpacing: "0.38em",
					clipPath: "inset(0 100% 0 0)",
					opacity: 0,
					animation: `textFill 0.95s cubic-bezier(0.77,0,0.18,1) ${delayMs}ms forwards`,
					whiteSpace: "nowrap",
				}}
			>
				SMART ECO
			</span>
			<div
				style={{
					position: "absolute",
					bottom: -4,
					left: 0,
					right: 0,
					height: "1.5px",
					background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
					transform: "scaleX(0)",
					transformOrigin: "left",
					animation: `underlineDraw 0.65s cubic-bezier(0.22,1,0.36,1) ${delayMs + 800}ms forwards`,
				}}
			/>
		</div>
	);
}

const LoadingScreen = () => {
	const [phase, setPhase] = useState("loader");

	useEffect(() => {
		const t1 = setTimeout(() => setPhase("exiting"), T_EXIT);
		const t2 = setTimeout(() => setPhase("login"), T_LOGIN);
		return () => {
			clearTimeout(t1);
			clearTimeout(t2);
		};
	}, []);

	return (
		<>
			<style>{css}</style>
			<div {...elementProps("LoadingScreen_Container")} style={{ fontFamily: "'Nunito', sans-serif", background: "#111", minHeight: "100vh" }}>
				{/* ══ LOADER ══ */}
				{phase !== "login" && (
					<div
						className={phase === "exiting" ? "loader-exit" : ""}
						style={{
							position: "fixed",
							inset: 0,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							background: "#111",
							zIndex: 50,
						}}
					>
						{/* Ambient glow */}
						<div
							className="glow-bg"
							style={{
								position: "absolute",
								width: 460,
								height: 220,
								borderRadius: "50%",
								background: "radial-gradient(ellipse, rgba(201,169,110,0.2) 0%, transparent 68%)",
								filter: "blur(32px)",
								pointerEvents: "none",
							}}
						/>

						{/* LOGO */}
						<div
							style={{
								position: "relative",
								display: "inline-flex",
								flexDirection: "column",
								alignItems: "center",
							}}
						>
							{/* Gold dot — spring drops from above onto ı */}
							<div
								className="dot-drop"
								style={{
									position: "absolute",
									fontSize: "clamp(2.8rem, 7.5vw, 4.4rem)",
									top: "0.1em",
									left: "0.045em",
									width: "0.2em",
									height: "0.2em",
									borderRadius: "50%",
									background: GOLD,
									boxShadow: `0 0 10px ${GOLD}, 0 0 26px rgba(201,169,110,0.55)`,
									animationDelay: `${T_DOT}ms`,
									zIndex: 10,
								}}
							/>

							{/* Text */}
							<div
								style={{
									display: "flex",
									alignItems: "center",
									fontSize: "clamp(2.8rem, 7.5vw, 4.4rem)",
									fontWeight: 900,
									lineHeight: 1,
									color: "#fff",
									letterSpacing: "-0.02em",
									userSelect: "none",
								}}
							>
								{/* dotless i */}
								<span className="letter" style={{ animationDelay: `${T_LETTER_START}ms` }}>
									ı
								</span>

								{/* nn */}
								{["n", "n"].map((l, i) => (
									<span
										key={i}
										className="letter"
										style={{ animationDelay: `${T_LETTER_START + (i + 1) * T_LETTER_STEP}ms` }}
									>
										{l}
									</span>
								))}

								{/* Wifi O — rotated 90° exact SVG */}
								<WifiO delayMs={T_WIFI_BASE} />

								{/* mate */}
								{["m", "a", "t", "e"].map((l, i) => (
									<span
										key={i}
										className="letter"
										style={{ animationDelay: `${T_LETTER_START + (i + 4) * T_LETTER_STEP}ms` }}
									>
										{l}
									</span>
								))}
							</div>

							{/* SMART ECO — fills in sync with dot drop */}
							<SmartEco delayMs={T_SMARTECO} />
						</div>
					</div>
				)}
			</div>
		</>
	);
};

export default LoadingScreen;
