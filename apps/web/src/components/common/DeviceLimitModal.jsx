import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Monitor, Smartphone, Tablet, Globe, X, Loader2, Trash } from "lucide-react";
import { useTheme } from "@innomate/theme";
import { elementProps } from "@packages/shared";
import ConfirmationModal from "./ConformationModel";

// ── Confirmation sub-modal ──────────────────────────────────────────────────
// const ConfirmationModal = ({ visible, onConfirm, onCancel, deviceCount, theme }) => (
// 	<AnimatePresence>
// 		{visible && (
// 			<motion.div
// 				className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl overflow-hidden "
// 				initial={{ opacity: 0 }}
// 				animate={{ opacity: 1 }}
// 				exit={{ opacity: 0 }}
// 			>
// 				{/* Frosted backdrop */}
// 				<div className="absolute inset-0 bg-white/5 backdrop-blur-sm" />

// 				<motion.div
// 					className="relative z-10 rounded-xl shadow-2xl p-6 mx-6 w-full max-w-xs "
// 					initial={{ scale: 0.85, opacity: 0 }}
// 					animate={{ scale: 1, opacity: 1 }}
// 					exit={{ scale: 0.85, opacity: 0 }}
// 					transition={{ type: "spring", stiffness: 400, damping: 28 }}
// 					style={{ backgroundColor: theme.colors.inputcolors.background, color: theme.colors.text }}
// 				>
// 					<p
// 						className="text-gray-800 font-semibold text-base mb-1"
// 						style={{ color: theme.colors.text }}
// 					>
// 						{/* Remove {deviceCount} device{deviceCount > 1 ? "s" : ""}? */}
// 						Remove this device?
// 					</p>
// 					<p className="text-gray-500 text-sm mb-5 leading-relaxed">
// 						The selected session{deviceCount > 1 ? "s" : ""} will be signed out immediately.
// 					</p>

// 					<div className="flex flex-col gap-3 ">
// 						<button
// 							onClick={onConfirm}
// 							className="flex-1 w-full cursor-pointer py-2 rounded-lg bg-amber-400 hover:bg-amber-500 text-white text-sm font-semibold transition-colors"
// 							style={{
// 								background: theme.colors.button.background,
// 								color: theme.colors.button.primaryText,
// 								borderRadius: theme.buttons.borderRadius,
// 							}}
// 						>
// 							Confirm
// 						</button>
// 						<button
// 							onClick={onCancel}
// 							className="cursor-pointer w-full flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-medium transition-colors"
// 							style={{
// 								color: theme.colors.text,
// 								borderRadius: theme.buttons.borderRadius,
// 							}}
// 						>
// 							Cancel
// 						</button>
// 					</div>
// 				</motion.div>
// 			</motion.div>
// 		)}
// 	</AnimatePresence>
// );

// ── Helpers ─────────────────────────────────────────────────────────────────
const getDeviceIcon = (device) => {
	const p = device?.platform_flag?.toLowerCase() || "";
	if (p.includes("tab")) return <Tablet className="w-5 h-5" />;
	if (p.includes("mobile") || p.includes("phone")) return <Smartphone className="w-5 h-5" />;
	if (p.includes("desktop") || p.includes("mac")) return <Monitor className="w-5 h-5" />;
	return <Globe className="w-5 h-5" />;
};

