import { useState, useRef } from "react";

export const useMinLoader = (minDuration = 400) => {
	const [loading, setLoading] = useState(false);
	const startTimeRef = useRef(0);

	const startLoading = () => {
		startTimeRef.current = Date.now();
		setLoading(true);
	};

	const stopLoading = async () => {
		const elapsed = Date.now() - startTimeRef.current;
		const remaining = minDuration - elapsed;

		if (remaining > 0) {
			await new Promise((res) => setTimeout(res, remaining));
		}

		setLoading(false);
	};

	return {
		loading,
		startLoading,
		stopLoading,
	};
};
