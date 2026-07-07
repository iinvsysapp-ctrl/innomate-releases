/**
 * App Component
 * Main application wrapper with routing
 */

import { Suspense, useEffect, useState } from "react";
import CONFIG from "./constant";
import {
	storage,
	socketioIntialize_Func,
	saveConsole,
	appEventEmitter,
	elementProps,
} from "@packages/shared";
import RouterStack from "./routes/RouterStack";
import EventEmitter from "./InstantSocket/eventEmitterStore";
import { ErrorBoundary } from "react-error-boundary";
import ConfirmationModal from "./components/common/ConformationModel.jsx";
import { useTheme } from "@innomate/theme";
import GlobalCustomDialog from "@packages/shared/src/commonService/commonDialogService/DialogBox/popUpConfiguration.jsx";
// import GlobalCustomDialog from "@packages/shared/src/commonService/commonDialogService/DialogBox/popUpConfiguration.jsx";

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
					{...elementProps("App_Button")}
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
					href="#/"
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
	const { theme } = useTheme();
	const [sessionChecked, setSessionChecked] = useState(false);
	const [sessionMessage, setSessionMessage] = useState("");

	const resetApp = () => {
		if (typeof window !== "undefined" && window.electronAPI?.isElectron) {
			window.location.replace("#/");
		}
		window.location.reload();
	};

	useEffect(() => {
		try {
			socketioIntialize_Func();
		} catch (e) {
			saveConsole("Error initializing socket connection", String(e?.message || e), "", "");
		}

		const clearSessionAndResetApp = async (alertMessage) => {
			await storage.multiRemove([
				"userToken",
				"user_token",
				"session_id",
				"user_id",
				"socket_id",
				"SCREEN_SHARED",
			]);
			setSessionMessage(alertMessage);
			setSessionChecked(true);
		};

		// Listen for multi-session termination event to force logout
		const handleMultiSessionTermination = async (data) => {
			console.log("Multi-session termination triggered, logging out...", data);

			const message = data?.message || "Your session has been terminated.";
			await clearSessionAndResetApp(`Session Terminated\n${message}`);
		};

		const handleForceLogout = async () => {
			await clearSessionAndResetApp("Session expired. Please log in again.");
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
				{sessionChecked && (
					<div className="fixed inset-0 z-99999">
						<ConfirmationModal
							visible={sessionChecked}
							title="Session Expired"
							message={sessionMessage || "Session expired. Please log in again."}
							button1="OK"
							button2={null}
							onConfirm={resetApp}
							onCancel={resetApp}
							theme={theme}
						/>
					</div>
				)}
				<GlobalCustomDialog />
			</Suspense>
		</ErrorBoundary>
	);
}

export default App;
