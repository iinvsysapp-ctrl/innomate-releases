import React, { useEffect, useState } from "react";
import {
	Modal,
	View,
	Text,
	TouchableOpacity,
	ActivityIndicator,
	StyleSheet,
} from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import hotUpdate from "react-native-ota-hot-update";
import { setServerSetupListener } from "../helper/serverSetupBridge";
import {
	useTheme,
	storage,
	applyAppConfigData,
	buildOnPremiseConfig,
	resolveStoredOnPremiseConfig,
	APP_CONFIG_STORAGE_KEY,
	log,
	useUserSetting,
} from "@packages/shared";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";

// The server host embedded in the built URLs identifies the organisation:
// same host ⇒ same organisation. (VITE_ONPREMISE_* fallback is legacy — only for
// configs saved by older builds.)
const orgKeyOf = (cfg) => {
	const url = cfg?.BASEURL || cfg?.VITE_ONPREMISE_CORE_API_URL || "";
	const m = url.match(/^https?:\/\/([^:/]+)/);
	return m ? m[1] : "";
};

const isSameConfig = (a, b) => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);

const ServerIcon = ({ color }) => (
	<Svg width={34} height={34} viewBox="0 0 24 24" fill="none">
		<Rect x="3" y="4" width="18" height="6" rx="2" stroke={color} strokeWidth="1.8" />
		<Rect x="3" y="14" width="18" height="6" rx="2" stroke={color} strokeWidth="1.8" />
		<Circle cx="7" cy="7" r="1" fill={color} />
		<Circle cx="7" cy="17" r="1" fill={color} />
		<Path d="M11 7h6M11 17h6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
	</Svg>
);

/**
 * In-app confirmation popup shown when a setup link delivers an organisation
 * server payload. Two choices:
 *   • Continue with app default server  → discard, no env change
 *   • Continue with organisation server → build URLs, persist, restart the app
 */
