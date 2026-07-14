import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
	FlatList,
	Keyboard,
	KeyboardAvoidingView,
	Platform,
	SafeAreaView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { hpFromPx, wpFromPx } from "../config/responsiveConvert";
import { useDispatch, useSelector } from "react-redux";
import HeaderComponent from "./header_component";
import { height, width } from "../config/theme";
import SearchIcon from "../assets/Svg/SearchIcon";
import CancelIcon from "../assets/Svg/CancelSVG";
import TimeZonePopUp from "./TimeZonePopup";
import { TimeSyncStatus } from "../Application_Configuration_Modules/commonFunctions/Listeners";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import {
	getAllDeviceList,
	getDeviceTimeZone,
	setDeviceTimeZone,
	elementProps,
	apiService,
	updateDeviceSettings,
	DialogService,
} from "@packages/shared";
import { useTheme } from "@packages/shared/theme";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";

// Static styles hoisted out of render — StyleSheet.create was being called on
// every render (all values are constants; the isTablet branch resolved to 50
// either way).
const styles = StyleSheet.create({
	container: {
		flex: 1,
	},
	listouter: {
		height: height * 0.065,
		paddingHorizontal: hpFromPx(25),
		marginBottom: hpFromPx(3),
		alignItems: "flex-start",
		justifyContent: "center",
	},
	input: {
		flex: 1,
		paddingVertical: 0,
		fontSize: 15,
		marginLeft: wpFromPx(10),
	},
	inputContainer: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: BORDER_RADIUS.sm,
		marginVertical: hpFromPx(15),
		paddingHorizontal: hpFromPx(width * 0.05),
		height: hpFromPx(50),
	},
});

// Memoized row so that typing in the search box (which re-renders the screen)
// doesn't re-render every already-rendered region row. Only rows whose props
// (item / isFirst / isLast / theme / handler) actually change re-render.
const RegionRow = React.memo(({ item, isFirst, isLast, appTheme, onSelect }) => (
	<TouchableOpacity
		{...elementProps("RegionList_Button2")}
		style={[
			styles.listouter,
			{
				backgroundColor: appTheme.alertButtonTextColor,
				borderTopEndRadius: isFirst ? BORDER_RADIUS.sm : 3,
				borderTopStartRadius: isFirst ? BORDER_RADIUS.sm : 3,
				borderBottomEndRadius: isLast ? BORDER_RADIUS.sm : 3,
				borderBottomStartRadius: isLast ? BORDER_RADIUS.sm : 3,
			},
		]}
		onPress={() => onSelect(item)}
	>
		<Text style={[styles.item, { color: appTheme.text }]}>{item.countryName}</Text>
	</TouchableOpacity>
));

const EmptyRegions = () => (
	<View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
		<Text style={{ color: "#888", fontSize: 16 }}>No regions found</Text>
	</View>
);

