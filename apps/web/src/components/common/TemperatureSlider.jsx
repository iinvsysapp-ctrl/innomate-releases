import { useRef, useState, useEffect } from "react";
import { FONT } from "../../config/fontConfig";
import { LOW_TEMP_RANGE } from "@packages/shared";

export default function TemperatureSlider({
	value,
	onChange,
	disabled,
	colors,
	min = LOW_TEMP_RANGE.MIN,
	max = LOW_TEMP_RANGE.MAX,
}) {
	const trackRef = useRef(null);
	const [dragging, setDragging] = useState(false);

	const pct = ((value - min) / (max - min)) * 100;

	const posToTemp = (clientX) => {
		const rect = trackRef.current.getBoundingClientRect();
		const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
		return Math.round(min + ratio * (max - min));
	};

	const onMouseDown = (e) => {
		if (disabled) return;
		setDragging(true);
		onChange(posToTemp(e.clientX));
	};

	useEffect(() => {
		if (!dragging) return;
		const move = (e) => onChange(posToTemp(e.clientX));
		const up = () => setDragging(false);
		window.addEventListener("mousemove", move);
		window.addEventListener("mouseup", up);
		return () => {
			window.removeEventListener("mousemove", move);
			window.removeEventListener("mouseup", up);
		};
	}, [dragging]);

	return (
		<div style={{ opacity: disabled ? 0.45 : 1, flex: 1 }}>
			{/* Label + live value row */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: 10,
				}}
			>
				<span style={{ fontSize: FONT?.BASE || 13, fontWeight: 600, color: colors.textPrimary }}>
					Temperature
				</span>
				<span style={{ fontSize: 20, fontWeight: 700, color: colors.primaryBrand }}>
					{value}°C
				</span>
			</div>

			<div
				ref={trackRef}
				onMouseDown={onMouseDown}
				style={{
					height: 24,
					display: "flex",
					alignItems: "center",
					cursor: disabled ? "default" : "pointer",
					userSelect: "none",
				}}
			>
				<div
					style={{
						position: "relative",
						width: "100%",
						height: 6,
						borderRadius: 3,
						background: colors.divider1,
					}}
				>
					<div
						style={{
							position: "absolute",
							left: 0,
							width: `${pct}%`,
							height: 6,
							borderRadius: 3,
							background: colors.primaryBrand,
						}}
					/>
					<div
						style={{
							position: "absolute",
							top: "50%",
							left: `${pct}%`,
							transform: "translate(-50%, -50%)",
							width: 22,
							height: 22,
							borderRadius: "50%",
							background: "#fff",
							border: `2px solid ${colors.primaryBrand}`,
							boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
						}}
					/>
				</div>
			</div>
		</div>
	);
}
