import { useEffect, useState, useRef } from "react";
import { elementProps } from "@packages/shared";
/* progress bar is 100 % CSS-driven — no React state needed */
import "./Toast.css";

const SuccessIcon = () => (
	<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
		<circle cx="10" cy="10" r="10" fill="#22C55E" />
		<path
			d="M6 10.5L8.5 13L14 7.5"
			stroke="white"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const ErrorIcon = () => (
	<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
		<circle cx="10" cy="10" r="10" fill="#EF4444" />
		<path d="M7 7L13 13M13 7L7 13" stroke="white" strokeWidth="2" strokeLinecap="round" />
	</svg>
);

const WarningIcon = () => (
	<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
		<path
			d="M10 1.5L19 17.5H1L10 1.5Z"
			fill="#F59E0B"
			stroke="#F59E0B"
			strokeWidth="0.5"
			strokeLinejoin="round"
		/>
		<path d="M10 8V12" stroke="white" strokeWidth="2" strokeLinecap="round" />
		<circle cx="10" cy="14.5" r="1" fill="white" />
	</svg>
);

const CloseIcon = () => (
	<svg width="14" height="14" viewBox="0 0 14 14" fill="none">
		<path
			d="M1 1L13 13M13 1L1 13"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
		/>
	</svg>
);

// ─── Single Toast Item ──────────────────────────────────────

const TOAST_DURATION = 3000;

const ToastItem = ({ id, type, message, onClose }) => {
	const [exiting, setExiting] = useState(false);
	const timerRef = useRef(null);

	// Auto-dismiss after duration
	useEffect(() => {
		timerRef.current = setTimeout(() => {
			handleClose();
		}, TOAST_DURATION);
		return () => clearTimeout(timerRef.current);
	}, []);

	const handleClose = () => {
		clearTimeout(timerRef.current);
		setExiting(true);
		setTimeout(() => onClose(id), 300); // wait for exit animation
	};

	const iconMap = {
		success: <SuccessIcon />,
		error: <ErrorIcon />,
		warning: <WarningIcon />,
	};

	const barColorMap = {
		success: "#22C55E",
		error: "#EF4444",
		warning: "#F59E0B",
	};

	return (
		<div {...elementProps("ToastItem_Container")} className={`toast-item toast-${type} ${exiting ? "toast-exit" : "toast-enter"}`}>
			{/* Left accent border */}
			<div className="toast-accent" style={{ backgroundColor: barColorMap[type] }} />

			<div className="toast-body">
				<div className="toast-icon">{iconMap[type]}</div>
				<span className="toast-message">{message}</span>
				<button {...elementProps("ToastItem_CloseButton")} className="toast-close" onClick={handleClose} aria-label="Close toast">
					<CloseIcon />
				</button>
			</div>

			{/* Bottom progress/loader bar — pure CSS animation, right→left */}
			<div className="toast-progress-track">
				<div
					className={`toast-progress-bar toast-progress-bar--${type}`}
					style={{ animationDuration: `${TOAST_DURATION}ms` }}
				/>
			</div>
		</div>
	);
};

// ─── Toast Container (renders all active toasts) ────────────

const ToastContainer = ({ toasts, removeToast }) => {
	return (
		<div {...elementProps("ToastContainer_Container")} className="toast-container">
			{toasts.map((t) => (
				<ToastItem key={t.id} id={t.id} type={t.type} message={t.message} onClose={removeToast} />
			))}
		</div>
	);
};

export default ToastContainer;
