import { useEffect, useState } from "react";
import { decodeSetupLink } from "@packages/shared";

const ANDROID_PACKAGE = "com.iinvsys.caazasmart";
const ANDROID_SCHEME = "caazasmart";
const IOS_SCHEME = "innomate";
const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;
const APP_STORE_URL = "https://apps.apple.com/app/id6748644192";

const getPlatform = () => {
	const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
	if (/android/i.test(ua)) return "android";
	if (/iphone|ipad|ipod/i.test(ua)) return "ios";
	return "desktop";
};

const SKY = "#0ea5e9";
const GREEN = "#22c55e";
const AMBER = "#f59e0b";
const RED = "#ef4444";
const ringStyle = (color, delay = 0) => ({
	transformBox: "fill-box",
	transformOrigin: "center",
	animation: `innomate-ring 1.8s ease-out ${delay}s infinite`,
});

const OpeningArt = () => (
	<svg width="128" height="128" viewBox="0 0 128 128" fill="none" aria-hidden="true">
		<circle cx="64" cy="64" r="30" stroke={SKY} strokeWidth="2" style={ringStyle(SKY, 0)} />
		<circle cx="64" cy="64" r="30" stroke={SKY} strokeWidth="2" style={ringStyle(SKY, 0.9)} />
		<g style={{ animation: "innomate-float 2.6s ease-in-out infinite" }}>
			<rect
				x="48"
				y="38"
				width="32"
				height="54"
				rx="7"
				fill={SKY}
				fillOpacity="0.12"
				stroke={SKY}
				strokeWidth="2.5"
			/>
			<rect x="58" y="84" width="12" height="3" rx="1.5" fill={SKY} />
			<circle
				cx="64"
				cy="58"
				r="3.5"
				fill={SKY}
				style={{ animation: "innomate-travel 1.4s ease-in-out 0s infinite" }}
			/>
			<circle
				cx="64"
				cy="58"
				r="3.5"
				fill={SKY}
				style={{ animation: "innomate-travel 1.4s ease-in-out 0.45s infinite" }}
			/>
			<circle
				cx="64"
				cy="58"
				r="3.5"
				fill={SKY}
				style={{ animation: "innomate-travel 1.4s ease-in-out 0.9s infinite" }}
			/>
		</g>
	</svg>
);

const DoneArt = () => (
	<svg width="128" height="128" viewBox="0 0 128 128" fill="none" aria-hidden="true">
		<circle cx="64" cy="64" r="30" fill={GREEN} fillOpacity="0.18" style={ringStyle(GREEN, 0)} />
		<g
			style={{
				transformBox: "fill-box",
				transformOrigin: "center",
				animation: "innomate-pop 0.5s ease-out",
			}}
		>
			<circle cx="64" cy="64" r="28" fill={GREEN} />
			<path
				d="M50 64 l9 9 l19 -20"
				fill="none"
				stroke="#fff"
				strokeWidth="5"
				strokeLinecap="round"
				strokeLinejoin="round"
				strokeDasharray="48"
				strokeDashoffset="48"
				style={{ animation: "innomate-draw 0.5s ease-out 0.35s forwards" }}
			/>
		</g>
	</svg>
);

const DownloadArt = () => (
	<svg width="128" height="128" viewBox="0 0 128 128" fill="none" aria-hidden="true">
		<rect
			x="44"
			y="40"
			width="40"
			height="56"
			rx="7"
			fill={AMBER}
			fillOpacity="0.12"
			stroke={AMBER}
			strokeWidth="2.5"
		/>
		<rect x="56" y="88" width="16" height="3" rx="1.5" fill={AMBER} />
		<g style={{ animation: "innomate-bounce 1.2s ease-in-out infinite" }}>
			<path d="M64 48 v20" stroke={AMBER} strokeWidth="5" strokeLinecap="round" />
			<path
				d="M54 60 l10 10 l10 -10"
				fill="none"
				stroke={AMBER}
				strokeWidth="5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</g>
	</svg>
);

