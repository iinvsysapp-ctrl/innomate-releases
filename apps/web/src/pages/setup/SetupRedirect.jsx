import { useEffect, useState } from "react";
import { decodeSetupLink } from "@packages/shared";

const ANDROID_PACKAGE = "com.iinvsys.caazasmart";
const ANDROID_SCHEME = "caazasmart";
const IOS_SCHEME = "innomate";
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const APP_STORE_URL = "https://apps.apple.com/app/idXXXXXXXXXX";

const getPlatform = () => {
	const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
	if (/android/i.test(ua)) return "android";
	if (/iphone|ipad|ipod/i.test(ua)) return "ios";
	return "desktop";
};

export default function SetupRedirect() {
	// status: validating | opening | done | notinstalled | desktop | invalid
	const [status, setStatus] = useState("validating");

	useEffect(() => {
		const token = new URLSearchParams(window.location.search).get("config");

		if (!token) {
			setStatus("invalid");
			return;
		}
		try {
			decodeSetupLink(token);
		} catch (e) {
			console.error("Invalid setup link", e);
			setStatus("invalid");
			return;
		}

		const platform = getPlatform();

		if (platform === "desktop") {
			setStatus("desktop");
			return;
		}

		setStatus("opening");
		let appOpened = false;
		const onVisibility = () => {
			if (document.hidden) {
				appOpened = true;
				setStatus("done");
			}
		};
		document.addEventListener("visibilitychange", onVisibility);

		const storeUrl = platform === "ios" ? APP_STORE_URL : PLAY_STORE_URL;

		if (platform === "android") {
			const fallback = encodeURIComponent(PLAY_STORE_URL);
			const intentUrl =
				`intent://setup?config=${encodeURIComponent(token)}` +
				`#Intent;scheme=${ANDROID_SCHEME};package=${ANDROID_PACKAGE};` +
				`S.browser_fallback_url=${fallback};end`;
			window.location.href = intentUrl;
		} else {
			window.location.href = `${IOS_SCHEME}://setup?config=${encodeURIComponent(token)}`;
		}

		const timer = setTimeout(() => {
			if (!appOpened) {
				setStatus("notinstalled");
				window.location.href = storeUrl;
			}
		}, 2000);

		return () => {
			clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	return (
		<div style={styles.page}>
			<div style={styles.card}>
				<h1 style={styles.brand}>Innomate</h1>
				{renderStatus(status)}
			</div>
		</div>
	);
}

function renderStatus(status) {
	switch (status) {
		case "validating":
		case "opening":
			return (
				<>
					<div style={styles.spinner} />
					<p style={styles.title}>Opening the Innomate app…</p>
					<p style={styles.sub}>Hang on while we send your server setup to the app.</p>
				</>
			);
		case "done":
			return (
				<>
					<div style={{ ...styles.badge, ...styles.badgeOk }}>✓</div>
					<p style={styles.title}>Server setup done</p>
					<p style={styles.sub}>
						Your Innomate app received the configuration. You can return to the app to continue.
					</p>
				</>
			);
		case "notinstalled":
			return (
				<>
					<div style={{ ...styles.badge, ...styles.badgeWarn }}>↓</div>
					<p style={styles.title}>Innomate isn’t installed</p>
					<p style={styles.sub}>
						We’re taking you to the store to install the app.{" "}
						<b>After installing, please open this setup link again</b> to finish the server setup.
					</p>
				</>
			);
		case "desktop":
			return (
				<>
					<div style={{ ...styles.badge, ...styles.badgeWarn }}>📱</div>
					<p style={styles.title}>Open this link on your phone</p>
					<p style={styles.sub}>
						This setup link configures the Innomate mobile app. Please open it on the Android or iOS
						device where Innomate is installed.
					</p>
				</>
			);
		case "invalid":
		default:
			return (
				<>
					<div style={{ ...styles.badge, ...styles.badgeErr }}>!</div>
					<p style={styles.title}>This setup link is invalid</p>
					<p style={styles.sub}>
						The link may be corrupted or expired. Please request a new setup link.
					</p>
				</>
			);
	}
}

const styles = {
	page: {
		minHeight: "100vh",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		background: "#0f172a",
		padding: 16,
		fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
	},
	card: {
		width: "100%",
		maxWidth: 380,
		background: "#fff",
		borderRadius: 16,
		padding: "32px 24px",
		textAlign: "center",
		boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
	},
	brand: { margin: 0, marginBottom: 24, fontSize: 22, fontWeight: 700, color: "#0ea5e9" },
	title: { margin: "16px 0 8px", fontSize: 18, fontWeight: 600, color: "#0f172a" },
	sub: { margin: 0, fontSize: 14, lineHeight: 1.5, color: "#475569" },
	spinner: {
		width: 40,
		height: 40,
		margin: "0 auto",
		border: "4px solid #e2e8f0",
		borderTopColor: "#0ea5e9",
		borderRadius: "50%",
		animation: "innomate-spin 0.9s linear infinite",
	},
	badge: {
		width: 48,
		height: 48,
		margin: "0 auto",
		borderRadius: "50%",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		fontSize: 24,
		fontWeight: 700,
		color: "#fff",
	},
	badgeOk: { background: "#22c55e" },
	badgeWarn: { background: "#f59e0b" },
	badgeErr: { background: "#ef4444" },
};

// Inject the keyframes once (inline styles can't declare @keyframes).
if (typeof document !== "undefined" && !document.getElementById("innomate-spin-kf")) {
	const el = document.createElement("style");
	el.id = "innomate-spin-kf";
	el.textContent = "@keyframes innomate-spin{to{transform:rotate(360deg)}}";
	document.head.appendChild(el);
}
