import React, { useEffect, useRef, useState } from "react";
import {
	SafeAreaView,
	StyleSheet,
	Text,
	View,
	TouchableOpacity,
	FlatList,
	ActivityIndicator,
} from "react-native";
import moment from "moment";
import { useSelector } from "react-redux";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import HeaderComponent from "./header_component";
import HighVoltageSVG from "../assets/Svg/highVoltageSVG";
import LowVoltageSVG from "../assets/Svg/lowVoltageSVG";
import HighCurrentSVG from "../assets/Svg/highCurrentSVG";
import NotificationSVG from "../assets/Svg/notificationSVG";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../config/theme";
import LoaderComponent from "../Application_Configuration_Modules/Component_Layer/LoaderPage/loader_component";
import UpdateSVG from "../assets/Svg/UpdateSVG";
import SuccessSVG from "../assets/Svg/SuccessSVG";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";

const NotificationType = [
	{ type: 5, icon: <HighCurrentSVG {...elementProps("Notification_HighCurrentSVG")} /> },
	{ type: 8, icon: <HighVoltageSVG {...elementProps("Notification_HighVoltageSVG")} /> },
	{ type: 9, icon: <LowVoltageSVG {...elementProps("Notification_LowVoltageSVG")} /> },
	{ type: 10, icon: <UpdateSVG {...elementProps("Notification_UpdateSVG")} /> },
	{ type: 11, icon: <SuccessSVG {...elementProps("Notification_SuccessSVG")} /> },
];

