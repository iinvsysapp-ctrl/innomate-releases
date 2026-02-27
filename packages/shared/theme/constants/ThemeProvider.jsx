import React, {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { light, dark } from "../base/colors";
import webTheme from "../web";
import desktopTheme from "../desktop";
import { setDimensions, getDimensions } from "../base/responsive";

const ThemeContext = createContext(null);

export const ThemeProvider = ({
	children,
	platform = "web",
	initialMode = "system",
	overrides = {},
}) => {
	// ── colour mode ────────────────────────────────────────
	const getSystemTheme = () =>
		window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

	const resolveMode = (m) => (m === "system" ? getSystemTheme() : m);

	const [mode, setModeRaw] = useState(() => resolveMode(initialMode));

	const setMode = useCallback((m) => setModeRaw(resolveMode(m)), []);

	// Listen for system-theme changes
	useEffect(() => {
		if (initialMode !== "system") return;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const handler = (e) => setModeRaw(e.matches ? "dark" : "light");
		mq.addEventListener("change", handler);
		return () => mq.removeEventListener("change", handler);
	}, [initialMode]);

	// Apply .dark class on <html>
	useEffect(() => {
		document.documentElement.classList.toggle("dark", mode === "dark");
	}, [mode]);

	// ── responsive: sync window size ───────────────────────
	useEffect(() => {
		const sync = () => setDimensions(window.innerWidth, window.innerHeight);
		sync();
		window.addEventListener("resize", sync);
		return () => window.removeEventListener("resize", sync);
	}, []);

	// ── build merged theme ─────────────────────────────────
	const theme = useMemo(() => {
		const platformTheme = platform === "desktop" ? desktopTheme : webTheme;

		const colors = mode === "dark" ? dark : light;

		return {
			...platformTheme,
			colors,
			mode,
			...overrides,
		};
	}, [mode, platform, overrides]);

	return (
		<ThemeContext.Provider value={{ theme, mode, setMode }}>{children}</ThemeContext.Provider>
	);
};

export const useTheme = () => {
	const ctx = useContext(ThemeContext);
	if (!ctx) {
		throw new Error("useTheme must be used inside <ThemeProvider>");
	}
	return ctx;
};
