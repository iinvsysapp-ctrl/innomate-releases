import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { wpFromPx } from "../../config/responsiveConvert";
import { ArrowIcon, DeleteIcon, EditIcon, elementProps } from "@packages/shared";

const HierarchyList = ({ home, onEdit, onDelete, onPress, index }) => {
	const anim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.timing(anim, {
			toValue: 1,
			duration: 400,
			delay: index * 80, // stagger effect 🔥
			useNativeDriver: true,
		}).start();
	}, []);

	const animatedStyle = {
		opacity: anim,
		transform: [
			{
				translateY: anim.interpolate({
					inputRange: [0, 1],
					outputRange: [20, 0], // slide up
				}),
			},
		],
	};
	return (
		<Animated.View style={[styles.card, animatedStyle]}>
			<View
          {...elementProps("HierarchylistComponent_Container")} style={styles.avatar}>
				<Text style={styles.avatarText}>{home?.name?.slice(0, 2)?.toUpperCase() || "HO"}</Text>
			</View>

			<View style={styles.cardInfo}>
				<Text style={styles.cardName}>{home.name}</Text>

				<View style={styles.cardMeta}>
					<View style={{ flexDirection: "row", alignItems: "center" }}>
						<Text style={styles.metaText}>{home.rooms} Room</Text>

						<View style={styles.metaDot} />

						<Text style={styles.metaText}>{home.devices} devices</Text>
					</View>
				</View>
			</View>

			<View style={styles.cardActions}>
				<TouchableOpacity {...elementProps("HierarchylistComponent_Button1")} style={styles.iconBtn} onPress={() => onEdit(home)}>
					<Text style={styles.editIcon}>
						<EditIcon color={"#6B6B6B"} />
					</Text>
				</TouchableOpacity>

				<TouchableOpacity {...elementProps("HierarchylistComponent_Button2")} style={styles.iconBtn} onPress={() => onDelete(home)}>
					<Text style={styles.deleteIcon}>
						<DeleteIcon />
					</Text>
				</TouchableOpacity>

				<TouchableOpacity {...elementProps("HierarchylistComponent_Button3")} style={styles.arrowBtn} onPress={() => onPress(home)}>
					<ArrowIcon direction="right" color={"#6B6B6B"} />
				</TouchableOpacity>
			</View>
		</Animated.View>
	);
};

export default HierarchyList;

const styles = StyleSheet.create({
	card: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: wpFromPx(24),
		paddingHorizontal: 14,
		paddingVertical: 14,
		shadowColor: "#5e5e5e",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.05,
		shadowRadius: 6,
		elevation: 2,
	},
	avatar: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: "#F5EFE6",
		alignItems: "center",
		justifyContent: "center",
		marginRight: 12,
	},
	avatarText: {
		fontSize: 13,
		fontWeight: "700",
		color: "#C4933A",
		letterSpacing: 0.5,
	},
	cardInfo: {
		flex: 1,
	},
	cardName: {
		fontSize: 15,
		fontWeight: "600",
		color: "#2C2420",
		marginBottom: 4,
	},
	cardMeta: {
		flexDirection: "row",
		alignItems: "center",
	},
	metaDot: {
		width: 6,
		height: 6,
		borderRadius: 3,
		backgroundColor: "#C4933A",
		marginHorizontal: 6,
	},
	metaText: {
		fontSize: 12,
		color: "#9E9590",
	},
	cardActions: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	iconBtn: {
		width: 32,
		height: 32,
		alignItems: "center",
		justifyContent: "center",
	},
	editIcon: {
		fontSize: 16,
		color: "#9E9590",
	},
	deleteIcon: {
		fontSize: 16,
		color: "#E05252",
	},
	arrowBtn: {
		width: 28,
		height: 28,
		alignItems: "center",
		justifyContent: "center",
	},
	arrowIcon: {
		fontSize: 22,
		color: "#9E9590",
		fontWeight: "300",
	},
});
