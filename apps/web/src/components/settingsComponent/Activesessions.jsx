import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { apiService, saveConsole, storage, elementProps, toastShow } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";

const PLATFORM_MAP = {
	Mobile: {
		label: "Mobile Devices",
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="w-4 h-4"
			>
				<rect x="7" y="2" width="10" height="20" rx="2" />
				<circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
			</svg>
		),
	},
	web: {
		label: "Browser Sessions",
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="w-4 h-4"
			>
				<circle cx="12" cy="12" r="10" />
				<path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
			</svg>
		),
	},
	desktop: {
		label: "Desktop Devices",
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="w-4 h-4"
			>
				<rect x="2" y="3" width="20" height="14" rx="2" />
				<path d="M8 21h8M12 17v4" />
			</svg>
		),
	},
	1: {
		label: "Other Devices",

		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="w-4 h-4"
			>
				<circle cx="12" cy="12" r="10" />
				<path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
				<circle cx="12" cy="17" r=".5" fill="currentColor" stroke="none" />
			</svg>
		),
	},
	Others: {
		label: "Other Devices",
		icon: (
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
				className="w-4 h-4"
			>
				<circle cx="12" cy="12" r="10" />
				<path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" />
				<circle cx="12" cy="17" r=".5" fill="currentColor" stroke="none" />
			</svg>
		),
	},
};

function ConfirmModal({ visible, count, onConfirm, onCancel, loading, theme }) {
	return (
		<AnimatePresence>
			{visible && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="fixed inset-0 z-50 flex items-center justify-center"
					style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)" }}
				>
					<motion.div
						initial={{ scale: 0.92, opacity: 0, y: 20 }}
						animate={{ scale: 1, opacity: 1, y: 0 }}
						exit={{ scale: 0.92, opacity: 0, y: 20 }}
						transition={{ type: "spring", stiffness: 340, damping: 28 }}
						style={{ backgroundColor: theme.colors.card1 }}
						className="rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 "
					>
						<div
							{...elementProps("Activesessions_Container")}
							className="flex items-center flex-col gap-3 mb-4"
						>
							<div
								style={{ backgroundColor: theme.colors.redVeryLight }}
								className="w-10  h-10 rounded-full  flex  items-center justify-center text-red-500"
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth={2}
									className="w-5 h-5"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
									/>
								</svg>
							</div>
							<h3
								className="text-[#2C2417] font-semibold text-lg"
								style={{ color: theme.colors.textPrimary, fontSize: FONT.MEDIUM }}
							>
								Remove Session{count > 1 ? "s" : ""}
							</h3>
						</div>
						<p style={{ color: theme.colors.textPrimary }} className=" text-sm leading-relaxed mb-6">
							Are you sure you want to remove{" "}
							<span style={{ color: theme.colors.primaryBrand }} className="font-semibold">
								{count} session{count > 1 ? "s" : ""}
							</span>
							? This will log you out from those devices.
						</p>
						<div className="flex gap-3">
							<button
								{...elementProps("Activesessions_Cancel_Button")}
								onClick={onCancel}
								style={{
									color: theme.colors.textSecondary,
									borderWidth: 1,
									borderColor: theme.colors.textSecondary,
								}}
								className="flex-1 py-2.5 rounded-full  text-sm font-medium hover:bg-[#F0EBE3] transition-colors cursor-pointer"
							>
								Cancel
							</button>
							<button
								{...elementProps("Activesessions_Confirm_Button")}
								onClick={onConfirm}
								disabled={loading}
								className="flex-1 py-2.5 rounded-full  bg-[#C9343A] text-white text-sm font-semibold hover:bg-[#B02E33] transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
							>
								{loading ? (
									<svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
										<circle
											className="opacity-25"
											cx="12"
											cy="12"
											r="10"
											stroke="currentColor"
											strokeWidth="4"
										/>
										<path
											className="opacity-75"
											fill="currentColor"
											d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
										/>
									</svg>
								) : null}
								Confirm
							</button>
						</div>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

// ── Session Card ──────────────────────────────────────────────────────────────
function SessionCard({ session, isCurrent, isEditMode, isSelected, onToggle, index, theme }) {
	const platform = PLATFORM_MAP[session.platform_flag ?? "Others"];
	const isDisabled = isEditMode && isCurrent;

	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, scale: 0.96 }}
			transition={{ delay: index * 0.04, duration: 0.25, ease: "easeOut" }}
			onClick={() => isEditMode && !isCurrent && onToggle(session)}
			style={{
				backgroundColor: theme.colors.card1,
			}}
			className={[
				"flex items-center justify-between rounded-2xl px-3 py-2.5 transition-all duration-200 select-none",
				isEditMode && !isCurrent
					? "cursor-pointer hover:shadow-md hover:border-[#C9A97E]/60"
					: "cursor-default",
				isSelected ? "border-[#C9A97E] shadow-md ring-1 ring-[#C9A97E]/30" : "",
				isDisabled ? "opacity-70" : "",
			].join(" ")}
		>
			{/* Left: icon + name */}
			<div className="flex items-center justify-between flex-1 min-w-0">
				<div className="flex items-center gap-2 min-w-0">
					<div
						style={{
							backgroundColor: theme.colors.background,
							color: theme.colors.textSecondary,
						}}
						className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
					>
						{platform.icon}
					</div>
					<div>
						<p
							style={{ color: theme.colors.textPrimary }}
							className="text-[#2C2417] font-medium text-sm leading-tight"
						>
							{session.client_name}
						</p>
					</div>
				</div>
				<div style={{ opacity: isCurrent ? 1 : 0 }}>
					<span
						className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide"
						style={{ backgroundColor: "#E8F5E9", color: "#3B6D11" }}
					>
						<span className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] inline-block" />
						My Device
					</span>
				</div>
			</div>

			{/* Right: checkbox in edit mode */}
			{isEditMode && !isCurrent && (
				<motion.div
					initial={{ scale: 0.6, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					style={{
						backgroundColor: isSelected ? theme.colors.primaryBrand : "transparent",
						borderColor: isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary,
					}}
					className={[
						"w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-200 shrink-0",
					].join(" ")}
				>
					{isSelected && (
						<motion.svg
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							viewBox="0 0 12 10"
							fill="none"
							className="w-3 h-3"
						>
							<path
								d="M1 5l3.5 3.5L11 1"
								stroke="white"
								strokeWidth={2}
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</motion.svg>
					)}
				</motion.div>
			)}
		</motion.div>
	);
}

