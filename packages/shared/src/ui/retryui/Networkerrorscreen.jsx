import React from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * NetworkErrorScreen  (Web / React)
 *
 * Drop this anywhere in a screen's render tree.
 * It shows nothing while loading or when there's no error.
 *
 * Props:
 *   loading  {boolean}        - Show a spinner instead of the error UI.
 *   error    {Error | null}   - Pass the error object from useNetworkFetch.
 *   onRetry  {() => void}     - Called when the user taps "Try Again".
 *   theme    {object}         - Optional theme object ({ colors: { ... } }).
 *   children {ReactNode}      - The normal page content, rendered when no error.
 */
export function NetworkErrorScreen({ loading, error, onRetry, theme, children, style }) {
	const brand = theme?.colors?.primaryBrand ?? "#C8A882";
	const bg = theme?.colors?.background ?? "#faf8f5";
	const card = theme?.colors?.card1 ?? "#ffffff";
	const text = theme?.colors?.textPrimary ?? "#1a1a1a";

	// ── Loading spinner ────────────────────────────────────────────────────────
	if (loading) {
		return (
			<div
				className="flex items-center justify-center w-full h-full"
				style={{ backgroundColor: bg, ...style }}
			>
				<motion.div
					animate={{ rotate: 360 }}
					transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
					className="w-10 h-10 rounded-full border-[3px]"
					style={{ borderColor: `${brand}33`, borderTopColor: brand }}
				/>
			</div>
		);
	}

	// ── Error UI ───────────────────────────────────────────────────────────────
	if (error) {
		return (
			<AnimatePresence>
				<motion.div
					key="network-error"
					initial={{ opacity: 0, y: 24 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
					className="flex flex-col items-center justify-center w-full h-full px-8 gap-6"
					style={{ backgroundColor: bg, ...style }}
				>
					{/* Icon */}
					<motion.div
						initial={{ scale: 0.7, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 20 }}
						className="w-34 h-34 rounded-full flex items-center justify-center"
						// style={{ backgroundColor: `${brand}18` }}
					>
						<WifiOffIcon color={brand} />
					</motion.div>

					{/* Text */}
					<div className="text-center space-y-2">
						<p className="text-lg font-semibold" style={{ color: text }}>
							Network Connection Lost
						</p>
						<p className="text-sm" style={{ color: text }}>
							{error.message?.toLowerCase().includes("network") &&
								"Please check your internet connection and try again."}
						</p>
					</div>

					{/* Retry button */}
					<motion.button
						whileHover={{ scale: 1.04 }}
						whileTap={{ scale: 0.96 }}
						onClick={onRetry}
						className="flex items-center gap-2 px-8 py-3 rounded-full text-sm font-semibold text-white"
						style={{
							backgroundColor: brand,
							boxShadow: `0 8px 24px ${brand}44`,
						}}
					>
						<RefreshIcon />
						Try Again
					</motion.button>
				</motion.div>
			</AnimatePresence>
		);
	}

	// ── Normal content ─────────────────────────────────────────────────────────
	return children ?? null;
}

// ── Inline SVG icons ───────────────────────────────────────────────────────────
const WifiOffIcon = ({ color = "#C8A882" }) => (
	<svg
		width="54"
		height="54"
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="1.8"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<line x1="1" y1="1" x2="23" y2="23" />
		<path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
		<path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
		<path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
		<path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
		<path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
		<line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="2.5" />
	</svg>
);

const RefreshIcon = () => (
	<svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<polyline points="23 4 23 10 17 10" />
		<polyline points="1 20 1 14 7 14" />
		<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
	</svg>
);
