import React, { useEffect } from "react";
import InspectorPanel from "./InspectorPanel";

const BottomSheet = ({ device, open, onClose }) => {
	/* Lock body scroll while open */
	useEffect(() => {
		document.body.style.overflow = open ? "hidden" : "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [open]);

	return (
		<>
			{/* Backdrop */}
			<div
				onClick={onClose}
				style={{
					position: "fixed",
					inset: 0,
					background: "rgba(0,0,0,0.35)",
					zIndex: 40,
					opacity: open ? 1 : 0,
					pointerEvents: open ? "auto" : "none",
					transition: "opacity 0.25s",
				}}
			/>

			{/* Sheet */}
			<div
				style={{
					position: "fixed",
					bottom: 0,
					left: 0,
					right: 0,
					background: "#fff",
					borderRadius: "18px 18px 0 0",
					zIndex: 50,
					maxHeight: "82vh",
					display: "flex",
					flexDirection: "column",
					transform: open ? "translateY(0)" : "translateY(100%)",
					transition: "transform 0.3s cubic-bezier(0.32,0.72,0,1)",
					boxShadow: "0 -4px 32px rgba(0,0,0,0.12)",
				}}
			>
				{/* Drag handle */}
				<div
					style={{
						display: "flex",
						justifyContent: "center",
						padding: "12px 0 4px",
					}}
				>
					<div style={{ width: 36, height: 4, background: "#D4C9B0", borderRadius: 2 }} />
				</div>

				<div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
					{device && <InspectorPanel device={device} />}
				</div>
			</div>
		</>
	);
};

export default BottomSheet;
