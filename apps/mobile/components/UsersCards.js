import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Default_Avatar from "../assets/Svg/default_Avatar";
import { APP_CONFIG, getSharedByMeCount, useTheme, elementProps } from "@packages/shared";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { useResponsive } from "../config/responsiveConvert";
import { useFocusEffect } from "@react-navigation/native";
import { Animated } from "react-native";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const SkeletonBox = ({ width, height, borderRadius, style }) => {
	const [opacity] = useState(() => {
		const anim = new Animated.Value(0.4);
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
			]),
		).start();
		return anim;
	});

	return (
		<Animated.View
			style={[{ width, height, borderRadius, backgroundColor: "#E0E0E0", opacity }, style]}
		/>
	);
};

const AvatarSkeleton = ({ avatarSize, isTablet, wpFromPx }) => (
	<View style={{ flexDirection: "row", alignItems: "center" }}>
		{[0, 1, 2].map((i) => (
			<SkeletonBox
				key={i}
				width={avatarSize}
				height={avatarSize}
				borderRadius={avatarSize / 2}
				style={{ marginLeft: i === 0 ? 0 : wpFromPx(isTablet ? -15 : -12) }}
			/>
		))}
	</View>
);

const CountSkeleton = ({ isTablet, rfFromPx }) => {
	const numberH = rfFromPx(isTablet ? 40 : 28);
	const labelH = rfFromPx(isTablet ? 22 : 16);

	return (
		<View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6 }}>
			<SkeletonBox
				width={rfFromPx(isTablet ? 52 : 38)}
				height={labelH}
				borderRadius={4}
				style={{ marginBottom: 2 }}
			/>
		</View>
	);
};

// ─── Main component ───────────────────────────────────────────────────────────
const UsersCards = ({ navigation }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const [users, setUsers] = useState([]);
	const [count, setCount] = useState(0);
	const [isLoading, setIsLoading] = useState(true);

	useFocusEffect(
		useCallback(() => {
			let cancelled = false;
			setIsLoading(true);

			const fetchSharedCount = async () => {
				try {
					const data = await getSharedByMeCount();
					if (cancelled) return;
					setUsers(data ?? []);
					setCount(data?.length ?? 0);
				} catch (err) {
					console.error("Failed to fetch shared count:", err);
				} finally {
					if (!cancelled) setIsLoading(false);
				}
			};

			fetchSharedCount();
			return () => {
				cancelled = true;
			};
		}, []),
	);

	const avatarSize = hpFromPx(isTablet ? 51 : 36);

	const avatarRowHeight = avatarSize + hpFromPx(isTablet ? 10 : 5);

	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					width: "100%",
					height: hpFromPx(isTablet ? 167 : 133),
					borderRadius: wpFromPx(BORDER_RADIUS.sm),
					paddingHorizontal: wpFromPx(isTablet ? 30 : 20),
					paddingBottom: hpFromPx(20),
					justifyContent: "flex-end",
					gap: isTablet ? 0 : 15,
				},
				title: {
					fontSize: rfFromPx(isTablet ? 34 : 20),
					fontFamily: FONT_FAMILY_BOLD,
					color: theme.colors.text,
				},
				tapLabel: {
					fontFamily: FONT_FAMILY_BOLD,
					fontSize: rfFromPx(14),
					color: theme.colors.primaryBrand,
				},

				avatarContainer: {
					width: "100%",
					height: avatarRowHeight,
					flexDirection: "row",
					alignItems: "flex-end",
					gap: 10,
				},
				avatarOuter: {
					flexDirection: "row",
				},
				avatar: {
					width: avatarSize,
					height: avatarSize,
					borderRadius: avatarSize / 2,
					overflow: "hidden",
					borderWidth: 0.5,
				},
				count: {
					flexDirection: "row",
					alignItems: "flex-end",
				},
				number: {
					fontSize: rfFromPx(isTablet ? 40 : 28),
					fontFamily: FONT_FAMILY_BOLD,
					color: theme.colors.green,
				},
				numberText: {
					fontSize: rfFromPx(isTablet ? 22 : 16),
					marginLeft: 5,
					marginBottom: 2,
					fontFamily: FONT_FAMILY_BOLD,
					color: theme.colors.text,
				},
			}),
		[theme, isTablet, avatarSize, avatarRowHeight, wpFromPx, hpFromPx, rfFromPx],
	);

	const visibleUsers = users.slice(0, 3);

	return (
		<TouchableOpacity
			{...elementProps("UsersCard")}
			onPress={() => navigation.navigate("userControl")}
			style={[styles.container, { backgroundColor: theme.colors.card1 }]}
			activeOpacity={0.8}
		>
			{/* Header — stays pinned because avatarContainer below has a fixed height */}
			<View
				style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
			>
				<Text {...elementProps("UsersCardTitle")} style={styles.title}>
					Users
				</Text>
				<Text style={styles.tapLabel}>Tap to manage</Text>
			</View>

			{/* Avatar + count — fixed height prevents any vertical shift */}
			<View {...elementProps("UsersAvatarContainer")} style={styles.avatarContainer}>
				{/* Avatars */}
				<View {...elementProps("UsersAvatarOuter")} style={styles.avatarOuter}>
					{isLoading ? (
						<AvatarSkeleton avatarSize={avatarSize} isTablet={isTablet} wpFromPx={wpFromPx} />
					) : count > 0 ? (
						visibleUsers.map((data, index) =>
							data.profile_img ? (
								<Image
									{...elementProps(`UserAvatarImage_${index}`)}
									key={index}
									source={{
										uri: `${APP_CONFIG.BASEURL}users/download-image?file_name=${data.profile_img}`,
									}}
									style={[
										styles.avatar,
										{
											marginLeft: index === 0 ? 0 : wpFromPx(isTablet ? -15 : -12),
											zIndex: count - index,
										},
									]}
								/>
							) : (
								<View
									{...elementProps(`UserAvatarFallback_${index}`)}
									key={index}
									style={[
										styles.avatar,
										{
											borderColor: "#323232",
											backgroundColor: "#D9D9D9",
											alignItems: "center",
											justifyContent: "center",
											marginLeft: index === 0 ? 0 : wpFromPx(isTablet ? -15 : -12),
											zIndex: count - index,
										},
									]}
								>
									<Text
										{...elementProps(`UserAvatarInitial_${index}`)}
										style={{
											fontSize: rfFromPx(isTablet ? 18 : 16),
											fontFamily: FONT_FAMILY_BOLD,
											color: "#323232",
										}}
									>
										{data.username?.[0]?.toUpperCase() ?? ""}
									</Text>
								</View>
							),
						)
					) : (
						<Default_Avatar {...elementProps("UsersDefaultAvatar")} />
					)}
				</View>

				{/* Count */}
				<View {...elementProps("UsersCountContainer")} style={styles.count}>
					{isLoading ? (
						<CountSkeleton isTablet={isTablet} rfFromPx={rfFromPx} />
					) : (
						<>
							<Text {...elementProps("UsersCountNumber")} style={styles.number}>
								{count}
							</Text>
							<Text {...elementProps("UsersCountLabel")} style={styles.numberText}>
								{count === 1 ? "user" : "users"}
							</Text>
						</>
					)}
				</View>
			</View>
		</TouchableOpacity>
	);
};

export default UsersCards;
