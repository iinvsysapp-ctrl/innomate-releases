import { useState, useEffect } from "react";
import { motion, AnimatePresence, color } from "framer-motion";
import theme, { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { apiService, saveConsole, storage } from "@packages/shared";

// ── Platform config ────────────────────────────────────────────────────────────
const PLATFORM_MAP = {
    Mobile: {
        label: "Mobile devices",
        Icon: () => (
            <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
            >
                <rect x="7" y="2" width="10" height="20" rx="2" />
                <circle cx="12" cy="18" r="1" fill="currentColor" stroke="none" />
            </svg>
        ),
    },
    web: {
        label: "Browser sessions",
        Icon: () => (
            <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
            >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10A15.3 15.3 0 0 1 12 2z" />
            </svg>
        ),
    },
    desktop: {
        label: "Desktop devices",
        Icon: () => (
            <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
            >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
            </svg>
        ),
    },
    Others: {
        label: "Other devices",
        Icon: () => (
            <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
            >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
            </svg>
        ),
    },
};

// ── Framer variants ────────────────────────────────────────────────────────────
const pageVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 14, scale: 0.98 },
    visible: (i) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { delay: i * 0.055, duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    }),
    exit: { opacity: 0, x: -20, transition: { duration: 0.22 } },
};

const footerVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 28 } },
    exit: { opacity: 0, y: 40, transition: { duration: 0.2 } },
};

// ── Confirm Modal ──────────────────────────────────────────────────────────────
function ConfirmModal({ count, onConfirm, onCancel, theme }) {
    return (
        <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <motion.div
                className="w-full max-w-sm rounded-2xl  p-6 shadow-2xl"
                initial={{ scale: 0.88, y: 20 }}
                animate={{ scale: 1, y: 0, transition: { type: "spring", stiffness: 320, damping: 26 } }}
                exit={{ scale: 0.9, opacity: 0 }}
                style={{ backgroundColor: theme.colors.card1 }}
            >
                <div className="flex items-center gap-3 mb-3">
                    <span className="p-2 rounded-full bg-rose-500/15 text-rose-400">
                        <svg
                            className="w-4 h-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                        </svg>
                    </span>
                    <h3 className="font-bold text-white" style={{ color: theme.colors.textPrimary }}>
                        Remove session{count > 1 ? "s" : ""}
                    </h3>
                </div>
                <p
                    className="text-slate-400 text-sm leading-relaxed mb-5"
                    style={{ color: theme.colors.textSecondary }}
                >
                    Are you sure you want to remove {count} selected session{count > 1 ? "s" : ""}? This will
                    log you out from those devices.
                </p>
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl   text-sm font-medium hover:bg-white/5 transition-colors"
                        style={{
                            color: theme.colors.textSecondary,
                            borderWidth: 1,
                            borderColor: theme.colors.textSecondary,
                        }}
                    >
                        Cancel
                    </button>
                    <motion.button
                        onClick={onConfirm}
                        whileTap={{ scale: 0.95 }}
                        className="flex-1 py-2.5 rounded-xl  text-white text-sm font-semibold transition-colors"
                        style={{ backgroundColor: theme.colors.primaryBrand }}
                    >
                        Yes, remove
                    </motion.button>
                </div>
            </motion.div>
        </motion.div>
    );
}

