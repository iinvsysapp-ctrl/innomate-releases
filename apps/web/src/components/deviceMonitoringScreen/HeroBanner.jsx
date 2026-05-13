import React from "react";

const HeroBanner = ({ devices }) => {
	const activeCount = devices.filter((d) => d.status === "ON").length;
	const alertCount = devices.filter((d) => d.alert).length;
	const totalEnergy = devices.reduce((sum, d) => sum + (d.energy || 0), 0);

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
				<div style={{ width: 6, height: 6, background: "#FFE57A", borderRadius: "50%" }} />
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

			{/* Stats */}
			<div style={{ display: "flex", gap: 16, alignItems: "stretch" }}>
				<div>
					<div style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", marginBottom: 3 }}>
						Total Devices
					</div>
					<div style={{ fontSize: 14, fontWeight: 800, color: "#FFE57A" }}>{devices.length}</div>
				</div>
				<div style={{ width: 1, background: "rgba(255,255,255,0.2)" }} />
				<div>
					<div style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", marginBottom: 3 }}>
						Total Energy
					</div>
					<div style={{ fontSize: 14, fontWeight: 800, color: "#fff" }}>{totalEnergy} kWh</div>
				</div>
			</div>
		</div>
	);
};

export default HeroBanner;