const ServerSetupModal = () => {
	const { theme } = useTheme();
	const c = theme?.colors || {};
	const primary = c.primaryBrand || "#0ea5e9";

	const [visible, setVisible] = useState(false);
	const [payload, setPayload] = useState(null);
	// phase: "ask" | "processing" | "done"
	const [phase, setPhase] = useState("ask");
	const { handleLogoutConfirm } = useUserSetting();

	useEffect(() => {
		let mounted = true;

		// Decide what to do when a setup link arrives, by comparing it against the
		// server config already saved on this device:
		//   • same organisation + identical config → do nothing (no popup, no toast)
		//   • same organisation + changed values   → update silently + toast, restart
		//   • different organisation (or none yet)  → ask via the popup
		const open = async (data) => {
			if (!data || !mounted) return;
			try {
				// We persist the compact raw payload and rebuild the URL set from it,
				// both for the comparison below and when applying.
				const built = buildOnPremiseConfig(data);
				const storedPayload = await storage.getItem(APP_CONFIG_STORAGE_KEY);
				const storedBuilt = resolveStoredOnPremiseConfig(storedPayload);
				const sameOrg =
					!!storedBuilt && !!orgKeyOf(built) && orgKeyOf(built) === orgKeyOf(storedBuilt);

				if (sameOrg && isSameConfig(built, storedBuilt)) {
					return; // same organisation, nothing changed
				}

				if (sameOrg) {
					// Same organisation, some values differ → apply directly + toast.
					await storage.setItem(APP_CONFIG_STORAGE_KEY, data);
					applyAppConfigData(built);
					toastShow("Server configuration updated");
					// Restart so the socket / services pick up the new URLs.
					setTimeout(() => {
						try {
							hotUpdate.resetApp();
						} catch (e) {
							log?.err?.("ServerSetupModal resetApp", e);
						}
					}, 1500);
					return;
				}

				// Different organisation (or first-time setup) → confirm with the user.
				if (!mounted) return;
				setPayload(data);
				setPhase("ask");
				setVisible(true);
			} catch (e) {
				log?.err?.("ServerSetupModal open", e);
			}
		};

		// The bridge delivers a buffered payload (cold start, link decoded before
		// the modal mounted) immediately on register, and warm links as they arrive.
		const unsubscribe = setServerSetupListener(open);
		return () => {
			mounted = false;
			unsubscribe();
		};
	}, []);

	const orgName = payload?.organizationName || "this organisation";

	const handleDefaultServer = () => {
		setVisible(false);
		setPayload(null);
	};

	const handleOrganisationServer = async () => {
		try {
			setPhase("processing");
			// Persist the compact raw payload; apply the URLs rebuilt from it in memory.
			await storage.setItem(APP_CONFIG_STORAGE_KEY, payload);
			applyAppConfigData(buildOnPremiseConfig(payload));
			handleLogoutConfirm();
			setPhase("done");
			setTimeout(() => {
				try {
					hotUpdate.resetApp();
				} catch (e) {
					log?.err?.("ServerSetupModal resetApp", e);
				}
			}, 2000);
		} catch (e) {
			log?.err?.("ServerSetupModal apply", e);
			setPhase("ask");
		}
	};

	if (!visible) return null;

	return (
		<Modal visible transparent animationType="fade" onRequestClose={() => {}}>
			<View style={styles.backdrop}>
				<View style={[styles.card, { backgroundColor: c.card1 || "#fff" }]}>
					<View style={[styles.iconWrap, { backgroundColor: primary + "1A" }]}>
						<ServerIcon color={primary} />
					</View>

					{phase === "ask" && (
						<>
							<Text style={[styles.title, { color: c.textPrimary || "#0f172a" }]}>
								Server setup required
							</Text>
							<Text style={[styles.org, { color: primary }]}>{orgName}</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								This link configures Innomate to use {orgName}’s server. Choose how you’d like to
								continue.
							</Text>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={handleOrganisationServer}
								style={[styles.primaryBtn, { backgroundColor: primary }]}
							>
								<Text style={[styles.primaryBtnText, { color: c.textButton || "#fff" }]}>
									Continue with organisation server
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								activeOpacity={0.7}
								onPress={handleDefaultServer}
								style={[styles.secondaryBtn, { borderColor: c.divider1 || "#e2e8f0" }]}
							>
								<Text style={[styles.secondaryBtnText, { color: c.textSecondary || "#475569" }]}>
									Continue with app default server
								</Text>
							</TouchableOpacity>
						</>
					)}

					{phase === "processing" && (
						<>
							<ActivityIndicator size="large" color={primary} style={{ marginVertical: 12 }} />
							<Text style={[styles.title, { color: c.textPrimary || "#0f172a" }]}>
								Setting up {orgName}’s server…
							</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								Please wait while we apply the configuration.
							</Text>
						</>
					)}

					{phase === "done" && (
						<>
							<ActivityIndicator size="large" color={primary} style={{ marginVertical: 12 }} />
							<Text style={[styles.title, { color: c.textPrimary || "#0f172a" }]}>
								Setup complete
							</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								Restarting the app to apply {orgName}’s server…
							</Text>
						</>
					)}
				</View>
			</View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	backdrop: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.55)",
		justifyContent: "center",
		alignItems: "center",
		padding: 24,
	},
	card: {
		width: "100%",
		maxWidth: 380,
		borderRadius: 20,
		paddingVertical: 28,
		paddingHorizontal: 22,
		alignItems: "center",
	},
	iconWrap: {
		width: 64,
		height: 64,
		borderRadius: 32,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 16,
	},
	title: { fontSize: 18, fontWeight: "700", textAlign: "center", marginBottom: 4 },
	org: { fontSize: 16, fontWeight: "700", textAlign: "center", marginBottom: 10 },
	body: { fontSize: 14, lineHeight: 21, textAlign: "center", marginBottom: 22 },
	primaryBtn: {
		width: "100%",
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: "center",
		marginBottom: 12,
	},
	primaryBtnText: { fontSize: 15, fontWeight: "700" },
	secondaryBtn: {
		width: "100%",
		paddingVertical: 14,
		borderRadius: 12,
		alignItems: "center",
		borderWidth: 1,
	},
	secondaryBtnText: { fontSize: 14, fontWeight: "600" },
});

export default ServerSetupModal;
