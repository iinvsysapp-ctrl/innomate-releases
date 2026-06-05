import { useTheme } from "@innomate/theme";
import InspectorPanel from "./Inspectorpanel";

// ─── Bottom Sheet (Mobile/Tablet) ─────────────────────────────────────────────
const BottomSheet = ({ month, open, onClose }) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";

	return (
		<>
			{/* Dim overlay */}
			{open && (
				<div
					onClick={onClose}
					style={{
						position: "fixed",
						inset: 0,
						background: "rgba(0,0,0,0.45)",
						zIndex: 40,
					}}
				/>
			)}

			{/* Sheet */}
			<div
				style={{
					position: "fixed",
					bottom: 0,
					left: 0,
					right: 0,
					background: theme.colors.card1,
					borderRadius: "20px 20px 0 0",
					boxShadow: "0 -8px 40px rgba(0,0,0,0.2)",
					zIndex: 50,
					maxHeight: "88vh",
					overflowY: "auto",
					transform: open ? "translateY(0)" : "translateY(100%)",
					transition: "transform 0.35s cubic-bezier(0.4,0,0.2,1)",
					display: "flex",
					flexDirection: "column",
				}}
			>
				{/* Drag handle */}
				<div style={{ display: "flex", justifyContent: "center", padding: "12px 0 4px", flexShrink: 0 }}>
					<div style={{
						width: 40, height: 4, borderRadius: 2,
						background: theme.colors.divider1,
					}} />
				</div>

				{/* Close button */}
				<div style={{ display: "flex", justifyContent: "flex-end", padding: "4px 16px 0", flexShrink: 0 }}>
					<button
						onClick={onClose}
						style={{
							background: "none",
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: "50%",
							width: 28, height: 28,
							display: "flex", alignItems: "center", justifyContent: "center",
							fontSize: 14,
							cursor: "pointer",
							color: theme.colors.textSecondary,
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
