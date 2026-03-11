import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import HierarchyIllustration from "@packages/shared/src/commonAssets/illustrations/NoHierarchyIllustration";

const NoHierarchyComponent = ({ onAddHierarchy, levelHierarchy }) => {
	const { theme } = useTheme();
	const anim = useRef(new Animated.Value(0)).current;

	const firstLevel = levelHierarchy?.[0]?.value;
	const levelLower = firstLevel?.toLowerCase() ?? "apartment";

	useEffect(() => {
		Animated.timing(anim, {
			toValue: 1,
			duration: 500,
			delay: 100,
			useNativeDriver: true,
		}).start();
	}, []);

	const opacity = anim;
	const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });

	return (
		<View style={styles.container}>
			<HierarchyIllustration />

			<Animated.View style={[styles.content, { opacity, transform: [{ translateY }] }]}>
				<Text style={[styles.title, { color: theme.colors.text }]}>No Hierarchy Found</Text>
				<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
					{firstLevel
						? `You haven't added any ${levelLower} structures yet. Create your first ${levelLower} to start organizing your smart devices.`
						: "You haven't added any building structures yet. Create your first apartment to start organizing your smart devices."}
				</Text>

				<TouchableOpacity
					onPress={onAddHierarchy}
					activeOpacity={0.85}
					style={[styles.addBtn, { backgroundColor: theme.colors.primary }]}
				>
					<Text style={styles.addBtnText}>+ Add {firstLevel ?? "Apartment"}</Text>
				</TouchableOpacity>

				<Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
					ℹ{" "}
					{firstLevel
						? `${firstLevel}s allow you to group floors and units logically.`
						: "Apartments allow you to group floors and units logically."}
				</Text>
			</Animated.View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 24,
		paddingVertical: 32,
	},
	content: {
		marginTop: 28,
		alignItems: "center",
		width: "100%",
	},
	title: {
		fontSize: 18,
		fontWeight: "700",
		marginBottom: 10,
		textAlign: "center",
	},
	subtitle: {
		fontSize: 13,
		lineHeight: 20,
		textAlign: "center",
		marginBottom: 24,
	},
	addBtn: {
		paddingHorizontal: 28,
		paddingVertical: 14,
		borderRadius: 999,
		marginBottom: 20,
	},
	addBtnText: {
		color: "#fff",
		fontSize: 14,
		fontWeight: "600",
	},
	hint: {
		fontSize: 11,
		textAlign: "center",
	},
});

export default NoHierarchyComponent;
