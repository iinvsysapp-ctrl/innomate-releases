// hooks/useTooltipState.js
import { useRef, useState, useCallback } from "react";

/**
 * Measures the ref'd element relative to the SCREEN (not its parent),
 * so TooltipShell can position correctly regardless of scroll position.
 */
const useTooltipState = () => {
	const ref = useRef(null);
	const [visible, setVisible] = useState(false);
	const [position, setPosition] = useState({ x: 0, y: 0, width: 0, height: 0 });

	const show = useCallback(() => {
		if (!ref.current) return;
		// measure() gives coords relative to the screen, not the parent View
		ref.current.measure((fx, fy, width, height, pageX, pageY) => {
			setPosition({ x: pageX, y: pageY, width, height });
			setVisible(true);
		});
	}, []);

	const hide = useCallback(() => setVisible(false), []);
	const toggle = useCallback(() => (visible ? hide() : show()), [visible, show, hide]);

	return { ref, visible, position, show, hide, toggle };
};

export default useTooltipState;
