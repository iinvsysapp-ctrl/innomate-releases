//DeviceMonitoring.jsx

import React from "react";
import { useTheme } from "@innomate/theme";

import { FONT } from "../../config/fontConfig";
import { elementProps, ArrowIcon, DeviceIcon } from "@packages/shared";

import DeviceTable from "./DeviceMonitoringCard/DeviceTable";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

const devices = [
	{
		id: "AC-009",
		type: "AC",
		model: "CoolMax 2024",
		status: "ON",
		alert: "Sustained Usage",
		energy: 120,
		runtime: "168h 12m",
		location: { apt: "Apartment 3", floor: "Floor 5", home: "Home 1" },
	},
	{
		id: "AC-002",
		type: "AC",
		model: "CoolMax 2022",
		status: "ON",
		alert: null,
		energy: 70,
		runtime: "80h 12m",
		location: { apt: "Apartment 1", floor: "Floor 2", home: "Home 1" },
	},
	{
		id: "AC-003",
		type: "AC",
		model: "ArcticPro 2023",
		status: "ON",
		alert: null,
		energy: 80,
		runtime: "123h 12m",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
	},
	{
		id: "AC-007",
		type: "AC",
		model: "FrostLine 2021",
		status: "OFF",
		alert: null,
		energy: null,
		runtime: "Inactive",
		location: { apt: "Apartment 1", floor: "Floor 9", home: "Home 5" },
	},
];

const DeviceMonitoringSkeleton = ({ theme, stretch }) => {
	const isDark = theme.mode === "dark";
	const base = isDark ? "#2a2a2a" : "#e5e7eb";
	const shine = isDark ? "#3a3a3a" : "#f3f4f6";
	const anim = "skDMPulse 1.5s ease-in-out infinite";
	const sk = (w = "100%", h = 12, r = 6, delay = "0s") => (
		<div
			style={{
				width: w,
				height: h,
				borderRadius: r,
				background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`,
				backgroundSize: "200% 100%",
				animation: anim,
				animationDelay: delay,
				flexShrink: 0,
			}}
		/>
	);
	return (
		<>
			<style>{`@keyframes skDMPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			{/* Header row skeleton */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: 16,
				}}
			>
				{sk("28%", 10)}
				{sk("20%", 28, 99)}
			</div>
			{/* Table header */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "2fr 1fr 1fr 1fr",
					gap: 12,
					marginBottom: 10,
					paddingBottom: 8,
					borderBottom: `1px solid ${isDark ? "#2e2e2e" : "#e5e7eb"}`,
				}}
			>
				{["40%", "30%", "30%", "30%"].map((w, i) => sk(w, 9, 4, `${i * 0.05}s`))}
			</div>
			{/* Rows */}
			{Array.from({ length: 4 }).map((_, i) => (
				<div
					key={i}
					style={{
						display: "grid",
						gridTemplateColumns: "2fr 1fr 1fr 1fr",
						gap: 12,
						marginBottom: 14,
						animationDelay: `${i * 0.1}s`,
					}}
				>
					<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
						{sk("70%", 11, 5)}
						{sk("55%", 9, 4)}
					</div>
					{sk("50%", 22, 99, `${i * 0.1}s`)}
					{sk("60%", 11, 5, `${i * 0.1}s`)}
					{sk("55%", 11, 5, `${i * 0.1}s`)}
				</div>
			))}
		</>
	);
};

