import { useRef } from "react";
import { Animated, useEffect, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { elementProps } from "@packages/shared";

function ScreenHeader({ title, subtitle, onBack, onShare, primaryBrand, textButton }) {
	const shareScale = useRef(new Animated.Value(1)).current;

	const handleSharePressIn = () =>
		Animated.spring(shareScale, {
			toValue: 0.96,
			useNativeDriver: true,
			damping: 20,
			stiffness: 300,
		}).start();
	const handleSharePressOut = () =>
		Animated.spring(shareScale, {
			toValue: 1,
			useNativeDriver: true,
			damping: 20,
			stiffness: 300,
		}).start();

	return (
		<View
          {...elementProps("ScreenHeader_Container")} style={styles.header}>
			<TouchableOpacity
				{...elementProps("ScreenHeader_Back_Button")}
				onPress={onBack}
				style={styles.backBtn}
				hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
			>
				<Text style={styles.backText}>‹</Text>
			</TouchableOpacity>
			<View style={styles.headerCenter}>
				<Text style={styles.headerTitle}>{title}</Text>
				{subtitle ? (
					<Text style={styles.headerSubtitle} numberOfLines={1}>
						{subtitle}
					</Text>
				) : null}
			</View>
			<Animated.View style={{ transform: [{ scale: shareScale }] }}>
				<TouchableOpacity
					{...elementProps("ScreenHeader_Share_Button")}
					onPress={onShare}
					onPressIn={handleSharePressIn}
					onPressOut={handleSharePressOut}
					style={[styles.shareBtn, { backgroundColor: primaryBrand }]}
				>
					<Text style={[styles.shareBtnText, { color: textButton }]}>↗ Share</Text>
				</TouchableOpacity>
			</Animated.View>
		</View>
	);
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
	},

	// ── Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingTop: Platform.OS === "android" ? 16 : 12,
		paddingBottom: 12,
		gap: 10,
	},
	backBtn: {
		width: 36,
		height: 36,
		borderRadius: 18,
		backgroundColor: "#F0E8E0",
		alignItems: "center",
		justifyContent: "center",
	},
	backText: {
		fontSize: 24,
		color: "#5A4A42",
		lineHeight: 28,
	},
	headerCenter: {
		flex: 1,
	},
	headerTitle: {
		fontSize: 17,
		fontWeight: "700",
		color: "#2E2218",
		fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
	},
	headerSubtitle: {
		fontSize: 11,
		color: "#B0A09A",
		marginTop: 1,
	},
	shareBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 9,
		borderRadius: 24,
		gap: 4,
	},
	shareBtnText: {
		fontSize: 13,
		fontWeight: "600",
	},
});
export default ScreenHeader;