const DesktopArt = () => (
	<svg width="150" height="128" viewBox="0 0 150 128" fill="none" aria-hidden="true">
		<rect
			x="14"
			y="40"
			width="52"
			height="36"
			rx="5"
			fill={AMBER}
			fillOpacity="0.12"
			stroke={AMBER}
			strokeWidth="2.5"
		/>
		<path d="M32 84 h16 M40 76 v8" stroke={AMBER} strokeWidth="2.5" strokeLinecap="round" />
		<path
			d="M70 58 h18"
			stroke={AMBER}
			strokeWidth="3"
			strokeLinecap="round"
			strokeDasharray="3 6"
			style={{ animation: "innomate-dash 1s linear infinite" }}
		/>
		<path
			d="M86 52 l8 6 l-8 6"
			fill="none"
			stroke={AMBER}
			strokeWidth="3"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<g style={{ animation: "innomate-float 2s ease-in-out infinite" }}>
			<rect
				x="104"
				y="42"
				width="30"
				height="48"
				rx="6"
				fill={AMBER}
				fillOpacity="0.18"
				stroke={AMBER}
				strokeWidth="2.5"
			/>
			<circle cx="119" cy="83" r="2.2" fill={AMBER} />
		</g>
	</svg>
);

const InvalidArt = () => (
	<svg
		width="128"
		height="128"
		viewBox="0 0 128 128"
		fill="none"
		aria-hidden="true"
		style={{ animation: "innomate-shake 1.6s ease-in-out infinite" }}
	>
		<path
			d="M64 34 L94 86 H34 Z"
			fill={RED}
			fillOpacity="0.15"
			stroke={RED}
			strokeWidth="3.5"
			strokeLinejoin="round"
		/>
		<path d="M64 52 v16" stroke={RED} strokeWidth="5.5" strokeLinecap="round" />
		<circle cx="64" cy="77" r="3.2" fill={RED} />
	</svg>
);

// --- Deep-link helpers -------------------------------------------------------

/** Read the encrypted setup token from the current URL (?config=…). */
const readSetupToken = () => new URLSearchParams(window.location.search).get("config");

/**
 * Build the URL that hands the token to the native app.
 * Android → intent:// URL (opens the app, or Play Store via browser_fallback_url).
 * iOS     → custom-scheme URL (opens the app; store fallback handled by the timer).
 */
const buildAppDeepLink = (platform, token) => {
	const encoded = encodeURIComponent(token);
	if (platform === "android") {
		const fallback = encodeURIComponent(PLAY_STORE_URL);
		return (
			`intent://setup?config=${encoded}` +
			`#Intent;scheme=${ANDROID_SCHEME};package=${ANDROID_PACKAGE};` +
			`S.browser_fallback_url=${fallback};end`
		);
	}
	return `${IOS_SCHEME}://setup?config=${encoded}`;
};

const getStoreUrl = (platform) => (platform === "ios" ? APP_STORE_URL : PLAY_STORE_URL);

/**
 * Try to open the native app; if the tab never loses focus within the timeout,
 * assume the app isn't installed and send the user to the store.
 * Returns a cleanup function for the effect.
 */
const launchAppWithStoreFallback = (platform, token, { onOpened, processFaild }) => {
	let appOpened = false;

	const handleVisibility = () => {
		if (document.hidden) {
			appOpened = true;
			onOpened();
		}
	};
	document.addEventListener("visibilitychange", handleVisibility);

	window.location.href = buildAppDeepLink(platform, token);

	const timer = setTimeout(() => {
		if (appOpened) return;
		processFaild();
		window.location.href = getStoreUrl(platform);
	}, 2000);

	return () => {
		clearTimeout(timer);
		document.removeEventListener("visibilitychange", handleVisibility);
	};
};

/** Validate the token; returns true when it decodes, false otherwise. */
const isValidSetupToken = (token) => {
	try {
		decodeSetupLink(token);
		return true;
	} catch (e) {
		console.error("Invalid setup link", e);
		return false;
	}
};

// --- Component ---------------------------------------------------------------

