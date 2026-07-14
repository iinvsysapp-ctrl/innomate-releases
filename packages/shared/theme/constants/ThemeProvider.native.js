import React, {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { Appearance, Dimensions } from "react-native";
import { light, dark } from "../base/colors";
import mobileTheme from "../mobile";
import { setDimensions } from "../base/responsive";

const ThemeContext = createContext(null);

// Stable empty-overrides reference so the `theme` useMemo below isn't
// invalidated every render when no overrides are passed.
const EMPTY_OVERRIDES = {};

/**
 * ThemeProvider for React Native (mobile).
 *
 * Merges:
 *  1. Mobile platform theme (typography, buttons, spacing, responsive)
 *  2. Color mode (light / dark)
 *
 * Also keeps responsive.setDimensions in sync with the device window.
 *
 * @param {Object}  props
 * @param {"light"|"dark"|"system"} props.initialMode – defaults to "system"
 * @param {Object}  props.overrides – custom tokens merged on top
 */
export const ThemeProvider = ({ children, initialMode = "system", overrides = EMPTY_OVERRIDES }) => {
	const getSystemTheme = () => (Appearance.getColorScheme() === "dark" ? "dark" : "light");

	const resolveMode = (m) => (m === "system" ? getSystemTheme() : m);

	const [mode, setModeRaw] = useState(() => resolveMode(initialMode));

	const setMode = useCallback((m) => setModeRaw(resolveMode(m)), []);

	// Listen for system-theme changes
	useEffect(() => {
		if (initialMode !== "system") return;
		const sub = Appearance.addChangeListener(({ colorScheme }) => {
			setModeRaw(colorScheme === "dark" ? "dark" : "light");
		});
		return () => sub?.remove?.();
	}, [initialMode]);

	// Keep responsive dimensions in sync
	useEffect(() => {
		const sync = () => {
			const { width, height } = Dimensions.get("window");
			setDimensions(width, height);
		};
		sync();
		const sub = Dimensions.addEventListener("change", ({ window }) =>
			setDimensions(window.width, window.height),
		);
		return () => sub?.remove?.();
	}, []);

	// Build merged theme
	const theme = useMemo(() => {
		const colors = mode === "dark" ? dark : light;

		return {
			...mobileTheme,
			colors,
			mode,
			...overrides,
		};
	}, [mode, overrides]);

	// Memoize the context value so consumers of useTheme() only re-render when
	// theme/mode/setMode actually change, not on every ThemeProvider render.
	const value = useMemo(() => ({ theme, mode, setMode }), [theme, mode, setMode]);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
	const ctx = useContext(ThemeContext);
	if (!ctx) {
		throw new Error("useTheme must be used inside <ThemeProvider>");
	}
	return ctx;
};