const Notification = ({ navigation }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const viewableNotificationIds = useRef(new Set());
	const markReadTimeout = useRef(null);

	const selectedTabRef = useRef("Users");
	const [selectedTab, setSelectedTab] = useState("Users");
	const [notifications, setNotifications] = useState([]);
	const [sectionData, setSectionData] = useState({});
	const [userAllRead, setUserAllRead] = useState(true);
	const [deviceAllRead, setDeviceAllRead] = useState(true);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);
	const [loader, setLoader] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const getNotificationsAPI = async (sourceFlag = 0, pageNo = 1) => {
		const payload = {
			method: "get",
			url: `users/getNotifications/?source_flag=${sourceFlag}&page=${pageNo}&limit=10`,
		};
		const response = await apiService(payload);
		return response?.status >= 200 && response?.status <= 299 ? response?.data : null;
	};

	const mergeGroupedNotifications = (existingSections, newSections) => {
		const merged = { ...existingSections };

		Object.entries(newSections).forEach(([label, items]) => {
			if (!merged[label]) {
				merged[label] = [...items];
			} else {
				// avoid duplicates by id
				const existingIds = new Set(merged[label].map((i) => i.id));
				const filtered = items.filter((i) => !existingIds.has(i.id));
				merged[label] = [...merged[label], ...filtered];
			}
		});

		return merged;
	};

	const groupNotifications = (data = []) => {
		const sections = {
			Today: [],
			Yesterday: [],
			"Last 7 Days": [],
			"Last 30 Days": [],
		};

		const today = moment().startOf("day");

		data.forEach((item) => {
			const date = moment(item.created_at).startOf("day");
			const daysAgo = today.diff(date, "days");

			if (daysAgo === 0) {
				sections.Today.push(item);
			} else if (daysAgo === 1) {
				sections.Yesterday.push(item);
			} else if (daysAgo >= 2 && daysAgo <= 7) {
				sections["Last 7 Days"].push(item);
			} else if (daysAgo >= 8 && daysAgo <= 30) {
				sections["Last 30 Days"].push(item);
			}
		});

		return sections;
	};
	const flattenSections = (sections) => {
		const flatListData = [];

		Object.entries(sections).forEach(([label, items]) => {
			if (items.length > 0) {
				flatListData.push({ id: `header-${label}`, itemType: "header", label });
				flatListData.push(...items.map((i) => ({ ...i, itemType: "notification" })));
			}
		});
		return flatListData;
	};

	const fetchNotifications = async (tab = "Users", pageNo = 1) => {
		try {
			setLoading(true);
			const sourceFlag = tab === "Users" ? 0 : 1;
			const result = await getNotificationsAPI(sourceFlag, pageNo);
			if (result) {
				setTotalPages(result.totalPages);
				setUserAllRead(result.user_all_read);
				setDeviceAllRead(result.device_all_read);
				const newGrouped = groupNotifications(result.notifications);
				setSectionData((prev) => {
					const merged = pageNo === 1 ? newGrouped : mergeGroupedNotifications(prev, newGrouped);
					setNotifications(flattenSections(merged));
					return merged;
				});
			}
		} catch (err) {
		} finally {
			setLoading(false);
			setLoader(false);
		}
	};

	useEffect(() => {
		selectedTabRef.current = "Users";
		setLoader(true);
		setPage(1);
		fetchNotifications("Users", 1);
		return () => {
			if (markReadTimeout.current) clearTimeout(markReadTimeout.current);
		};
	}, []);

	const handleTabSwitch = (tab) => {
		selectedTabRef.current = tab;
		setLoader(true);
		setSelectedTab(tab);
		setPage(1);
		setNotifications([]);
		fetchNotifications(tab, 1);
	};

	const loadMore = () => {
		if (page < totalPages && !loading) {
			const nextPage = page + 1;
			setPage(nextPage);
			fetchNotifications(selectedTabRef.current, nextPage);
		}
	};

	const markAsRead = async (ids, sourceFlag = 0) => {
		const payload = {
			method: "post",
			url: "users/notifications/mark-read",
			data: {
				notification_ids: ids,
				source_flag: sourceFlag,
			},
		};

		try {
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				return true;
			}
		} catch (error) {}
		return false;
	};

	const onViewableItemsChanged = useRef(({ viewableItems }) => {
		const newlyViewedUnreadIds = [];

		viewableItems.forEach((viewable) => {
			const item = viewable?.item;
			if (
				item?.itemType === "notification" &&
				!item?.is_read &&
				!viewableNotificationIds.current.has(item.id)
			) {
				viewableNotificationIds.current.add(item.id);
				newlyViewedUnreadIds.push(item.id);
			}
		});

		if (newlyViewedUnreadIds.length > 0) {
			if (markReadTimeout.current) clearTimeout(markReadTimeout.current);

			markReadTimeout.current = setTimeout(() => {
				const idsToMark = [...viewableNotificationIds.current];

				markAsRead(idsToMark, selectedTabRef.current === "Users" ? 0 : 1);

				// Update UI
				setNotifications((prev) =>
					prev.map((n) => (idsToMark.includes(n.id) ? { ...n, is_read: true } : n)),
				);
				setSectionData((prev) => {
					const updated = { ...prev };

					Object.keys(updated).forEach((section) => {
						updated[section] = updated[section].map((item) =>
							idsToMark.includes(item.id) ? { ...item, is_read: true } : item,
						);
					});
					return updated;
				});
				viewableNotificationIds.current.clear();
			}, 200); // Delay in ms (adjust to 1000–2000 ms as needed)
		}
	}).current;

	const getTimeDisplay = (messageTime, timezone = null) => {
		const now = new Date();
		const msgDate = new Date(messageTime);
		const diffMs = now - msgDate;
		const diffSecs = Math.floor(diffMs / 1000);
		const diffMins = Math.floor(diffSecs / 60);

		// If less than 60 minutes, show relative time
		if (diffMins < 60) {
			if (diffSecs < 10) return "just now";
			if (diffSecs < 60) return `${diffSecs} sec ago`;
			if (diffMins === 1) return "1 min ago";
			return `${diffMins} mins ago`;
		}

		const timeshown = getRegionDateTime("all", timezone, msgDate);
		const currentDate = getRegionDateTime("all", timezone, now);

		// Check if it's today
		const isToday =
			timeshown.date === currentDate.date &&
			timeshown.month === currentDate.month &&
			timeshown.year === currentDate.year;

		// Check if it's yesterday
		const yesterday = new Date(now);
		yesterday.setDate(yesterday.getDate() - 1);
		const yesterdayDate = getRegionDateTime("all", timezone, yesterday);

		const isYesterday =
			timeshown.date === yesterdayDate.date &&
			timeshown.month === yesterdayDate.month &&
			timeshown.year === yesterdayDate.year;

		// Get the actual hours from msgDate for AM/PM determination
		const hours24 = msgDate.getHours();
		const hours12 = hours24 % 12 || 12;
		const ampm = hours24 >= 12 ? "PM" : "AM";

		const timeStr = `${hours12}:${
			timeshown.minutes < 10 ? `0${timeshown.minutes}` : timeshown.minutes
		} ${ampm}`;

		// Show only time for today and yesterday
		if (isToday || isYesterday) {
			return timeStr;
		}

		// Show full date for older messages
		return `${timeshown.date}/${timeshown.month}/${timeshown.year}, ${timeStr}`;
	};

	const getRegionDateTime = (type = "all", timezone = null, time = null) => {
		const now = time || new Date();

		const optionsMap = {
			year: { year: "numeric" },
			month: { month: "2-digit" },
			date: { day: "2-digit" },
			hours: { hour: "2-digit", hour12: true },
			minutes: { minute: "2-digit" },
			all: {
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				hour12: true,
				minute: "2-digit",
			},
		};

		const options = {
			...optionsMap[type],
			timeZone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
		};
		const formatter = new Intl.DateTimeFormat("en-US", options);
		const parts = formatter.formatToParts(now);

		if (type === "all") {
			return {
				year: parseInt(parts.find((p) => p.type === "year")?.value || 0),
				month: parseInt(parts.find((p) => p.type === "month")?.value || 0),
				date: parseInt(parts.find((p) => p.type === "day")?.value || 0),
				hours: parseInt(parts.find((p) => p.type === "hour")?.value || 0),
				minutes: parseInt(parts.find((p) => p.type === "minute")?.value || 0),
			};
		}

		return parseInt(parts[0].value);
	};

	const styles = StyleSheet.create({
		container: { flex: 1 },
		header: {
			flexDirection: "row",
			// justifyContent: "space-around",
			// backgroundColor: "red",
		},
		body: {
			// backgroundColor: "red",
			width: "100%",
			alignSelf: "center",
		},
		tab: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		greenDot: {
			color: "rgba(73, 194, 64, 1)",
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		notificationCard: {
			width: "100%",
			backgroundColor: "#fff",
			borderRadius: 10,
			flexDirection: "row",
			paddingVertical: hpFromPx(isTablet ? 18 : 13),
			paddingHorizontal: wpFromPx(isTablet ? 7 : 3),
			marginBottom: hpFromPx(10),
		},
		notificationTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "justify",
			paddingRight: wpFromPx(10),
		},
		notificationSubtitle: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// backgroundColor: "red",

			// marginTop: 2,
		},
		timeRow: {
			flexDirection: "row",
			alignItems: "center",
			marginTop: hpFromPx(isTablet ? 8 : 4),
		},
		notificationTime: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: 12,
			color: "rgba(121, 121, 121, 1)",
		},
		sectionHeader: {
			fontSize: rfFromPx(isTablet ? 22 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: hpFromPx(isTablet ? 20 : 5),
		},
		noMoreText: {
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "center",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "rgba(121, 121, 121, 1)",
		},
	});

	const renderNotification = ({ item }) => {
		if (item.itemType === "header") {
			return (
				<Text
					{...elementProps(`Notification_Section_${item.label}`)}
					style={[
						styles.sectionHeader,
						{
							color: app_theme.mode == "dark" ? "rgba(121, 121, 121, 1)" : "rgba(50, 50, 50, 1)",
						},
					]}
				>
					{item.label}
				</Text>
			);
		}

		const FindType = NotificationType.find((icon) => icon.type == item.type);
		const timeshown = getTimeDisplay(item.created_at, null);

		return (
			<View
				{...elementProps(`Notification_Card_${item.id}`)}
				style={[
					styles.notificationCard,
					{
						backgroundColor: !item.is_read
							? app_theme.mode == "dark"
								? "rgba(35, 38, 42, 1)"
								: "rgba(255, 255, 255, 1)"
							: "transparent",
					},
				]}
			>
				{FindType?.icon || <NotificationSVG {...elementProps("Notification_DefaultSVG")} />}
				<View
					{...elementProps(`Notification_CardContent_${item.id}`)}
					style={{
						marginLeft: wpFromPx(isTablet ? 16 : 8),
						flex: 1,
						// backgroundColor: "blue",
					}}
				>
					<Text
						{...elementProps(`Notification_Title_${item.id}`)}
						style={[
							styles.notificationTitle,
							{
								textAlign: "left",
								color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
								flexShrink: 1,
								flexWrap: "wrap",
							},
						]}
					>
						{item?.content}

						{item?.path && (
							<>
								{"\n"}
								<Text
									style={{
										color: "rgba(121, 121, 121, 1)",
										textAlign: "left",
										marginTop: 4,
									}}
								>
									{item.path.replace(/\\/g, "/")}
								</Text>
							</>
						)}

						{"\n"}
						<Text
							{...elementProps(`Notification_Time_${item.id}`)}
							style={{
								color: "rgba(121, 121, 121, 1)",
								fontSize: 12,
								marginTop: 4,
							}}
						>
							{timeshown}
						</Text>
					</Text>
				</View>
			</View>
		);
	};

	return (
		<SafeAreaView
			{...elementProps("Notification_SafeAreaView")}
			style={[
				styles.container,
				{
					backgroundColor: app_theme.background,
				},
			]}
		>
			{/* {loader ? (
        // <LoaderComponent {...elementProps("Notification_Loader")} height={height} />
        <SkeletonLoader type={"notification"} />
      ) : (
        <> */}

			<HeaderComponent
				{...elementProps("Notification_Header")}
				navigation={navigation}
				showMenu={true}
				title={"Notification"}
			/>
			{loader ? (
				// <LoaderComponent {...elementProps("Notification_Loader")} height={height} />
				<SkeletonLoader type={"notification"} />
			) : (
				<>
					<View {...elementProps("Notification_Body")} style={styles.body}>
						<View {...elementProps("Notification_HeaderTabs")} style={styles.header}>
							{["Users", "Devices"].map((tab) => {
								const isSelected = selectedTab === tab;
								const hasUnread =
									(tab === "Users" && !userAllRead) || (tab === "Devices" && !deviceAllRead);

								return (
									<TouchableOpacity
										key={tab}
										{...elementProps(`Notification_Tab_${tab}`)}
										style={[
											{
												alignItems: "center",
												width: "50%",
												paddingVertical: hpFromPx(10),
												borderBottomWidth: isSelected ? 1 : 0,
											},
											app_theme.mode == "dark" && {
												borderBottomColor: "rgba(242, 242, 242, 1)",
											},
										]}
										onPress={() => handleTabSwitch(tab)}
									>
										<Text
											{...elementProps(`Notification_TabText_${tab}`)}
											style={[
												styles.tab,
												app_theme.mode == "dark"
													? {
															color: isSelected ? "rgba(242, 242, 242, 1)" : "rgba(121, 121, 121, 1)",
													  }
													: {
															color: isSelected ? "rgba(50, 50, 50, 1)" : "rgba(121, 121, 121, 1)",
													  },
											]}
										>
											{tab}
											{hasUnread && (
												<Text {...elementProps(`Notification_UnreadDot_${tab}`)} style={styles.greenDot}>
													{" "}
													•
												</Text>
											)}
										</Text>
									</TouchableOpacity>
								);
							})}
						</View>

						<FlatList
							{...elementProps("Notification_FlatList")}
							data={notifications}
							keyExtractor={(_, idx) => idx.toString()}
							renderItem={renderNotification}
							onViewableItemsChanged={onViewableItemsChanged}
							viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
							onEndReached={loadMore}
							onEndReachedThreshold={0.5}
							ListFooterComponent={
								<View
									{...elementProps("Notification_ListFooter")}
									style={[
										notifications.length == 0
											? {
													height: height / 1.3,
													justifyContent: "center",
											  }
											: { height: height / 5 },
									]}
								>
									{loading ? (
										<ActivityIndicator
											{...elementProps("Notification_ListFooter_Loader")}
											style={{ marginVertical: 16 }}
										/>
									) : (
										<Text {...elementProps("Notification_NoMoreText")} style={styles.noMoreText}>
											No more notifications
										</Text>
									)}
								</View>
							}
							contentContainerStyle={{ padding: 16 }}
							showsVerticalScrollIndicator={false}
							// overScrollMode="never"
						/>
					</View>
				</>
			)}
		</SafeAreaView>
	);
};

export default Notification;