export default function ActiveSessions() {
	const [sessions, setSessions] = useState([]);
	const [currentSessionId, setCurrentSessionId] = useState(null);
	const [selectedSessions, setSelectedSessions] = useState([]);
	const [isEditMode, setIsEditMode] = useState(false);
	const [loading, setLoading] = useState(true);
	const [removing, setRemoving] = useState(false);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const { theme } = useTheme();

	const getSessions = async () => {
		setLoading(true);
		try {
			const [storedSessionId, payload] = await Promise.all([
				storage.getItem("session_id"),
				createPayload({ url: AUTH_SUB_URL.ALL_SESSIONS, method: "get" }),
			]);

			setCurrentSessionId(storedSessionId);

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status < 300) {
				setSessions(response.data?.sessions ?? []);
			}
		} catch (err) {
			saveConsole("Failed to fetch sessions:", err);
		} finally {
			setLoading(false);
		}
	};

	// Simulate fetch
	useEffect(() => {
		getSessions();
	}, []);

	const groupedSessions = sessions.reduce((acc, session) => {
		const flag = session.platform_flag ?? "Others";
		if (!acc[flag]) acc[flag] = [];
		acc[flag].push(session);
		return acc;
	}, {});

	const removableSessions = sessions.filter((s) => s._id !== currentSessionId);
	const isSelected = (id) => selectedSessions.some((s) => s._id === id);

	const handleToggle = (session) => {
		if (session._id === currentSessionId) return;
		setSelectedSessions((prev) =>
			isSelected(session._id)
				? prev.filter((s) => s._id !== session._id)
				: [...prev, { _id: session._id, socket_id: session.socket_id }],
		);
	};

	const handleSelectAll = () => {
		if (selectedSessions.length === removableSessions.length) {
			setSelectedSessions([]);
		} else {
			setSelectedSessions(removableSessions.map((s) => ({ _id: s._id, socket_id: s.socket_id })));
		}
	};

	const handleEditToggle = () => {
		setSelectedSessions([]);
		setIsEditMode((prev) => !prev);
	};

	const handleRevokeAll = () => {
		setSelectedSessions(removableSessions.map((s) => ({ _id: s._id, socket_id: s.socket_id })));
		setShowConfirmation(true);
	};

	const handleRemove = async () => {
		if (selectedSessions.length === 0) return;
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.REMOVE_SESSION,
				method: "post",
				data: { sessions: selectedSessions },
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status < 300) {
				toastShow("Session(s) removed successfully", "success");
				const removedIds = selectedSessions.map((s) => s._id);
				setSessions((prev) => prev.filter((s) => !removedIds.includes(s._id)));
				setSelectedSessions([]);
				setIsEditMode(false);
			}
		} catch (err) {
			saveConsole("Failed to remove sessions:", err);
		} finally {
			setShowConfirmation(false);
		}
	};

	const confirmRemoval = async () => {
		setRemoving(true);
		await new Promise((r) => setTimeout(r, 900)); // simulate API
		const removedIds = selectedSessions.map((s) => s._id);
		setSessions((prev) => prev.filter((s) => !removedIds.includes(s._id)));
		setSelectedSessions([]);
		setIsEditMode(false);
		setShowConfirmation(false);
		setRemoving(false);
		handleRemove();
	};

	const cancelRemoval = () => {
		setShowConfirmation(false);
	};

	const allSelected =
		selectedSessions.length === removableSessions.length && removableSessions.length > 0;

	return (
		<>
			<div style={{ background: theme.colors.background }} className="h-full ">
				{/* ── Header ── */}
				<div className="top-0 z-30  ">
					<div className="w-full  flex items-center justify-between ">
						<div>
							<h1
								className=" font-semibold text-md"
								style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
							>
								Active Sessions
							</h1>
							<p style={{ color: theme.colors.textSecondary }} className=" text-xs mt-0.5">
								Manage devices where your account is currently logged in
							</p>
						</div>
						<div className="flex items-center gap-2">
							{/* Revoke All */}
							{!isEditMode && removableSessions.length > 0 && (
								<motion.button
									initial={{ opacity: 0, x: 10 }}
									animate={{ opacity: 1, x: 0 }}
									onClick={handleRevokeAll}
									className="px-4 py-2 rounded-full  border border-[#C9343A]/40 text-[#C9343A] text-sm font-medium  transition-colors cursor-pointer"
								>
									Revoke All
								</motion.button>
							)}
							{/* Edit / Cancel */}
							<motion.button
								onClick={() => {
									if (isEditMode) {
										if (selectedSessions.length > 0) {
											setShowConfirmation(true);
										} else {
											handleEditToggle();
										}
									} else {
										handleEditToggle();
									}
								}}
								whileTap={{ scale: 0.97 }}
								style={{
									backgroundColor: selectedSessions.length > 0 ? "#C9343A" : theme.colors.primaryBrand,
									color: theme.colors.textButton,
								}}
								className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
							>
								{isEditMode ? (
									selectedSessions.length > 0 ? (
										// ✅ Delete button when items selected
										<>
											<svg
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth={2}
												className="w-3.5 h-3.5"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
												/>
											</svg>
											Remove {selectedSessions.length}
										</>
									) : (
										// ✅ Cancel button when no items selected
										<>
											<svg
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth={2}
												className="w-3.5 h-3.5"
											>
												<path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
											</svg>
											Cancel
										</>
									)
								) : (
									// ✅ Edit button when not in edit mode
									<>
										<svg
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth={2}
											className="w-3.5 h-3.5"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
											/>
										</svg>
										Edit
									</>
								)}
							</motion.button>
						</div>
					</div>

					{/* Select all bar (edit mode) */}
					<AnimatePresence>
						{isEditMode && (
							<motion.div
								initial={{ height: 0, opacity: 0 }}
								animate={{ height: "auto", opacity: 1 }}
								exit={{ height: 0, opacity: 0 }}
								className="overflow-hidden"
							>
								<div className="w-full py-2.5 flex items-center justify-between ">
									<span style={{ color: theme.colors.primaryBrand }} className=" text-sm">
										{selectedSessions.length > 0 ? (
											<>
												<span className=" font-semibold">{selectedSessions.length}</span> selected
											</>
										) : (
											"Select sessions to remove"
										)}
									</span>
									<button
										{...elementProps("Activesessions_SelectAll_Button")}
										onClick={handleSelectAll}
										style={{ color: theme.colors.primaryBrand }}
										className=" text-sm font-semibold hover:text-[#BA9A6E] transition-colors cursor-pointer"
									>
										{allSelected ? "Deselect All" : "Select All"}
									</button>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>

				{/* ── Content ── */}
				<div className=" w-full  py-8">
					{loading ? (
						<div className="flex flex-col items-center justify-center py-24 gap-4">
							<div className="w-10 h-10 rounded-full border-2 border-[#C9A97E] border-t-transparent animate-spin" />
							<p className="text-[#9A8E82] text-sm">Loading sessions…</p>
						</div>
					) : sessions.length === 0 ? (
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							className="flex flex-col items-center justify-center py-24 gap-3"
						>
							<div className="w-14 h-14 rounded-2xl bg-[#EDE8E0] flex items-center justify-center text-[#9A8E82]">
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth={1.5}
									className="w-7 h-7"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
									/>
								</svg>
							</div>
							<p className="text-[#2C2417] font-medium">No active sessions found</p>
							<p className="text-[#9A8E82] text-sm">You're not logged in anywhere else.</p>
						</motion.div>
					) : (
						<div className="grid grid-cols-1 xl:grid-cols-3 gap-x-6 gap-y-8">
							{Object.entries(groupedSessions).map(([flag, group]) => {
								const platform = PLATFORM_MAP[flag] ?? PLATFORM_MAP.Others;
								return (
									<motion.div key={flag} layout className="space-y-3">
										{/* Section header */}
										<div className="flex items-center gap-2 mb-2">
											<span
												style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}
												className="block  font-semibold tracking-widest uppercase "
											>
												{platform.label}
											</span>
											<div className="flex-1 h-px" style={{ background: theme.colors.divider1 }} />
											<span
												className=" font-semibold px-2 py-0.5 rounded-full"
												style={{
													color: theme.colors.textSecondary,
													border: `1px solid ${theme.colors.divider1}`,
													fontSize: FONT.SMALL,
													backgroundColor: theme.colors.card1,
												}}
											>
												{group.length}
											</span>
										</div>

										{/* Cards */}
										<AnimatePresence mode="popLayout">
											{group.map((session, i) => (
												<SessionCard
													key={session._id}
													session={session}
													isCurrent={session._id === currentSessionId}
													isEditMode={isEditMode}
													isSelected={isSelected(session._id)}
													onToggle={handleToggle}
													index={i}
													theme={theme}
												/>
											))}
										</AnimatePresence>
									</motion.div>
								);
							})}
						</div>
					)}
				</div>

				<ConfirmModal
					visible={showConfirmation}
					count={selectedSessions.length}
					onConfirm={confirmRemoval}
					onCancel={cancelRemoval}
					loading={removing}
					theme={theme}
				/>
			</div>
		</>
	);
}