// ── Checkbox ───────────────────────────────────────────────────────────────────
function Checkbox({ checked, theme }) {
    return (
        <motion.div
            className="w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0"
            animate={{
                backgroundColor: checked ? theme.colors.primaryBrand : "transparent",
                borderColor: checked ? theme.colors.primaryBrand : theme.colors.textSecondary,
            }}
            transition={{ duration: 0.15 }}
        >
            <AnimatePresence>
                {checked && (
                    <motion.svg
                        className="w-3 h-3 text-white"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.12 }}
                    >
                        <path d="M2 6l3 3 5-5" />
                    </motion.svg>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// ── Session Card ───────────────────────────────────────────────────────────────
function SessionCard({ session, isCurrent, isEditMode, isSelected, onToggle, index, theme }) {
    const platform = PLATFORM_MAP[session.platform_flag ?? "Others"];
    const { Icon } = platform;
    const clickable = isEditMode && !isCurrent;

    return (
        <motion.div
            custom={index}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            layout
            style={{ backgroundColor: theme.colors.card1 }}
            className={`flex items-center justify-between px-4 py-3 rounded-4xl  transition-colors duration-150
        ${isCurrent && isEditMode ? "opacity-50" : ""}  ${clickable ? "cursor-pointer hover:bg-white/[0.07]" : "cursor-default"}
      `}
            onClick={() => clickable && onToggle(session)}
        >
            {/* Left */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <span style={{ color: theme.colors.textPrimary }}>
                    <Icon />
                </span>
                <div className="flex items-center gap-2 min-w-0">
                    <span
                        className=" font-medium text-white truncate"
                        style={{ color: theme.colors.textPrimary }}
                    >
                        {session.client_name}
                    </span>
                    {isCurrent && (
                        <motion.span
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex-shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full "
                            style={{ backgroundColor: theme.colors.greenLight, color: theme.colors.green }}
                        >
                            This device
                        </motion.span>
                    )}
                </div>
            </div>

            {/* Right: checkbox in edit mode */}
            {isEditMode && !isCurrent && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    className="ml-3"
                >
                    <Checkbox checked={isSelected} theme={theme} />
                </motion.div>
            )}
        </motion.div>
    );
}

// ── Main ───────────────────────────────────────────────────────────────────────
export default function ActivesessionMobile({ onBack }) {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedSessions, setSelectedSessions] = useState([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [currentSessionId, setCurrentSessionId] = useState(null);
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

    // Group by platform
    const grouped = sessions.reduce((acc, s) => {
        const key = s.platform_flag ?? "Others";
        if (!acc[key]) acc[key] = [];
        acc[key].push(s);
        return acc;
    }, {});

    const removable = sessions.filter((s) => s._id !== currentSessionId);
    const isSelected = (id) => selectedSessions.some((s) => s._id === id);
    const allSelected = selectedSessions.length === removable.length && removable.length > 0;

    const handleToggle = (session) => {
        if (session._id === currentSessionId) return;
        setSelectedSessions((prev) =>
            isSelected(session._id)
                ? prev.filter((s) => s._id !== session._id)
                : [...prev, { _id: session._id, socket_id: session.socket_id }],
        );
    };

    const handleSelectAll = () => {
        setSelectedSessions(
            allSelected ? [] : removable.map((s) => ({ _id: s._id, socket_id: s.socket_id })),
        );
    };

    const handleEditToggle = () => {
        setSelectedSessions([]);
        setIsEditMode((prev) => !prev);
    };

    const handleConfirmRemove = async () => {
        try {
            const payload = await createPayload({
                url: AUTH_SUB_URL.REMOVE_SESSION,
                method: "post",
                data: { sessions: selectedSessions },
            });

            const response = await apiService(payload);
            if (response?.status >= 200 && response?.status < 300) {
                const removedIds = selectedSessions.map((s) => s._id);
                setSessions((prev) => prev.filter((s) => !removedIds.includes(s._id)));
                setSelectedSessions([]);
                setIsEditMode(false);
            }
        } catch (err) {
            saveConsole("Failed to remove sessions:", err);
        } finally {
            setShowConfirm(false);
            // setRemoving(false);
        }
    };

    // ── Loader ────────────────────────────────────────────────────────────────
    // if (loading) {
    // 	return (
    // 		<div
    // 			className="min-h-screen flex flex-col items-center justify-center"
    // 			style={{ background: "#0d0b17" }}
    // 		>
    // 			<style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');`}</style>
    // 			<div className="flex gap-1.5">
    // 				{[0, 1, 2].map((i) => (
    // 					<motion.div
    // 						key={i}
    // 						className="w-2 h-2 rounded-full bg-violet-500"
    // 						animate={{ y: [0, -8, 0], opacity: [0.5, 1, 0.5] }}
    // 						transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
    // 					/>
    // 				))}
    // 			</div>
    // 			<p className="text-slate-500 text-sm mt-4" style={{ fontFamily: "'DM Sans', sans-serif" }}>
    // 				Loading sessions…
    // 			</p>
    // 		</div>
    // 	);
    // }

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <>
            {/* Confirm modal */}
            <AnimatePresence>
                {showConfirm && (
                    <ConfirmModal
                        count={selectedSessions.length}
                        onConfirm={handleConfirmRemove}
                        onCancel={() => setShowConfirm(false)}
                        theme={theme}
                    />
                )}
            </AnimatePresence>

            <div className="relative min-h-screen" style={{ background: theme.colors.background }}>
                {/* Ambient */}

                <motion.div
                    variants={pageVariants}
                    initial="hidden"
                    animate="visible"
                    className="relative z-10 w-full max-w-md mx-auto px-5  pb-32 min-h-screen flex flex-col"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-1">
                        <button
                            onClick={onBack}
                            style={{ color: theme.colors.textPrimary }}
                            className=" hover:text-white transition-colors p-1"
                        >
                            <svg
                                className="w-5 h-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path d="M19 12H5M12 5l-7 7 7 7" />
                            </svg>
                        </button>
                        <h1 className="text-lg font-bold text-white" style={{ color: theme.colors.textPrimary }}>
                            Active Sessions
                        </h1>
                        <div className="w-7" />
                    </div>

                    <p
                        className="text-center  text-[13px] mb-8 leading-relaxed"
                        style={{ color: theme.colors.textSecondary }}
                    >
                        Manage devices where your account is currently logged in
                    </p>

                    {/* Select-all bar (edit mode) */}
                    <AnimatePresence>
                        {isEditMode && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="flex items-center justify-between mb-4 overflow-hidden"
                            >
                                <span
                                    className="text-slate-400 text-sm"
                                    style={{ fontFamily: "'DM Sans', sans-serif", color: theme.colors.textSecondary }}
                                >
                                    {selectedSessions.length} selected
                                </span>
                                <button
                                    onClick={handleSelectAll}
                                    className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors"
                                    style={{ fontFamily: "'DM Sans', sans-serif", color: theme.colors.primaryBrand }}
                                >
                                    {allSelected ? "Deselect all" : "Select all"}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Groups */}
                    {sessions.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <p
                                className=" text-sm"
                                style={{ fontFamily: "'DM Sans', sans-serif", color: theme.colors.textSecondary }}
                            >
                                No active sessions found.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6">
                            {Object.entries(grouped).map(([flag, group], groupIndex) => {
                                const { label, Icon } = PLATFORM_MAP[flag] ?? PLATFORM_MAP["Others"];
                                return (
                                    <div key={flag}>
                                        {/* Section header */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                {/* <span style={{ color: theme.colors.textPrimary }} className="t">
													<Icon />
												</span> */}
                                                <span
                                                    className=" uppercase   font-bold  "
                                                    style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
                                                >
                                                    {label}
                                                </span>
                                                <span
                                                    className="  font-medium"
                                                    style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY }}
                                                >
                                                    ({group.length})
                                                </span>
                                            </div>

                                            {/* Edit toggle only on first group */}
                                            {groupIndex === 0 && (
                                                <motion.button
                                                    onClick={handleEditToggle}
                                                    whileTap={{ scale: 0.95 }}
                                                    className={`flex items-center gap-1 text-sm font-medium transition-colors`}
                                                    style={{ fontFamily: "'DM Sans', sans-serif", color: theme.colors.primaryBrand }}
                                                >
                                                    {isEditMode ? (
                                                        <>
                                                            <svg
                                                                className="w-3.5 h-3.5"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth={2}
                                                            >
                                                                <path d="M18 6 6 18M6 6l12 12" />
                                                            </svg>
                                                            Cancel
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg
                                                                className="w-3.5 h-3.5"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                stroke="currentColor"
                                                                strokeWidth={2}
                                                            >
                                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z" />
                                                            </svg>
                                                            Edit
                                                        </>
                                                    )}
                                                </motion.button>
                                            )}
                                        </div>

                                        {/* Session cards */}
                                        <div className="flex flex-col gap-2">
                                            <AnimatePresence mode="popLayout">
                                                {group.map((session, idx) => (
                                                    <SessionCard
                                                        key={session._id}
                                                        session={session}
                                                        index={idx}
                                                        isCurrent={session._id === currentSessionId}
                                                        isEditMode={isEditMode}
                                                        isSelected={isSelected(session._id)}
                                                        onToggle={handleToggle}
                                                        theme={theme}
                                                    />
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </motion.div>

                {/* Sticky footer CTA */}
                <AnimatePresence>
                    {isEditMode && selectedSessions.length > 0 && (
                        <motion.div
                            variants={footerVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="fixed bottom-0 left-0 right-0 z-40 px-5 pb-2 pt-4"
                        >
                            <div className="max-w-md mx-auto">
                                <motion.button
                                    onClick={() => setShowConfirm(true)}
                                    whileHover={{ scale: 1.015 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="w-full py-3.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                                    style={{ fontFamily: "'DM Sans', sans-serif" }}
                                >
                                    <svg
                                        className="w-4 h-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                                    </svg>
                                    Remove {selectedSessions.length} session{selectedSessions.length > 1 ? "s" : ""}
                                </motion.button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </>
    );
}
