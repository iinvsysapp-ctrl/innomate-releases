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
					{/* Animated "something went wrong" icon — draws the circle, then the !, loops */}
					<ErrorAnimation color={brand} />

					{/* Text */}
					<div className="text-center space-y-2">
						<p className="text-lg font-semibold" style={{ color: text }}>
							Oops! Something went wrong
						</p>
						<p className="text-sm" style={{ color: `${text}80` }}>
							We couldn't complete your request right now. Please check your internet connection
							and try again. If the problem persists, try again later.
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

// ── Draw-on error animation (matches the mobile Lottie: ring draws, ! writes, loops) ──
const ErrorAnimation = ({ color = "#C8A882" }) => (
	<svg width="120" height="120" viewBox="0 0 300 300" aria-hidden="true">
		<g>
			<animate
				attributeName="opacity"
				values="0;1;1;1;0"
				keyTimes="0;0.04;0.85;0.98;1"
				dur="4s"
				repeatCount="indefinite"
			/>
			<circle
				cx="150"
				cy="150"
				r="92"
				fill="none"
				stroke={color}
				strokeWidth="12"
				strokeLinecap="round"
				strokeDasharray="578"
				strokeDashoffset="578"
				transform="rotate(-90 150 150)"
			>
				<animate
					attributeName="stroke-dashoffset"
					values="578;0;0"
					keyTimes="0;0.25;1"
					dur="4s"
					repeatCount="indefinite"
					calcMode="spline"
					keySplines="0.4 0 0.5 1;0 0 1 1"
				/>
			</circle>
			<line
				x1="150"
				y1="108"
				x2="150"
				y2="162"
				stroke={color}
				strokeWidth="20"
				strokeLinecap="round"
				strokeDasharray="54"
				strokeDashoffset="54"
			>
				<animate
					attributeName="stroke-dashoffset"
					values="54;54;0;0"
					keyTimes="0;0.267;0.417;1"
					dur="4s"
					repeatCount="indefinite"
					calcMode="spline"
					keySplines="0 0 1 1;0.4 0 0.5 1;0 0 1 1"
				/>
			</line>
			<g transform="translate(150 186)">
				<circle r="10" fill={color}>
					<animateTransform
						attributeName="transform"
						type="scale"
						values="0;0;1.25;1;1"
						keyTimes="0;0.417;0.5;0.55;1"
						dur="4s"
						repeatCount="indefinite"
					/>
				</circle>
			</g>
		</g>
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
