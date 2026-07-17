import React, { useMemo, useState } from "react";
import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";

import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import Success_SVG from "../svg/success_svg";
import Failure_SVG from "../svg/Failure_svg";
import { toPascalCase } from "../../UserControl_Management/helper";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import InfoIcon_SVG from "../../Analytics/SvgIcon/infoIcon_Svg";
import DotIcon from "react-native-vector-icons/Entypo";
import Alert from "../../AccountsManagement/Components/Alert";
import { useTheme, elementProps } from "@packages/shared";
import HeaderComponent from "../../components/header_component";

const RouterUpdateSummary_Screen = ({ navigation, route }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const [showInfo, setShowInfo] = useState(false);

	const { summary = [] } = route.params || {};

	const routerSummary = summary[0] || {};

	const { failed, updated, waiting } = useMemo(() => {
		const result = {
			failed: [],
			updated: [],
			waiting: [],
		};

		(routerSummary?.failed_devices || []).forEach((d) => {
			result?.failed.push({ ...d, group: "FAILED" });
		});

		(routerSummary.success_devices || []).forEach((d) => {
			if (d?.immediate == false) {
				result.waiting.push({ ...d, group: "WAITING" });
			} else {
				result.updated.push({ ...d, group: "UPDATED" });
			}
		});

		return result;
	}, [routerSummary]);

	const renderRoomItem = ({ item, index, sectionLength }) => (
		<View
			style={[
				index === 0 && styles.firstItem,
				index === sectionLength - 1 && styles.lastItem,
				styles.row,
				{ backgroundColor: theme.colors.card1 },
			]}
		>
			<View style={styles.iconContainer}>
				{item.group === "FAILED" ? <Failure_SVG /> : <Success_SVG />}
			</View>

			<View style={{ flex: 1 }}>
				<Text
					numberOfLines={1}
					style={[
						styles.title,
						{ color: theme.colors.textPrimary, fontSize: rfFromPx(isTablet ? 18 : 16) },
					]}
				>
					{item?.name || "Device"}
				</Text>

				<Text
					// numberOfLines={2}
					style={[
						styles.subtitle,
						{ fontSize: rfFromPx(isTablet ? 16 : 14), color: theme.colors.textSecondary },
					]}
				>
					{item?.location_details?.map(toPascalCase).join(" > ")}
				</Text>
			</View>
		</View>
	);

	const renderSection = (title, data) =>
		data.length > 0 && (
			<View style={{ marginBottom: hpFromPx(20) }}>
				<View style={{ flexDirection: "row", gap: 3, alignItems: "center" }}>
					<Text
						style={[
							styles.sectionTitle,
							{
								fontSize: rfFromPx(isTablet ? 18 : 16),
								marginBottom: title == "Waiting for update" ? 0 : 10,
								color: theme.colors.textSecondary,
							},
						]}
					>
						{title}
					</Text>
					{title == "Waiting for update" && (
						<TouchableOpacity
							{...elementProps("UpdateDeviceSummaryScreen_Button1")}
							style={{ padding: 5 }}
							onPress={() => setShowInfo(true)}
						>
							<InfoIcon_SVG isTablet={isTablet} />
						</TouchableOpacity>
					)}
				</View>

				<FlatList
					initialNumToRender={10}
					maxToRenderPerBatch={10}
					windowSize={11}
					data={data}
					keyExtractor={(_, idx) => idx.toString()}
					renderItem={({ item, index }) =>
						renderRoomItem({
							item,
							index,
							sectionLength: data.length,
						})
					}
					scrollEnabled={false}
				/>
			</View>
		);

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
			<HeaderComponent
				title="Router Update Summary"
				navigation={navigation}
				{...elementProps("RouterUpdateSummaryScreen_BackIcon")}
			/>

			<View style={{ paddingHorizontal: wpFromPx(22) }}>
				<Text
					style={[
						styles.routerTitle,
						{ fontSize: rfFromPx(isTablet ? 20 : 16), color: theme.colors.textSecondary },
					]}
				>
					{routerSummary.router_ssid} {" : "}
					{`${routerSummary.success_count}/${
						routerSummary.success_count + routerSummary.failed_count
					}`}
				</Text>

				<FlatList
					initialNumToRender={10}
					maxToRenderPerBatch={10}
					windowSize={11}
					data={[1]} // wrapper list for scroll
					keyExtractor={() => "wrapper"}
					showsVerticalScrollIndicator={false}
					contentContainerStyle={{ paddingBottom: hpFromPx(220) }}
					renderItem={() => (
						<>
							{renderSection("Failed", failed)}
							{renderSection("Updated", updated)}
							{renderSection("Waiting for update", waiting)}
						</>
					)}
				/>
			</View>

			{/* Footer */}
			<View style={styles.footer}>
				<TouchableOpacity
					{...elementProps("UpdateDeviceSummaryScreen_Button2")}
					onPress={() => navigation.goBack()}
					style={[
						styles.backBtn,
						{
							width: wpFromPx(isTablet ? 150 : 137),
							height: hpFromPx(isTablet ? 55 : 50),
							backgroundColor: theme.colors.primaryBrand,
						},
					]}
				>
					<Text style={[styles.backText, { fontSize: rfFromPx(isTablet ? 20 : 16) }]}>Back</Text>
				</TouchableOpacity>
			</View>
			<Alert
				visible={showInfo}
				onClose={() => setShowInfo(false)}
				title={"Router Update Info"}
				message={
					<View
						style={{
							marginBottom: hpFromPx(isTablet ? 46 : 36),
							paddingHorizontal: wpFromPx(isTablet ? 60 : 20),
							alignItems: "flex-start",
						}}
					>
						<View style={{ flexDirection: "row", alignItems: "center" }}>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={theme.colors.textSecondary}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
								Your device will update the password shortly.
							</Text>
						</View>

						<View style={{ flexDirection: "row", alignItems: "center" }}>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={theme.colors.textSecondary}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
								Please change your router's password now.
							</Text>
						</View>

						<View
							style={{
								flexDirection: "row",
								alignItems: "center",
								marginTop: "1%",
							}}
						>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={theme.colors.textSecondary}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
								The device will try to reconnect within a few minutes after you make these changes.
							</Text>
						</View>
					</View>
				}
				description=""
				primaryButtonTitle="Ok"
				onPrimaryPress={() => setShowInfo(false)}
			/>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 14,
		paddingHorizontal: 23,
		gap: 17,
		marginBottom: 5,
	},
	iconContainer: {
		justifyContent: "center",
		alignItems: "center",
	},
	title: {
		fontFamily: FONT_FAMILY_REGULAR,
		paddingBottom: 4,
	},
	subtitle: {
		fontFamily: FONT_FAMILY_REGULAR,
		// color: theme.colors.textSecondary,
	},
	sectionTitle: {
		fontFamily: FONT_FAMILY_REGULAR,
		// color: theme.colors.textSecondary,
		// marginBottom: 10,
	},
	routerTitle: {
		fontFamily: FONT_FAMILY_REGULAR,
		// color: theme.colors.textSecondary,
		marginBottom: 20,
		textAlign: "center",
	},
	firstItem: {
		borderRadius: 24,
		// borderTopLeftRadius: 10,
		// borderTopRightRadius: 10,
	},
	lastItem: {
		borderRadius: 24,
		// borderBottomLeftRadius: 10,
		// borderBottomRightRadius: 10,
	},
	footer: {
		position: "absolute",
		bottom: 50,
		width: "100%",
		alignItems: "center",
	},
	backBtn: {
		borderRadius: 36,
		justifyContent: "center",
		alignItems: "center",
	},
	backText: {
		fontFamily: FONT_FAMILY_REGULAR,
		color: "#FFF",
	},
	cardTitle: {
		fontFamily: FONT_FAMILY_REGULAR,
		fontSize: rfFromPx(16),
	},
});

export default RouterUpdateSummary_Screen;
