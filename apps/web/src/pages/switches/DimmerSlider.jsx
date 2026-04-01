import { useTheme } from "@packages/shared";
import { useRef, useState, useCallback, useEffect } from "react";
import { FONT } from "../../config/fontConfig";

function DimmerSlider({ value, onChange, onChangeComplete, disabled, label }) {
	const isSpeed = label === "Speed";
	const { theme } = useTheme();

	const STOPS = isSpeed ? [1, 2, 3, 4] : [25, 50, 75, 100];
	const LABELS = isSpeed ? ["Low", "Med", "High", "Max"] : ["25%", "50%", "75%", "100%"];

	const snapIdx = (v) =>
		STOPS.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(STOPS[best] - v) ? i : best), 0);

	const [activeIdx, setActiveIdx] = useState(() => snapIdx(value));
	const trackRef = useRef(null);
	const dragging = useRef(false);

	useEffect(() => {
		setActiveIdx(snapIdx(value));
	}, [value]);

	// pct of the FULL track width for a given stop index
	const pctForIdx = (i) => (i / (STOPS.length - 1)) * 100;

	const idxFromClientX = useCallback((clientX) => {
		if (!trackRef.current) return 0;
		const { left, width } = trackRef.current.getBoundingClientRect();
		const rel = Math.max(0, Math.min(1, (clientX - left) / width));
		return Math.round(rel * (STOPS.length - 1));
	}, []);

	const commit = useCallback(
		(i, isRelease) => {
			setActiveIdx(i);
			onChange?.(STOPS[i]);
			if (isRelease) onChangeComplete?.(STOPS[i]);
		},
		[STOPS, onChange, onChangeComplete],
	);

	// ── Mouse ──────────────────────────────────────────────────────────────
	const onMouseDown = (e) => {
		if (disabled) return;
		dragging.current = true;
		commit(idxFromClientX(e.clientX), false);
	};
	useEffect(() => {
		const onMove = (e) => {
			if (dragging.current) commit(idxFromClientX(e.clientX), false);
		};
		const onUp = (e) => {
			if (dragging.current) {
				dragging.current = false;
				commit(idxFromClientX(e.clientX), true);
			}
		};
		window.addEventListener("mousemove", onMove);
		window.addEventListener("mouseup", onUp);
		return () => {
			window.removeEventListener("mousemove", onMove);
			window.removeEventListener("mouseup", onUp);
		};
	}, [idxFromClientX, commit]);

	// ── Touch ──────────────────────────────────────────────────────────────
	const onTouchStart = (e) => {
		if (disabled) return;
		dragging.current = true;
		commit(idxFromClientX(e.touches[0].clientX), false);
	};
	useEffect(() => {
		const onMove = (e) => {
			if (dragging.current) commit(idxFromClientX(e.touches[0].clientX), false);
		};
		const onEnd = (e) => {
			if (dragging.current) {
				dragging.current = false;
				commit(idxFromClientX(e.changedTouches[0].clientX), true);
			}
		};
		window.addEventListener("touchmove", onMove, { passive: true });
		window.addEventListener("touchend", onEnd);
		return () => {
			window.removeEventListener("touchmove", onMove);
			window.removeEventListener("touchend", onEnd);
		};
	}, [idxFromClientX, commit]);

	const pct = pctForIdx(activeIdx);
	const BRAND = theme.colors.primaryBrand;

	return (
		<div
			className="rounded-3xl py-5 border px-7"
			style={{
				background: theme.colors.card1,
				borderColor: theme.colors.borderSubtle || "#E8E2D8",
			}}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-5">
				<span
					className="font-semibold"
					style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
				>
					{label} adjustment
				</span>
				<span className="text-[18px] font-extrabold" style={{ color: BRAND }}>
					{LABELS[activeIdx]}
				</span>
			</div>

			<div
				ref={trackRef}
				className="relative select-none"
				style={{
					/* enough height: thumb (28) + gap + label text (~16) */
					height: 62,
					cursor: disabled ? "not-allowed" : "pointer",
					opacity: disabled ? 0.45 : 1,
				}}
				onMouseDown={onMouseDown}
				onTouchStart={onTouchStart}
			>
				{/* ── Background track ── */}
				<div className="absolute inset-x-0" style={{ height: 8, top: 10, borderRadius: 999 }}>
					{/* grey fill */}
					<div
						className="absolute inset-0 rounded-full"
						style={{ background: theme.colors.card2 || "#E8E2D8" }}
					/>
					{/* coloured fill */}
					<div
						className="absolute left-0 top-0 h-full rounded-full"
						style={{
							width: `${pct}%`,
							background: `linear-gradient(90deg, ${BRAND}, #E8B84B)`,
							transition: "width 0.18s",
						}}
					/>
				</div>

				{/* ── Snap tick marks (just below track) ── */}
				{STOPS.map((_, i) => (
					<div
						key={i}
						className="absolute"
						style={{
							left: `${pctForIdx(i)}%`,
							top: 22 /* track top(10) + track height(8) + 4 gap */,
							transform: "translateX(-50%)",
							width: 2,
							height: 5,
							borderRadius: 1,
							background: i <= activeIdx ? BRAND : theme.colors.textTertiary || "#D0CBC1",
							transition: "background 0.15s",
						}}
					/>
				))}

				{/* ── Thumb ── */}
				<div
					className="absolute pointer-events-none"
					style={{
						left: `${pct}%`,
						top: 0,
						transform: "translateX(-50%)",
						width: 28,
						height: 28,
						borderRadius: "50%",
						background: "#fff",
						border: `3px solid ${BRAND}`,
						boxShadow: `0 2px 8px ${BRAND}55, 0 0 0 4px ${BRAND}22`,
						transition: "left 0.18s",
						zIndex: 2,
					}}
				/>

				{/* ── Labels — absolutely positioned at the SAME left% as the thumb ── */}
				{LABELS.map((lbl, i) => (
					<span
						key={i}
						style={{
							position: "absolute",
							left: `${pctForIdx(i)}%`,
							top: 44 /* thumb bottom ≈ 14+28=42, +2px gap */,
							transform: "translateX(-50%)",
							fontSize: 11,
							fontWeight: i === activeIdx ? 700 : 500,
							color: i === activeIdx ? BRAND : theme.colors.textTertiary || "#B0AAA0",
							transition: "all 0.15s",
							userSelect: "none",
							whiteSpace: "nowrap",
						}}
					>
						{lbl}
					</span>
				))}
			</div>
		</div>
	);
}

export default DimmerSlider;