// Normalize socket_id values that may have been double-JSON-stringified
const normalizeSocketId = (id) => {
	if (typeof id !== "string") return id;
	try {
		const parsed = JSON.parse(id);
		if (typeof parsed === "string") return parsed;
	} catch (e) {}
	return id.replace(/^\"|\"$/g, "");
};
const DeviceLimitModal = ({
	visible,
	onClose,
	sessionList = [],
	max_sessions = 0,
	token,
	user_id,
	onConfirmRemove,
}) => {
	const [selectedDevices, setSelectedDevices] = useState([]);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const { theme } = useTheme();

	// Reset selection and confirmation state whenever modal opens/closes
	useEffect(() => {
		if (visible) {
			setSelectedDevices([]);
			setShowConfirmation(false);
		}
	}, [visible]);

	const toggleDevice = (device) => {
		setSelectedDevices((prev) => {
			const exists = prev.some((d) => d._id === device._id);
			return exists
				? prev.filter((d) => d._id !== device._id)
				: [...prev, { _id: device._id, socket_id: normalizeSocketId(device.socket_id) }];
		});
	};

	const confirmRemoval = async () => {
		setIsRemoving(true);
		try {
			await onConfirmRemove?.(selectedDevices);
		} finally {
			setIsRemoving(false);
			setShowConfirmation(false);
			onClose();
		}
	};

	// ── Framer variants ──
	const backdropVariants = {
		hidden: { opacity: 0 },
		visible: { opacity: 1, transition: { duration: 0.25 } },
		exit: { opacity: 0, transition: { duration: 0.2 } },
	};

	const sheetVariants = {
		hidden: { y: 60, opacity: 0, scale: 0.97 },
		visible: {
			y: 0,
			opacity: 1,
			scale: 1,
			transition: { type: "spring", stiffness: 320, damping: 30, mass: 0.9 },
		},
		exit: {
			y: 40,
			opacity: 0,
			scale: 0.97,
			transition: { duration: 0.22, ease: "easeIn" },
		},
	};

	const deviceVariants = {
		hidden: { opacity: 0, x: -12 },
		visible: (i) => ({
			opacity: 1,
			x: 0,
			transition: { delay: i * 0.055, type: "spring", stiffness: 380, damping: 28 },
		}),
	};

	return (
		<AnimatePresence>
			{visible && (
				<motion.div
					className="fixed inset-0 z-50 flex items-center justify-center p-4"
					variants={backdropVariants}
					initial="hidden"
					animate="visible"
					exit="exit"
				>
					{/* Backdrop – ignore clicks while the confirmation sub-modal is open */}
					<motion.div
						className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
						onClick={() => {
							if (!showConfirmation) onClose();
						}}
					/>

					{/* Card */}
					<motion.div
						{...elementProps("DeviceLimitModal_Container")}
						className="relative z-10  rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
						variants={sheetVariants}
						initial="hidden"
						animate="visible"
						exit="exit"
						style={{
							backgroundColor: theme.colors.card1,
							// border: `1px solid ${theme.colors.border}`,
							// boxShadow: theme.shadows.elevated,
							// borderRadius: theme.buttons.borderRadius,
							color: theme.colors.text,
						}}
					>
						{/* Amber accent bar */}
						{/* <div className="h-1 w-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-300" /> */}

						<div className="p-6">
							{/* Close */}
							<button
								{...elementProps("DeviceLimitModal_CloseButton")}
								onClick={onClose}
								className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
							>
								<X className="w-5 h-5" />
							</button>

							{/* Header */}
							<div className="mb-5 pr-6">
								<h2
									className="text-lg font-bold  tracking-tight mb-1"
									style={{ color: theme.colors.textPrimary }}
								>
									Device Limit Reached
								</h2>
								<p style={{ color: theme.colors.textSecondary }} className="text-sm leading-relaxed">
									You can only be signed in on{" "}
									<span className="font-semibold text-amber-600">
										{max_sessions} device{max_sessions !== 1 ? "s" : ""}
									</span>
									.Select one device to remove and continue login.
								</p>
							</div>

							{/* Count pill */}
							{/* <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-3 py-1 rounded-full mb-4">
								<span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
								{sessionList.length} / {max_sessions} active sessions
							</div> */}
							<div className=" flex items-center justify-between text-sm mb-3 px-2">
								<div>Selected {selectedDevices.length}</div>
								<button
									{...elementProps("DeviceLimitModal_Button1")}
									onClick={() => {
										if (selectedDevices.length === sessionList.length) {
											setSelectedDevices([]);
										} else {
											setSelectedDevices(
												sessionList.map((device) => ({
													_id: device._id,
													socket_id: normalizeSocketId(device.socket_id),
												})),
											);
										}
									}}
									style={{ color: theme.colors.primaryBrand }}
									className="text-sm   font-medium transition-colors "
								>
									{selectedDevices.length === sessionList.length ? "Deselect All" : "Select All"}
								</button>
							</div>

							{/* Device List */}
							<div
								className="space-y-1 max-h-52 overflow-y-auto pr-1 mb-4
                             scrollbar-thin scrollbar-thumb-amber-200 scrollbar-track-transparent"
							>
								{sessionList.map((device, i) => {
									const isSelected = selectedDevices.some((d) => d._id === device._id);
									return (
										<motion.button
											key={device._id || device.id || i}
											custom={i}
											variants={deviceVariants}
											initial="hidden"
											animate="visible"
											onClick={() => toggleDevice(device)}
											style={{
												borderRadius: theme.buttons.inputsField.radius,
												marginTop: "10px",

												border: `1.5px solid ${theme.colors.divider1}`,
											}}
											className={`w-full flex items-center justify-between px-3 py-3 rounded-xl border text-left transition-all duration-150
                      `}
										>
											<div className="flex items-center gap-3">
												<span className={`p-1.5 rounded-lg `}>{getDeviceIcon(device)}</span>
												<span
													style={{ color: theme.colors.textPrimary }}
													className="text-sm  truncate max-w-[160px]"
												>
													{device.client_name || device.name || `Device ${i + 1}`}
												</span>
											</div>

											{/* Custom checkbox */}
											<motion.span
												animate={
													isSelected
														? {
																scale: 1,
																backgroundColor: theme.colors.primaryBrand,
																borderColor: theme.colors.primaryBrand,
															}
														: { scale: 1, backgroundColor: "transparent", borderColor: "#D1D5DB" }
												}
												transition={{ type: "spring", stiffness: 500, damping: 30 }}
												className="w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0"
												style={{
													borderColor: theme.colors.divider1,
												}}
											>
												<AnimatePresence>
													{isSelected && (
														<motion.svg
															initial={{ scale: 0, opacity: 0 }}
															animate={{ scale: 1, opacity: 1 }}
															exit={{ scale: 0, opacity: 0 }}
															transition={{ duration: 0.15 }}
															viewBox="0 0 12 10"
															className="w-3 h-3 text-white"
															fill="none"
															stroke="currentColor"
															strokeWidth="2.5"
															strokeLinecap="round"
															strokeLinejoin="round"
														>
															<polyline points="1,5 4.5,8.5 11,1" />
														</motion.svg>
													)}
												</AnimatePresence>
											</motion.span>
										</motion.button>
									);
								})}
							</div>

							{/* Logout all link */}
							{/* <button
								{...elementProps("DeviceLimitModal_Close_Button")}
								onClick={onClose}
								className="text-xs text-red-400 hover:text-red-500 font-medium transition-colors mb-5 block"
							>
								Logout from all other devices
							</button> */}

							{/* Actions */}
							<div className="flex flex-row gap-3">
								<button
									{...elementProps("DeviceLimitModal_CancelButton")}
									onClick={onClose}
									className="w-full cursor-pointer rounded-xl text-sm text-gray-500 transition-colors font-medium"
									style={{
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.borderRadius,
										border: `1px solid ${theme.colors.textPrimary}`,
									}}
								>
									Cancel
								</button>
								<motion.button
									{...elementProps("DeviceLimitModal_RemoveButton")}
									whileTap={{ scale: 0.97 }}
									onClick={() => selectedDevices.length > 0 && setShowConfirmation(true)}
									disabled={selectedDevices.length === 0 || isRemoving}
									className={`w-full py-3 cursor-pointer rounded-xl font-semibold text-sm transition-all duration-200  flex items-center justify-center gap-2
              
																			`}
									style={{
										backgroundColor: theme.colors.primaryBrand,
										opacity: selectedDevices.length === 0 || isRemoving ? 0.6 : 1,

										color: theme.colors.textButton,

										borderRadius: theme.buttons.borderRadius,
									}}
								>
									{isRemoving && <Loader2 className="w-4 h-4 animate-spin" />}
									{isRemoving
										? "Removing..."
										: `Remove${selectedDevices.length > 0 ? ` (${selectedDevices.length})` : ""} & Continue`}
								</motion.button>
							</div>
						</div>

						{/* Nested confirmation overlay (inside card) */}
						<ConfirmationModal
							visible={showConfirmation}
							icon={<Trash className="w-6 h-6 text-red-500" />}
							onConfirm={confirmRemoval}
							onCancel={() => setShowConfirmation(false)}
							theme={theme}
							message={
								"Are you Sure Want to remove this session, This will log you out from those devices."
							}
							title={"Confirm Device Removal"}
							button1={"Confirm"}
							button2={"Cancel"}
						/>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
};

export default DeviceLimitModal;
