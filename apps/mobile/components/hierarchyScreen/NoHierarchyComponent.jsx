import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import HierarchyIllustration from "@packages/shared/src/commonAssets/illustrations/NoHierarchyIllustration";
import { useNavigation } from "@react-navigation/native";
import { rfFromPx } from "../../config/responsiveConvert";
import { InfoIcon, elementProps } from "@packages/shared";

const NoHierarchyComponent = ({ onAddHierarchy, levelHierarchy, auth }) => {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const anim = useRef(new Animated.Value(0)).current;
	const firstLevel = levelHierarchy?.[0]?.value;
	const levelLower = firstLevel?.toLowerCase() ?? "apartment";
	const isNoLevel = levelHierarchy.length === 0;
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
				<Text style={[styles.title, { color: theme.colors.text }]}>
					{isNoLevel ? "No Structure Added Yet" : "No Hierarchy Found"}
				</Text>
				<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
					{isNoLevel
						? "Nothing here yet. Start building your structure to organize devices."
						: `You haven't added any building structures yet. Create your first ${levelLower} to start organizing your smart devices.`}
				</Text>

				<TouchableOpacity
					{...elementProps("NoHierarchyComponent_AddHierarchy_Button")}
					onPress={onAddHierarchy}
					activeOpacity={0.85}
					style={[styles.addBtn, { backgroundColor: theme.colors.primaryBrand }]}
				>
					<Text style={styles.addBtnText}>
						+ Add {isNoLevel ? "Structure" : firstLevel ?? "Apartment"}
					</Text>
				</TouchableOpacity>
				{auth && (
					<TouchableOpacity
						{...elementProps("SkipButton")}
						onPress={() =>
							navigation.navigate("initalScreen", {
								screen: "DashBoard",
							})
						}
						// style={styles.skipWrapper}
					>
						<Text
							{...elementProps("SkipButton_Text")}
							style={[
								styles.skipText,
								{
									fontSize: rfFromPx(14),
									color: theme.colors.text,
									// textDecorationLine: "underline",
									textAlign: "center",
								},
							]}
						>
							Skip
						</Text>
					</TouchableOpacity>
				)}

				{/* <View style={styles.hintRow}>
					<InfoIcon height={15} color={theme.colors.textSecondary} />
					<Text style={[styles.hint, { color: theme.colors.textSecondary }]}>
						{firstLevel
							? `${firstLevel}s allow you to group units logically.`
							: "Apartments allow you to group floors and units logically."}
					</Text>
				</View> */}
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
		// alignItems: "center",
		width: "100%",
	},
	hintRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},

	hint: {
		fontSize: 11,
		textAlign: "center",
		flexShrink: 1,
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
		textAlign: "center",
	},
	hint: {
		fontSize: 11,
		textAlign: "center",
	},
	skipText: {
		textDecorationLine: "underline",
		lineHeight: 22,
	},
});

export default NoHierarchyComponent;