export default function SetupRedirect() {
	const [status, setStatus] = useState("");

	useEffect(() => {
		const token = readSetupToken();
		if (!token || !isValidSetupToken(token)) {
			setStatus("invalid");
			return;
		}

		const platform = getPlatform();
		if (platform === "desktop") {
			setStatus("desktop");
			return;
		}

		setStatus("opening");
		return launchAppWithStoreFallback(platform, token, {
			onOpened: () => setStatus("done"),
			processFaild: () => setStatus("processfaild"),
		});
	}, []);

	return (
		<div style={styles.page}>
			<div key={status} style={styles.card}>
				<h1 style={styles.brand}>Innomate</h1>
				<div style={styles.art}>{renderArt(status)}</div>
				{renderText(status)}
			</div>
		</div>
	);
}

function renderArt(status) {
	switch (status) {
		case "opening":
			return <OpeningArt />;
		case "done":
			return <DoneArt />;
		case "processfaild":
			return <DownloadArt />;
		case "desktop":
			return <DesktopArt />;
		default:
			return <InvalidArt />;
	}
}

function renderText(status) {
	switch (status) {
		case "opening":
			return (
				<>
					<p style={styles.title}>Opening the Innomate app…</p>
					<p style={styles.sub}>Hang on while we send your server setup to the app.</p>
					<p style={styles.note}>
						Please don’t close this page, switch Tab, or press back icon until this Process
						completes.
					</p>
				</>
			);
		case "done":
			return (
				<>
					<p style={styles.title}>Server setup done</p>
					<p style={styles.sub}>
						Your Innomate app received the configuration. You can return to the app to continue.
					</p>
				</>
			);
		case "processfaild":
			return (
				<>
					<p style={styles.title}>Couldn’t open the Innomate app</p>
					<p style={styles.sub}>
						This can happen if the app isn’t installed yet, or if it didn’t open automatically. We’re
						taking you to the store now —{" "}
						<b>after installing (or updating) the app, please open this setup link again</b> to
						finish the server setup.
					</p>
				</>
			);
		case "desktop":
			return (
				<>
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
		borderRadius: 20,
		padding: "36px 24px",
		textAlign: "center",
		boxShadow: "0 10px 40px rgba(0,0,0,0.25)",
		animation: "innomate-fadeup 0.45s ease-out",
	},
	brand: { margin: 0, marginBottom: 8, fontSize: 22, fontWeight: 700, color: "#0ea5e9" },
	art: { height: 128, display: "flex", alignItems: "center", justifyContent: "center" },
	title: { margin: "12px 0 8px", fontSize: 18, fontWeight: 600, color: "#0f172a" },
	sub: { margin: 0, fontSize: 14, lineHeight: 1.5, color: "#475569" },
	note: {
		margin: "14px 0 0",
		fontSize: 12.5,
		lineHeight: 1.5,
		color: "#92400e",
		background: "#fffbeb",
		border: "1px solid #fde68a",
		borderRadius: 10,
		padding: "8px 12px",
	},
};

// Inject keyframes once (inline styles can't declare @keyframes).
if (typeof document !== "undefined" && !document.getElementById("innomate-setup-kf")) {
	const el = document.createElement("style");
	el.id = "innomate-setup-kf";
	el.textContent = `
		@keyframes innomate-spin{to{transform:rotate(360deg)}}
		@keyframes innomate-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
		@keyframes innomate-ring{0%{transform:scale(.55);opacity:.7}100%{transform:scale(1.7);opacity:0}}
		@keyframes innomate-pop{0%{transform:scale(0)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
		@keyframes innomate-draw{to{stroke-dashoffset:0}}
		@keyframes innomate-bounce{0%,100%{transform:translateY(-4px)}50%{transform:translateY(5px)}}
		@keyframes innomate-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
		@keyframes innomate-travel{0%{transform:translateY(-16px);opacity:0}30%{opacity:1}100%{transform:translateY(16px);opacity:0}}
		@keyframes innomate-dash{to{stroke-dashoffset:-18}}
		@keyframes innomate-fadeup{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
	`;
	document.head.appendChild(el);
}
