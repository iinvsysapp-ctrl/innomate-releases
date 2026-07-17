import { useEffect, useRef } from "react";

/**
 * Infinite-scroll trigger — web equivalent of FlatList onEndReached.
 * Renders a sentinel div; when it scrolls into view, onLoadMore fires.
 */
export default function LoadMoreSentinel({ hasMore, loadingMore, onLoadMore, theme }) {
	const ref = useRef(null);
	const callbackRef = useRef(onLoadMore);
	callbackRef.current = onLoadMore;

	useEffect(() => {
		if (!hasMore || !ref.current) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) callbackRef.current();
			},
			{ rootMargin: "200px" },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [hasMore]);

	if (!hasMore && !loadingMore) return null;

	return (
		<div ref={ref} className="flex justify-center py-4">
			{loadingMore && (
				<svg className="animate-spin" width="22" height="22" viewBox="0 0 24 24" fill="none">
					<circle
						cx="12"
						cy="12"
						r="10"
						stroke={theme.colors.primaryBrand}
						strokeWidth="3"
						opacity="0.35"
					/>
					<path
						d="M22 12a10 10 0 0 1-10 10"
						stroke={theme.colors.primaryBrand}
						strokeWidth="3"
						strokeLinecap="round"
					/>
				</svg>
			)}
		</div>
	);
}
