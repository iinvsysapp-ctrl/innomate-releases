import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { APP_IDENTIFIER } from "@packages/shared";

/**
 * Unified QR Code Modal — Web / Desktop
 *
 * Props:
 *   visible    {boolean}  – show / hide the modal
 *   onCancel   {function} – called when backdrop or Cancel is pressed
 *   userName   {string}   – encoded into the QR value
 *   theme      {object}   – shared theme object (theme.colors, theme.mode)
 */
function QRCodeModal({ visible, onCancel, userName, theme = {} }) {
	const qrValue = `user_id=${userName},unique_id=${APP_IDENTIFIER}`;

	const corners = [
		"top-0 left-0 border-t-2 border-l-2 rounded-tl-lg",
		"top-0 right-0 border-t-2 border-r-2 rounded-tr-lg",
		"bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg",
		"bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg",
	];

	return (
		<AnimatePresence>
			{visible && (
				<motion.div
					className="fixed inset-0 z-50 flex items-center justify-center"
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.18 }}
				>
					{/* Blurred backdrop — click to dismiss */}
					<motion.div
						className="absolute inset-0 backdrop-blur-md"
						style={{
							backgroundColor: theme.mode === "dark" ? "rgba(0,0,0,0.72)" : "rgba(0,0,0,0.38)",
						}}
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						onClick={onCancel}
					/>

					{/* Modal card */}
					<motion.div
						className="relative z-10 flex flex-col items-center gap-5 rounded-3xl px-8 pt-7 pb-6  w-80"
						// style={{ backgroundColor: cardBg }}
						initial={{ scale: 0.82, opacity: 0, y: 32 }}
						animate={{ scale: 1, opacity: 1, y: 0 }}
						exit={{ scale: 0.82, opacity: 0, y: 32 }}
						transition={{ type: "spring", stiffness: 380, damping: 28 }}
					>
						{/* Header */}
						{/* <div className="text-center">
							<h3 className="text-lg font-semibold leading-tight" style={{ color: textPrimary }}>
								Scan QR Code
							</h3>
							<p className="text-sm mt-1" style={{ color: textSecondary }}>
								Share with{" "}
								<span className="font-medium" style={{ color: textPrimary }}>
									{userName}
								</span>
							</p>
						</div> */}

						{/* QR code frame with animated corners + scan line */}
						<div
							className="relative rounded-2xl p-4"
							style={{ backgroundColor: theme.colors.card2 }}
						>
							{/* Animated corner brackets */}
							{corners.map((cls, i) => (
								<motion.div
									key={i}
									className={`absolute w-6 h-6 ${cls}`}
									style={{ borderColor: theme.colors.primaryBrand }}
									initial={{ opacity: 0, scale: 0.4 }}
									animate={{ opacity: 1, scale: 1 }}
									transition={{
										delay: 0.18 + i * 0.07,
										type: "spring",
										stiffness: 440,
										damping: 22,
									}}
								/>
							))}

							{/* QR code */}
							<QRCodeSVG
								value={qrValue}
								size={200}
								bgColor={theme.colors.card2}
								fgColor={theme.colors.textPrimary}
								level="M"
							/>

							{/* Scan line — runs top→bottom→top */}
							<motion.div
								className="absolute left-4 right-4 h-0.5 rounded-full pointer-events-none"
								style={{ backgroundColor: theme.colors.primaryBrand, opacity: 0.85 }}
								initial={{ top: "1rem" }}
								animate={{ top: ["1rem", "calc(100% - 1rem)", "1rem"] }}
								transition={{
									duration: 2.6,
									repeat: Infinity,
									ease: "linear",
								}}
							/>
						</div>

						{/* Cancel */}
						<motion.button
							className="w-full py-2.5 rounded-2xl text-sm font-medium underline underline-offset-2 cursor-pointer  border-none"
							style={{ color: theme.colors.textButton }}
							onClick={onCancel}
							whileTap={{ scale: 0.96 }}
						>
							Cancel
						</motion.button>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

export default QRCodeModal;
