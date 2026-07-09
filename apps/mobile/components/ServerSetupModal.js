import React, { useEffect, useState } from "react";
import {
	Modal,
	View,
	Text,
	TouchableOpacity,
	ActivityIndicator,
	Animated,
	StyleSheet,
} from "react-native";
import Svg, { Path, Rect, Circle } from "react-native-svg";
import { setServerSetupListener } from "../helper/serverSetupBridge";
import {
	useTheme,
	storage,
	applyAppConfigData,
	buildOnPremiseConfig,
	resolveStoredOnPremiseConfig,
	socketioReconnect_Func,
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

// Green tick that springs in when the setup succeeds.
const SuccessCheck = () => {
	const scale = React.useRef(new Animated.Value(0)).current;
	React.useEffect(() => {
		Animated.spring(scale, {
			toValue: 1,
			friction: 5,
			tension: 140,
			useNativeDriver: true,
		}).start();
	}, [scale]);
	return (
		<Animated.View style={{ transform: [{ scale }] }}>
			<Svg width={40} height={40} viewBox="0 0 24 24" fill="none">
				<Circle cx="12" cy="12" r="11" fill="#22c55e" />
				<Path
					d="M7 12.5 l3.3 3.3 L17 9"
					stroke="#ffffff"
					strokeWidth="2.2"
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				/>
			</Svg>
		</Animated.View>
	);
};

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
					await storage.setItem(APP_CONFIG_STORAGE_KEY, data);
					applyAppConfigData(built);
					await socketioReconnect_Func();
					toastShow("Server configuration updated");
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
			await storage.setItem(APP_CONFIG_STORAGE_KEY, payload);
			applyAppConfigData(buildOnPremiseConfig(payload));
			await socketioReconnect_Func();
			setPhase("done");
			setTimeout(() => {
				setVisible(false);
				setPayload(null);
				setPhase("ask");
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
					<View
						style={[
							styles.iconWrap,
							{ backgroundColor: (phase === "done" ? "#22c55e" : primary) + "1A" },
						]}
					>
						{phase === "done" ? <SuccessCheck /> : <ServerIcon color={primary} />}
					</View>

					{phase === "ask" && (
						<>
							<Text style={[styles.title, { color: c.textPrimary || "#0f172a" }]}>
								Connect to a new server
							</Text>
							<Text style={[styles.org, { color: primary }]}>{orgName}</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								This invitation connects Innomate to {orgName}’s private (on-premise) server.
							</Text>

							<TouchableOpacity
								activeOpacity={0.85}
								onPress={handleOrganisationServer}
								style={[styles.primaryBtn, { backgroundColor: primary }]}
							>
								<Text style={[styles.primaryBtnText, { color: c.textButton || "#fff" }]}>
									Continue with {orgName} server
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
								Connecting to {orgName}…
							</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								Applying the server configuration and reconnecting.
							</Text>
						</>
					)}

					{phase === "done" && (
						<>
							<Text style={[styles.title, { color: c.textPrimary || "#0f172a" }]}>
								You’re all set!
							</Text>
							<Text style={[styles.body, { color: c.textSecondary || "#475569" }]}>
								{orgName}’s on-premise server is ready. You can now sign in and start using the app.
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
