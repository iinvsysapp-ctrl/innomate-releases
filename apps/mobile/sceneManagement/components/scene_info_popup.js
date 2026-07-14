import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { elementProps, useTheme } from "@packages/shared";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import { SCENE_LIMIT } from "../../constants";

const POINTS = [
	`Users can create up to ${SCENE_LIMIT} scenes per account.`,
	"Scenes are one-time triggers (not continuous modes) and do not maintain an end state.",
	"While triggering a scene, if some devices are not connected, offline, or powered off, those devices will be skipped for that scene action.",
	"While triggering a scene, it will override the running schedule and existing ON/OFF state.",
];

/** Scene Info content rendered through DialogService (model 7). */
export default function SceneInfoPopup({ title = "Scene Info", onClose }) {
	const { theme } = useTheme();

	return (
		<View {...elementProps("SceneInfoPopup_Container")} style={styles.container}>
			<Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>

			<View style={styles.points}>
				{POINTS.map((point, i) => (
					<View key={i} style={styles.pointRow}>
						<Text style={styles.bullet}>{"•"}</Text>
						<Text style={styles.pointText}>{point}</Text>
					</View>
				))}
			</View>

			<TouchableOpacity
				{...elementProps("SceneInfoPopup_Ok_Button")}
				style={[styles.okButton, { backgroundColor: theme.colors.primaryBrand }]}
				onPress={onClose}
				activeOpacity={0.85}
			>
				<Text style={styles.okText}>Ok</Text>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		width: "100%",
		paddingHorizontal: 20,
		paddingVertical: 16,
	},
	title: {
		fontFamily: FONT_FAMILY_BOLD,
		fontSize: 17,
		textAlign: "center",
		marginBottom: 16,
	},
	points: {
		marginBottom: 20,
	},
	pointRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		paddingBottom: 8,
	},
	bullet: {
		color: "#797979",
		fontSize: 14,
		marginRight: 8,
		lineHeight: 20,
	},
	pointText: {
		flex: 1,
		color: "#797979",
		fontSize: 14,
		lineHeight: 20,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	okButton: {
		borderRadius: 50,
		paddingVertical: 12,
		alignItems: "center",
	},
	okText: {
		color: "#FFFFFF",
		fontSize: 15,
		fontWeight: "600",
	},
});
