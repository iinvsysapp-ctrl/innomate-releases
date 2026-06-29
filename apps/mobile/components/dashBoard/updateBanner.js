// components/dashBoard/UpdateBanner.js
import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme, elementProps, appEventEmitter } from "@packages/shared";
import { wpFromPx } from "../../config/responsiveConvert";
import RocketIcon from "../../assets/Svg/rocketIconSVG";

const RING_SIZE = 90;
const STROKE_WIDTH = 6;
const RADIUS = (RING_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function UpdateBanner() {
	const { theme } = useTheme();
	const [visible, setVisible] = useState(false);
	const [progress, setProgress] = useState(null); // null = idle, 0-100 = downloading

	useEffect(() => {
		const showBanner = () => setVisible(true);

		const handleProgress = ({ percent, done, failed }) => {
			if (done) {
				setVisible(false);
				setProgress(null);
				return;
			}
			if (failed) {
				setProgress(null);
				return;
			}
			setProgress(percent);
		};

		appEventEmitter.on("OTA_UPDATE_AVAILABLE", showBanner);
		appEventEmitter.on("OTA_UPDATE_PROGRESS", handleProgress);
		appEventEmitter.emit("OTA_CHECK_NOW");

		return () => {
			appEventEmitter.off("OTA_UPDATE_AVAILABLE", showBanner);
			appEventEmitter.off("OTA_UPDATE_PROGRESS", handleProgress);
		};
	}, []);

	const isDownloading = progress !== null;
	const strokeDashoffset = CIRCUMFERENCE - (CIRCUMFERENCE * (progress ?? 0)) / 100;

	return (
		<Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
			<View style={styles.overlay}>
				<View
					{...elementProps("DashBoard_UpdateBanner")}
					style={[styles.card, { backgroundColor: theme.colors.card1 }]}
				>
					{isDownloading ? (
						<>
							<View style={styles.ringWrap}>
								<Svg width={RING_SIZE} height={RING_SIZE}>
									<Circle
										cx={RING_SIZE / 2}
										cy={RING_SIZE / 2}
										r={RADIUS}
										stroke="rgba(0,0,0,0.1)"
										strokeWidth={STROKE_WIDTH}
										fill="none"
									/>
									<Circle
										cx={RING_SIZE / 2}
										cy={RING_SIZE / 2}
										r={RADIUS}
										stroke={theme.colors.primaryBrand}
										strokeWidth={STROKE_WIDTH}
										fill="none"
										strokeDasharray={CIRCUMFERENCE}
										strokeDashoffset={strokeDashoffset}
										strokeLinecap="round"
										rotation={-90}
										origin={`${RING_SIZE / 2}, ${RING_SIZE / 2}`}
									/>
								</Svg>
								<View style={styles.ringCenter}>
									<Text style={styles.ringIcon}>
										<RocketIcon />
									</Text>
									<Text
										style={[
											styles.ringPercent,
											{ color: theme.colors.textPrimary ?? theme.colors.text },
										]}
									>
										{progress}%
									</Text>
								</View>
							</View>

							<Text style={[styles.title, { color: theme.colors.textPrimary ?? theme.colors.text }]}>
								Updating...
							</Text>

							<Text
								style={[styles.subtitle, { color: theme.colors.textSecondary ?? theme.colors.text }]}
							>
								Please wait while we update the app to the latest version.
							</Text>
						</>
					) : (
						<>
							<View style={styles.iconWrapper}>
								<View
									style={[
										styles.iconCircle,
										{
											backgroundColor: theme.colors.card2,
											borderColor: theme.colors.primaryBrand,
											borderWidth: 1,
										},
									]}
								>
									<RocketIcon width={wpFromPx(28)} height={wpFromPx(28)} />
								</View>
							</View>
							<Text style={[styles.title, { color: theme.colors.textPrimary }]}>Update Required</Text>

							<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
								A new version of the app is available. You must update to the latest version to
								continue using the app.
							</Text>

							<TouchableOpacity
								{...elementProps("DashBoard_UpdateBanner_UpdateButton")}
								activeOpacity={0.85}
								style={[styles.button, { backgroundColor: theme.colors.primaryBrand }]}
								onPress={() => appEventEmitter.emit("TRIGGER_OTA_UPDATE")}
							>
								<Text style={[styles.buttonText, { color: theme.colors.textButton }]}>Update Now</Text>
							</TouchableOpacity>
						</>
					)}
				</View>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0,0,0,0.5)",
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: wpFromPx(24),
	},
	card: {
		width: "100%",
		maxWidth: wpFromPx(340),
		borderRadius: wpFromPx(20),
		paddingVertical: wpFromPx(28),
		paddingHorizontal: wpFromPx(24),
		alignItems: "center",
	},
	ringWrap: {
		width: RING_SIZE,
		height: RING_SIZE,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: wpFromPx(16),
	},
	ringCenter: {
		position: "absolute",
		alignItems: "center",
		justifyContent: "center",
	},
	ringIcon: {
		fontSize: wpFromPx(20),
		marginBottom: wpFromPx(2),
	},
	ringPercent: {
		fontSize: wpFromPx(14),
		fontWeight: "700",
	},
	iconWrapper: {
		marginBottom: wpFromPx(16),
	},
	iconCircle: {
		width: wpFromPx(64),
		height: wpFromPx(64),
		borderRadius: wpFromPx(32),
		alignItems: "center",
		justifyContent: "center",
	},

	title: {
		fontSize: wpFromPx(18),
		fontWeight: "700",
		marginBottom: wpFromPx(10),
		textAlign: "center",
	},
	subtitle: {
		fontSize: wpFromPx(14),
		textAlign: "center",
		lineHeight: wpFromPx(19),
	},
	button: {
		width: "100%",
		borderRadius: wpFromPx(24),
		paddingVertical: wpFromPx(14),
		alignItems: "center",
		marginTop: wpFromPx(10),
	},
	buttonText: {
		fontSize: wpFromPx(15),
		fontWeight: "700",
	},
});
