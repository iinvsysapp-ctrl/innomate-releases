import InspectorPanel from "./Inspectorpanel";

// ─── Bottom Sheet (Mobile/Tablet) ─────────────────────────────────────────────
const BottomSheet = ({ month, open, onClose }) => {
	return (
		<>
			{open && (
				<div
					onClick={onClose}
					style={{
						position: "fixed",
						inset: 0,
						background: "rgba(0,0,0,0.4)",
						zIndex: 40,
					}}
				/>
			)}
			<div
				style={{
					position: "fixed",
					bottom: 0,
					left: 0,
					right: 0,
					background: "#F5F0E8",
					borderRadius: "20px 20px 0 0",
					boxShadow: "0 -8px 40px rgba(0,0,0,0.2)",
					zIndex: 50,
					maxHeight: "85vh",
					overflowY: "auto",
					transform: open ? "translateY(0)" : "translateY(100%)",
					transition: "transform 0.35s cubic-bezier(0.4,0,0.2,1)",
				}}
			>
				{/* Handle */}
				<div style={{ display: "flex", justifyContent: "center", padding: "12px 0 0" }}>
					<div style={{ width: 40, height: 4, background: "#D4C9B0", borderRadius: 2 }} />
				</div>
				{/* Close */}
				<div style={{ display: "flex", justifyContent: "flex-end", padding: "8px 16px 0" }}>
					<button
						onClick={onClose}
						style={{
							background: "none",
							border: "none",
							fontSize: 20,
							cursor: "pointer",
							color: "#888",
						}}
					>
						✕
					</button>
				</div>
				<InspectorPanel month={month} />
			</div>
		</>
	);
};

export default BottomSheet;