const RegionList = ({ route, navigation }) => {
	const { timeZoneData, access } = route?.params || {};

	const deviceIndex = timeZoneData?.index ?? -1;
	const serial_no = timeZoneData?.serial_no;
	const region = timeZoneData?.region;

	const dispatch = useDispatch();
	const [search, setSearch] = useState("");
	const [data, setData] = useState([]);
	const [filteredData, setFilteredData] = useState([]);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { theme } = useTheme();

	const getTimeZoneList = async () => {
		let payload = {
			baseUrl: "https://api.timezonedb.com",
			url: "/v2.1/list-time-zone?key=U82VVOG7KO06&format=json",
			method: "get",
		};
		let response = await apiService(payload);
		if (response?.data?.status === "OK") {
			const zones = response.data.zones || [];
			setData(zones);
			setFilteredData([...new Map(zones.map((item) => [item.countryName, item])).values()]);
		}
	};

	useEffect(() => {
		getTimeZoneList();
	}, []);

	const filteredList = useMemo(() => {
		if (!search.trim()) return filteredData;
		const lowerSearch = search.toLowerCase();
		return filteredData.filter((item) => item.countryName?.toLowerCase().includes(lowerSearch));
	}, [search, filteredData]);

	// Heavy selection logic kept in one stable handler (was recreated per row,
	// per render, inside the inline renderItem).
	const handleSelect = useCallback(
		(item) => {
			Keyboard.dismiss();
			const params_data = data.filter((z) => z.countryName === item.countryName);

			if (region != item.countryName) {
				if (params_data.length > 1) {
					navigation.navigate("TimeZoneList", {
						data: params_data.filter((z) => z.countryName === item.countryName),
						region: item.countryName,
						deviceIndex,
						serial_no,
						access,
						initialTimeZone: item.zoneName,
					});
				} else {
					DialogService.show({
						model: 7,
						ispopup: false,
						notClosePopup: true,
						but2Func: async () => {
							try {
								if (region != item.countryName) {
									let data = {
										offset: item.gmtOffset,
										time_zone: 0,
										serial_no: serial_no,
									};

									await TimeSyncStatus(data, 1);
									let payload = {
										url: "devices/deviceDetials",
										data: {
											serial_no: data.serial_no,
											name: getAllDeviceList()[deviceIndex]?.name,
											region: item.countryName,
											timezone: item.zoneName,
										},
									};

									const response = await apiService(payload);
									if (response?.status >= 200 && response?.status <= 299) {
										let updateData = {
											serial_no: serial_no,
											settings: {
												region: item.countryName,
												timezone: item.zoneName,
											},
										};
										dispatch(updateDeviceSettings(updateData));
										toastShow("Timezone updated successfully");
										let deviceTimeZone = getDeviceTimeZone();
										setDeviceTimeZone({
											installationEpoch: deviceTimeZone?.installationEpoch,
											timezone: item?.zoneName,
										});
										navigation.navigate("SettingConfiguration", {
											voltageType: "Time Zone Configuration",
											selectedDeviceIndex: deviceIndex,
											serial_no: serial_no,
											access: access,
										});
									}
								}
							} catch (error) {
								//console.error("Errrrrrrrrrrrrrrrrr", error);
							}
						},
						component: TimeZonePopUp,
					});
				}
			} else {
				toastShow("You cannot select the same Region.");
			}
		},
		[data, region, deviceIndex, serial_no, access, navigation, dispatch],
	);

	const renderRegionItem = useCallback(
		({ item, index }) => (
			<RegionRow
				item={item}
				isFirst={index === 0}
				isLast={index === filteredList.length - 1}
				appTheme={app_theme}
				onSelect={handleSelect}
			/>
		),
		[filteredList.length, app_theme, handleSelect],
	);

	const keyExtractor = useCallback((item, index) => item.zoneName || index.toString(), []);

	return (
		<SafeAreaView
			{...elementProps("RegionList_Container")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<HeaderComponent navigation={navigation} showMenu={true} title={"Region"} />
			<KeyboardAvoidingView
				style={{ flex: 1, paddingHorizontal: hpFromPx(MOBILE_SCREEN_PADDING) }}
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
			>
				<View style={[styles.inputContainer, { backgroundColor: app_theme.alertButtonTextColor }]}>
					<SearchIcon />
					<TextInput
						{...elementProps("RegionList_Searchinput_Input")}
						style={[styles.input, { color: app_theme.secondaryColor }]}
						value={search}
						onChangeText={setSearch}
						placeholder={"Search by country or region"}
						placeholderTextColor="#8E8E93"
						returnKeyType="search"
						autoCorrect={false}
						autoCapitalize="none"
						accessible
						accessibilityLabel="Search input"
					/>
					{!!search && (
						<TouchableOpacity
							{...elementProps("RegionList_Button1")}
							onPress={() => setSearch("")}
							hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
						>
							<CancelIcon />
						</TouchableOpacity>
					)}
				</View>
				<TouchableWithoutFeedback onPress={() => Keyboard.dismiss()}>
					<View
						style={{
							width: "100%",
							flexDirection: "column",
							alignItems: "flex-start",
							justifyContent: "center",
						}}
					>
						<Text style={{ marginVertical: hpFromPx(10), color: app_theme.secondaryColor }}>
							Choose Your Region
						</Text>
					</View>
				</TouchableWithoutFeedback>

				<View style={{ flex: 1 }}>
					<FlatList
						style={{ flex: 1 }}
						data={filteredList}
						keyExtractor={keyExtractor}
						keyboardShouldPersistTaps="handled"
						keyboardDismissMode="on-drag"
						showsVerticalScrollIndicator={false}
						removeClippedSubviews={false}
						initialNumToRender={12}
						maxToRenderPerBatch={12}
						windowSize={11}
						ListEmptyComponent={EmptyRegions}
						contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
						renderItem={renderRegionItem}
					/>
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default RegionList;
