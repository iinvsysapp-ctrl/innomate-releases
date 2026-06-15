import React from "react";
import { SkeletonBox } from "../../utils/skeleton";

const parseEnergy = (e) => {
	if (e == null) return 0;
	if (typeof e === "number") return e;
	const n = parseFloat(String(e));
	return isNaN(n) ? 0 : n;
};

const HeroBanner = ({ devices = [], loading = false }) => {
	const activeCount = devices.filter((d) => d.status === "ON").length;
	const overtimeCount = devices.filter((d) => d.alert).length;
	const totalEnergy = devices.reduce((sum, d) => sum + parseEnergy(d.energy), 0);
	const firstStringEnergy = devices.find((d) => typeof d.energy === "string")?.energy ?? "";
	const energyUnit = firstStringEnergy.replace(/^[\d.\s]+/, "").trim() || "kWh";

	const formatRuntime = (rt) => {
		if (!rt) return "—";
		return `${rt.hr}h ${rt.min}m`;
	};

	return (
		<div
			style={{
				background:
					"linear-gradient(135deg, #7C4A00 0%, #B8720F 30%, #D4922A 55%, #E8B84B 75%, #C8922A 100%)",
				padding: "18px 18px 16px",
				flexShrink: 0,
				position: "relative",
				overflow: "hidden",
				borderRadius: 18,
			}}
		>
			{/* Decorative circles */}
			<div
				style={{
					position: "absolute",
					right: -10,
					top: -20,
					width: 110,
					height: 110,
					background: "rgba(255,255,255,0.08)",
					borderRadius: "50%",
				}}
			/>
			<div
				style={{
					position: "absolute",
					right: 20,
					bottom: -30,
					width: 70,
					height: 70,
					background: "rgba(255,255,255,0.05)",
					borderRadius: "50%",
				}}
			/>

			{/* Tag */}
			<div
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 5,
					background: "rgba(255,255,255,0.18)",
					borderRadius: 20,
					padding: "3px 10px",
					fontSize: 10,
					fontWeight: 700,
					color: "#fff",
					letterSpacing: "0.07em",
					textTransform: "uppercase",
					marginBottom: 9,
				}}
			>
				<div
					style={{
						width: 6,
						height: 6,
						background: "#FFE57A",
						borderRadius: "50%",
					}}
				/>
				Power Overview
			</div>

			<div
				style={{
					fontSize: 20,
					fontWeight: 900,
					color: "#fff",
					letterSpacing: "-0.5px",
					marginBottom: 10,
				}}
			>
				Device Monitoring
			</div>

			{/* Stats row */}
			<div style={{ display: "flex", gap: 16, alignItems: "stretch" }}>
				<div>
					<div
						style={{
							fontSize: 10,
							color: "rgba(255,255,255,0.55)",
							marginBottom: 3,
						}}
					>
						Total Devices
					</div>
					<div style={{ fontSize: 14, fontWeight: 800, color: "#FFE57A" }}>
						{loading ? (
							<SkeletonBox width={28} height={16} borderRadius={4} style={{ "--sk-base": "rgba(255,255,255,0.18)", "--sk-shine": "rgba(255,255,255,0.35)" }} />
						) : devices.length}
					</div>
				</div>

				<div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />

				<div>
					<div
						style={{
							fontSize: 10,
							color: "rgba(255,255,255,0.55)",
							marginBottom: 3,
						}}
					>
						Total Energy
					</div>
					<div style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>
						{loading ? (
							<SkeletonBox width={52} height={16} borderRadius={4} style={{ "--sk-base": "rgba(255,255,255,0.18)", "--sk-shine": "rgba(255,255,255,0.35)" }} />
						) : `${totalEnergy} ${energyUnit}`}
					</div>
				</div>

				<div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />

				<div>
					<div
						style={{
							fontSize: 10,
							color: "rgba(255,255,255,0.55)",
							marginBottom: 3,
						}}
					>
						Overtime
					</div>
					<div
						style={{
							fontSize: 14,
							fontWeight: 800,
							color: overtimeCount > 0 ? "#FFB84A" : "#fff",
						}}
					>
						{loading ? (
							<SkeletonBox width={28} height={16} borderRadius={4} style={{ "--sk-base": "rgba(255,255,255,0.18)", "--sk-shine": "rgba(255,255,255,0.35)" }} />
						) : overtimeCount}
					</div>
				</div>
			</div>
		</div>
	);
};

export default HeroBanner;
