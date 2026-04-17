/**
 * App Component
 * Main application wrapper with routing
 */

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { storage, socketioIntialize_Func } from "@packages/shared";
import { clearProfileInfo } from "@packages/shared";
import RouterStack from "./routes/RouterStack";
import { saveConsole, appEventEmitter } from "@packages/shared";
import GlobalCustomDialog from "./components/PopUpComponent/popupComponent.jsx";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
// LoadingFallback.jsx
export function LoadingFallback() {
	return (
		<div
			style={{
				minHeight: "100vh",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: "20px",
				background: "var(--color-background-primary, #fff)",
			}}
		>
			<div
				style={{
					width: 52,
					height: 52,
					borderRadius: "50%",
					border: "2px solid #e5e5e5",
					borderTopColor: "#111",
					animation: "spin 0.9s linear infinite",
				}}
			/>
			<div style={{ textAlign: "center" }}>
				<p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>Getting things ready</p>
				<p style={{ fontSize: 13, color: "#888" }}>Loading your workspace…</p>
			</div>
			<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
		</div>
	);
}

// ErrorFallback.jsx
export function ErrorFallback() {
	return (
		<div
			style={{
				minHeight: "100vh",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: "16px",
				padding: "2rem",
				textAlign: "center",
				background: "var(--color-background-primary, #fff)",
			}}
		>
			<div
				style={{
					width: 52,
					height: 52,
					borderRadius: "50%",
					background: "#fff1f1",
					border: "0.5px solid #fca5a5",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<svg
					width="22"
					height="22"
					viewBox="0 0 24 24"
					fill="none"
					stroke="#dc2626"
					strokeWidth="1.8"
					strokeLinecap="round"
				>
					<circle cx="12" cy="12" r="9" />
					<line x1="12" y1="8" x2="12" y2="12" />
					<circle cx="12" cy="16" r="0.6" fill="#dc2626" />
				</svg>
			</div>
			<div>
				<h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>Something went wrong</h2>
				<p style={{ fontSize: 13, color: "#666", maxWidth: 280, lineHeight: 1.6 }}>
					The app ran into an unexpected error. Try refreshing, or go back to login.
				</p>
			</div>
			<div style={{ display: "flex", gap: 10 }}>
				<button
					onClick={() => window.location.reload()}
					style={{
						fontSize: 13,
						fontWeight: 500,
						padding: "8px 18px",
						borderRadius: 8,
						border: "0.5px solid #ddd",
						background: "#fff",
						cursor: "pointer",
					}}
				>
					Refresh page
				</button>
				<a
					href="/login"
					style={{
						fontSize: 13,
						padding: "8px 18px",
						color: "#888",
						textDecoration: "none",
						display: "inline-flex",
						alignItems: "center",
					}}
				>
					Go to login
				</a>
			</div>
		</div>
	);
}

function App() {
	const dispatch = useDispatch();

	useEffect(() => {
		try {
			socketioIntialize_Func();
		} catch (e) {
			saveConsole("Error initializing socket connection", String(e?.message || e), "", "");
		}

		const clearAuth = async () => {
			await storage.multiRemove(["userToken", "session_id", "user_id", "socket_id"]);
			dispatch(clearProfileInfo());
		};

		const handleMultiSessionTermination = async (data) => {
			await clearAuth();
			const message = data?.message || "Your session has been terminated.";
			// Use non-blocking notification instead of window.alert
			saveConsole("SESSION_TERMINATED", message, "", "");
			window.location.href = "/login";
		};

		const handleForceLogout = async () => {
			await clearAuth();
			window.location.href = "/login";
		};

		appEventEmitter.on("multi_session_termination", handleMultiSessionTermination);
		appEventEmitter.on("force_logout", handleForceLogout);

		return () => {
			appEventEmitter.off("multi_session_termination", handleMultiSessionTermination);
			appEventEmitter.off("force_logout", handleForceLogout);
		};
	}, [dispatch]);

	return (
		<ErrorBoundary fallback={<ErrorFallback />}>
			<Suspense fallback={<LoadingFallback />}>
				<RouterStack />
				<GlobalCustomDialog />
			</Suspense>
		</ErrorBoundary>
	);
}

export default App;