const DeviceMonitoring = ({ stretch = false, data = [], loading = false }) => {
	const { theme } = useTheme();
	const navigation = useNavigate();

	const isEmpty = !data || data.length === 0;

	return (
		<div
			className={`rounded-2xl p-4 sm:p-5 ${stretch ? "flex-1 flex flex-col mb-1" : "mb-1"}`}
			style={{ backgroundColor: theme.colors.card1, minHeight: 360 }}
			{...elementProps("DeviceMonitoring_Container")}
		>
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{
							color: theme.colors.textPrimary,
							fontSize: FONT.LARGE,
						}}
					>
						Device Monitoring & Power Analysis
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						Real-time status and power surge alerts
					</p>
				</div>
				{!isEmpty && (
					<button
						className="flex items-center gap-1 text-[12px] font-medium cursor-pointer hover:opacity-80 shrink-0 ml-2"
						style={{ color: theme.colors.primaryBrand }}
						onClick={() => navigation(ROUTE_PATHS.DEVICE_MONITORING)}
						{...elementProps("DeviceMonitoring_ViewMoreButton")}
					>
						View More <ArrowIcon direction="right" color={theme.colors.primaryBrand} />
					</button>
				)}
			</div>

			{loading ? (
				<DeviceMonitoringSkeleton theme={theme} stretch={stretch} />
			) : isEmpty ? (
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						flex: stretch ? 1 : "none",
						minHeight: 240,
						padding: "12px 0 24px",
						position: "relative",
						overflow: "hidden",
					}}
				>
					{/* Radial glow + rings + node connectors */}
					<svg
						style={{
							position: "absolute",
							inset: 0,
							width: "100%",
							height: "100%",
							pointerEvents: "none",
						}}
						viewBox="0 0 400 240"
						preserveAspectRatio="xMidYMid meet"
					>
						<defs>
							<radialGradient id="emptyGlow" cx="50%" cy="50%" r="50%">
								<stop offset="0%" stopColor={theme.colors.primaryBrand} stopOpacity="0.07" />
								<stop offset="100%" stopColor={theme.colors.primaryBrand} stopOpacity="0" />
							</radialGradient>
						</defs>
						<ellipse cx="200" cy="120" rx="170" ry="110" fill="url(#emptyGlow)" />
						{[100, 68, 38].map((r, i) => (
							<circle
								key={r}
								cx="200"
								cy="120"
								r={r}
								fill="none"
								stroke={theme.colors.primaryBrand}
								strokeOpacity={0.07 + i * 0.035}
								strokeWidth="1"
							/>
						))}
						{[
							[90, 60, 130, 90],
							[310, 60, 270, 90],
							[80, 150, 130, 135],
							[320, 150, 270, 135],
						].map(([x1, y1, x2, y2], i) => (
							<g key={i}>
								<line
									x1={x1}
									y1={y1}
									x2={x2}
									y2={y2}
									stroke={theme.colors.primaryBrand}
									strokeOpacity="0.12"
									strokeWidth="0.8"
									strokeDasharray="3 3"
								/>
								<circle
									cx={x1}
									cy={y1}
									r="4"
									fill={theme.colors.card1}
									stroke={theme.colors.primaryBrand}
									strokeOpacity="0.3"
									strokeWidth="1"
								/>
								<circle cx={x1} cy={y1} r="2" fill={theme.colors.primaryBrand} fillOpacity="0.25" />
							</g>
						))}
					</svg>

					{/* Icon */}
					<div style={{ position: "relative", zIndex: 2, marginBottom: 18 }}>
						<div
							style={{
								width: 76,
								height: 76,
								borderRadius: "50%",
								backgroundColor: theme.colors.card2,
								border: `1px solid rgba(99,179,237,0.25)`,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								position: "relative",
								boxShadow: `0 0 0 8px ${theme.colors.primaryBrand}0a, 0 0 0 16px ${theme.colors.primaryBrand}06`,
							}}
						>
							<DeviceIcon />
							{/* Offline dot */}
							<div
								style={{
									position: "absolute",
									top: -2,
									right: -2,
									width: 16,
									height: 16,
									borderRadius: "50%",
									backgroundColor: theme.colors.card1,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
								}}
							>
								<div
									style={{
										width: 9,
										height: 9,
										borderRadius: "50%",
										backgroundColor: theme.colors.inactive,
										border: `1.5px solid ${theme.colors.border}`,
									}}
								/>
							</div>
						</div>
					</div>

					{/* Text */}
					<div style={{ position: "relative", zIndex: 2, textAlign: "center", marginBottom: 18 }}>
						<p
							style={{
								fontSize: FONT.MEDIUM,
								fontWeight: 700,
								color: theme.colors.textPrimary,
								margin: "0 0 7px",
								letterSpacing: "0.01em",
							}}
						>
							No devices connected
						</p>
						<p
							style={{
								fontSize: FONT.SMALL,
								color: theme.colors.textSecondary,
								margin: 0,
								maxWidth: 210,
								lineHeight: 1.65,
							}}
						>
							No devices have been paired or were active during this period
						</p>
					</div>
				</div>
			) : (
				<DeviceTable devices={data} />
			)}
		</div>
	);
};

export default DeviceMonitoring;
