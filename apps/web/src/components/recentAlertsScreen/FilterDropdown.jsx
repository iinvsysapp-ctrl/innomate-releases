import { elementProps } from "@packages/shared";
import { useEffect, useRef, useState } from "react";

// ─── Filter dropdown (lives in ScreenHeader rightSlot) ──────────────────────
const FILTERS = ["all", "critical", "warning", "acknowledged"];

const FilterDropdown = ({ filter, onFilter, t, isDark }) => {
	const [open, setOpen] = useState(false);
	const rootRef = useRef(null);

	useEffect(() => {
		const onDocClick = (e) => {
			if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
		};
		document.addEventListener("mousedown", onDocClick);
		return () => document.removeEventListener("mousedown", onDocClick);
	}, []);

	const activeCount = filter !== "all" ? 1 : 0;
	const hasActive = activeCount > 0;

	return (
		<div
			ref={rootRef}
			style={{ position: "relative" }}
			{...elementProps("Alerts_FilterDropdown")}
		>
			<button
				onClick={() => setOpen((o) => !o)}
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "7px 14px",
					borderRadius: 20,
					fontSize: 12,
					fontWeight: 600,
					cursor: "pointer",
					transition: "all 0.15s",
					background: hasActive ? t.primaryBrand : "transparent",
					color: hasActive ? t.textButton : t.primaryBrand,
					border: `1px solid ${hasActive ? t.primaryBrand : t.primaryBrand + "60"}`,
				}}
				aria-expanded={open}
				aria-haspopup="true"
			>
				<i className="ti ti-filter" style={{ fontSize: 13, lineHeight: 1 }} aria-hidden="true" />
				<span>Filters</span>
				{hasActive && (
					<span
						style={{
							fontSize: 10,
							fontWeight: 700,
							minWidth: 16,
							height: 16,
							padding: "0 5px",
							borderRadius: 8,
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							background: hasActive ? "#fff" : t.primaryBrand,
							color: t.primaryBrand,
						}}
					>
						{activeCount}
					</span>
				)}
				<i
					className={`ti ti-chevron-${open ? "up" : "down"}`}
					style={{ fontSize: 12, lineHeight: 1 }}
					aria-hidden="true"
				/>
			</button>

			{open && (
				<div
					style={{
						position: "absolute",
						top: "calc(100% + 6px)",
						right: 0,
						minWidth: 200,
						background: isDark ? "#1F1F1F" : t.card1,
						border: `1px solid ${t.divider1}`,
						borderRadius: 12,
						boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
						padding: 6,
						zIndex: 50,
					}}
					role="menu"
				>
					<div
						style={{
							fontSize: 10,
							fontWeight: 700,
							textTransform: "uppercase",
							letterSpacing: "0.08em",
							color: t.textSecondary,
							padding: "6px 10px 4px",
						}}
					>
						Filter by status
					</div>

					{FILTERS.map((f) => {
						const isActive = filter === f;
						return (
							<button
								key={f}
								onClick={() => {
									onFilter(f);
									setOpen(false);
								}}
								role="menuitemradio"
								aria-checked={isActive}
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									width: "100%",
									padding: "8px 10px",
									borderRadius: 8,
									fontSize: 12,
									fontWeight: isActive ? 700 : 500,
									textTransform: "capitalize",
									cursor: "pointer",
									background: isActive ? `${t.primaryBrand}1A` : "transparent",
									color: isActive ? t.primaryBrand : t.text,
									border: "none",
									textAlign: "left",
									transition: "background 0.12s",
								}}
								onMouseEnter={(e) => {
									if (!isActive) e.currentTarget.style.background = t.card2;
								}}
								onMouseLeave={(e) => {
									if (!isActive) e.currentTarget.style.background = "transparent";
								}}
							>
								<span>{f}</span>
								{isActive && (
									<i
										className="ti ti-check"
										style={{ fontSize: 14, color: t.primaryBrand }}
										aria-hidden="true"
									/>
								)}
							</button>
						);
					})}

					{hasActive && (
						<>
							<div
								style={{
									height: 1,
									background: t.divider1,
									margin: "4px 0",
								}}
							/>
							<button
								onClick={() => {
									onFilter("all");
									setOpen(false);
								}}
								style={{
									display: "flex",
									alignItems: "center",
									gap: 6,
									width: "100%",
									padding: "8px 10px",
									borderRadius: 8,
									fontSize: 12,
									fontWeight: 600,
									cursor: "pointer",
									background: "transparent",
									color: t.textSecondary,
									border: "none",
									textAlign: "left",
								}}
							>
								<i className="ti ti-x" style={{ fontSize: 13 }} aria-hidden="true" />
								Clear filters
							</button>
						</>
					)}
				</div>
			)}
		</div>
	);
};
export default FilterDropdown;
