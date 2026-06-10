import { useState, useCallback, useEffect, useRef } from "react";

export function useNetworkFetch(fetchFn, deps = [], options = {}) {
	const { runOnMount = true } = options;

	const [loading, setLoading] = useState(runOnMount);
	const [error, setError] = useState(null);
	const [retryCount, setRetryCount] = useState(0);

	const fetchRef = useRef(fetchFn);
	useEffect(() => {
		fetchRef.current = fetchFn;
	}, [fetchFn]);

	const run = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			await fetchRef.current();
		} catch (e) {
			setError(e instanceof Error ? e : new Error(e?.message || "Network error"));
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		if (!runOnMount && retryCount === 0) return;
		run();
	}, [...deps, retryCount]);

	const retry = useCallback(() => setRetryCount((c) => c + 1), []);

	return { loading, error, retry };
}
