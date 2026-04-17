import { useState, useEffect } from "react";

const useBreakpoint = () => {
	const [width, setWidth] = useState(() =>
		typeof window !== "undefined" ? window.innerWidth : 1024,
	);

	useEffect(() => {
		let debounceTimer;
		const handleResize = () => {
			clearTimeout(debounceTimer);
			debounceTimer = setTimeout(() => setWidth(window.innerWidth), 150);
		};
		window.addEventListener("resize", handleResize);
		return () => {
			clearTimeout(debounceTimer);
			window.removeEventListener("resize", handleResize);
		};
	}, []);

	return width;
};
export default useBreakpoint;
