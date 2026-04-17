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
const THEME_MODE_STORAGE_KEY = "themeMode";

const isBrowser = typeof window !== "undefined";

const readStoredMode = () => {
	if (!isBrowser) return null;
	try {
		const storedMode = window.localStorage.getItem(THEME_MODE_STORAGE_KEY);
		return ["light", "dark", "system"].includes(storedMode) ? storedMode : null;
	} catch {
		return null;
	}
};

export const ThemeProvider = ({
	children,
	platform = "web",
	initialMode = "system",
	overrides = {},
}) => {
	// ── colour mode ────────────────────────────────────────
	const getSystemTheme = useCallback(
		() => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
		[],
	);

	const resolveMode = useCallback(
		(m) => (m === "system" ? getSystemTheme() : m),
		[getSystemTheme],
	);

	const [preferredMode, setPreferredMode] = useState(() => readStoredMode() ?? initialMode);
	const [systemMode, setSystemMode] = useState(() => getSystemTheme());
	const mode = preferredMode === "system" ? systemMode : preferredMode;

	const setMode = useCallback((nextMode) => {
		setPreferredMode(nextMode);
		if (isBrowser) {
			try {
				window.localStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
			} catch {
				// Ignore storage failures; theme still updates in memory.
			}
		}
	}, []);

	// Listen for system-theme changes
	useEffect(() => {
		if (preferredMode !== "system") return;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const handler = (e) => setSystemMode(e.matches ? "dark" : "light");
		mq.addEventListener("change", handler);
		return () => mq.removeEventListener("change", handler);
	}, [preferredMode]);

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
