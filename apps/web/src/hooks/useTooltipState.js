// hooks/useTooltipState.js
import { useEffect, useRef, useState } from "react";

/**
 * Unified tooltip behavior:
 *   • Desktop → hover opens, leave closes
 *   • Mobile  → tap info icon to toggle, tap outside to close
 */
export default function useTooltipState() {
	const [hovered, setHovered] = useState(false);
	const [tapped, setTapped] = useState(false);
	const ref = useRef(null);

	useEffect(() => {
		if (!tapped) return;
		const handle = (e) => {
			if (ref.current && !ref.current.contains(e.target)) {
				setTapped(false);
			}
		};
		document.addEventListener("mousedown", handle);
		document.addEventListener("touchstart", handle);
		return () => {
			document.removeEventListener("mousedown", handle);
			document.removeEventListener("touchstart", handle);
		};
	}, [tapped]);

	return {
		ref,
		visible: hovered || tapped,
		bind: {
			onMouseEnter: () => setHovered(true),
			onMouseLeave: () => setHovered(false),
		},
		toggleTap: (e) => {
			e?.stopPropagation();
			setTapped((v) => !v);
		},
	};
}
