import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { elementProps } from "@packages/shared";

const ShareControlModal = ({
	assignedTo = "",
	isVisible = false,
	onClose,
	onGenerateQR,
	onHandleShare,
	isDark = false,
	theme = { colors: { primaryBrand: "#f97316" } },
	setTargetUser,
}) => {
	const [username, setUsername] = useState("");
	const [error, setError] = useState("");

	useEffect(() => {
		setUsername(assignedTo);
	}, [assignedTo]);

	// Lock body scroll when modal is open
	useEffect(() => {
		if (isVisible) document.body.style.overflow = "hidden";
		else document.body.style.overflow = "";
		return () => {
			document.body.style.overflow = "";
		};
	}, [isVisible]);

	const handleSend = () => {
		if (!username.trim()) {
			setError("Username is required");
			return;
		}
		setError("");
		setTargetUser?.(username.toLowerCase().trim());
		onHandleShare?.(username.toLowerCase().trim());
	};

	const handleQRShare = () => {
		onClose?.();
		onGenerateQR?.();
	};

	return (
		<AnimatePresence>
			{isVisible && (
				<>
					{/* Backdrop */}
					<motion.div
						key="backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.3 }}
						onClick={onClose}
						className="fixed inset-0 z-40 backdrop-blur-md"
						style={{
							backgroundColor: isDark ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.6)",
						}}
					/>

					{/* Sheet */}
					<motion.div
						key="sheet"
						initial={{ y: "100%" }}
						animate={{ y: 0 }}
						exit={{ y: "100%" }}
						transition={{ type: "spring", stiffness: 320, damping: 32 }}
						className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center"
					>
						{/* Close Button (above sheet) */}
						<motion.button
							whileTap={{ scale: 1 }}
							onClick={onClose}
							className="mb-3 w-11 h-11 rounded-full flex items-center justify-center shadow-md"
							style={{
								backgroundColor: isDark ? "#23262A" : "#F2F2F2",
							}}
						>
							<svg
								width="20"
								height="20"
								viewBox="0 0 24 24"
								fill="none"
								stroke={isDark ? "#fff" : "#111"}
								strokeWidth="2.5"
								strokeLinecap="round"
							>
								<line x1="18" y1="6" x2="6" y2="18" />
								<line x1="6" y1="6" x2="18" y2="18" />
							</svg>
						</motion.button>

						{/* Sheet Body */}
						<div
          {...elementProps("ShareControlModel_Container")}
							className="w-full rounded-t-3xl px-5 pt-7 pb-8"
							style={{
								backgroundColor: isDark ? "#18191c" : "#ffffff",
							}}
						>
							{/* Drag Handle */}
							<div className="mx-auto mb-5 w-10 h-1 rounded-full bg-gray-300 opacity-60" />

							{/* Title */}
							<h2
								className="text-center font-bold text-lg tracking-tight"
								style={{ color: isDark ? "#fff" : "#111" }}
							>
								Share
							</h2>

							{/* Description */}
							<p className="text-center text-xs text-gray-400 mt-3 leading-relaxed">
								Share your username or use the QR code to grant access to someone.
							</p>

							{/* Input */}
							<div className="mt-7">
								<div
									className="flex items-center gap-3 rounded-xl px-4 py-3 border"
									style={{
										backgroundColor: isDark ? "#23262A" : "#F6F6F6",
										borderColor: error ? "#ef4444" : isDark ? "#2e3136" : "#e5e7eb",
									}}
								>
									{/* User Icon */}
									<svg
										width="18"
										height="18"
										viewBox="0 0 24 24"
										fill="none"
										stroke="#9ca3af"
										strokeWidth="2"
										strokeLinecap="round"
									>
										<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
										<circle cx="12" cy="7" r="4" />
									</svg>
									<input
										{...elementProps("ShareControlModel_Username_Input")}
										type="text"
										placeholder="Username"
										value={username}
										onChange={(e) => {
											setUsername(e.target.value);
											if (error) setError("");
										}}
										className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
										style={{ color: isDark ? "#fff" : "#111" }}
									/>
								</div>
								{error && (
									<motion.p
										initial={{ opacity: 0, y: -4 }}
										animate={{ opacity: 1, y: 0 }}
										className="text-xs text-red-400 mt-1.5 ml-1"
									>
										{error}
									</motion.p>
								)}
							</div>

							{/* Or */}
							<p
								className="text-center font-semibold text-sm my-4"
								style={{ color: isDark ? "#fff" : "#111" }}
							>
								Or
							</p>

							{/* Generate QR */}
							<button
								{...elementProps("ShareControlModel_QRShare_Button")}
								onClick={handleQRShare}
								className="w-full text-center text-sm underline underline-offset-2 mb-6"
								style={{ color: isDark ? "#fff" : "#111" }}
							>
								Generate QR Code
							</button>

							{/* Send Button */}
							<motion.button
								whileTap={{ scale: 1 }}
								onClick={handleSend}
								className="w-full py-3.5 rounded-xl font-semibold text-sm text-white tracking-wide"
								style={{ backgroundColor: theme.colors.primaryBrand }}
							>
								Send
							</motion.button>
						</div>
					</motion.div>
				</>
			)}
		</AnimatePresence>
	);
};

export default ShareControlModal;
