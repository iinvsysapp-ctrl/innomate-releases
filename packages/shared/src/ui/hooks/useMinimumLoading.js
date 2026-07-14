import { useEffect, useRef, useState } from "react";

/**
 * Keeps a loading indicator visible for at least `minDuration` ms once it has
 * been shown, so fast responses don't flash the skeleton for a few frames.
 *
 * const showSkeleton = useMinimumLoading(loading);
 */
export function useMinimumLoading(loading, minDuration = 600) {
	const [showLoading, setShowLoading] = useState(loading);
	const shownAtRef = useRef(loading ? Date.now() : null);

	useEffect(() => {
		if (loading) {
			if (shownAtRef.current == null) shownAtRef.current = Date.now();
			setShowLoading(true);
			return;
		}

		if (shownAtRef.current == null) {
			setShowLoading(false);
			return;
		}

		const elapsed = Date.now() - shownAtRef.current;
		const remaining = Math.max(0, minDuration - elapsed);
		if (remaining === 0) {
			shownAtRef.current = null;
			setShowLoading(false);
			return;
		}

		const timer = setTimeout(() => {
			shownAtRef.current = null;
			setShowLoading(false);
		}, remaining);
		return () => clearTimeout(timer);
	}, [loading, minDuration]);

	return showLoading;
}
