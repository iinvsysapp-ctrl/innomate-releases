import {
	ActivityIndicator,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	ToastAndroid,
	Platform,
	PermissionsAndroid,
	Alert,
} from "react-native";
import { useSelector } from "react-redux";
import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { elementProps } from "../helper/elementid";
import ButtonComponent from "../components/btn_Component";
import { useLayoutEffect, useMemo, useState, useCallback } from "react";
import {
	epoch_To_Date_Conversion,
	fetchChildren,
	getFinalSelectedObject,
	getTopHierarchyListAPI,
} from "./helper";
import { useResponsive } from "../config/responsiveConvert";
import RadioList from "./Components/heirarchyFilterComponent";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import CalenderIcon_SVG from "./SvgIcon/calenderIconSvg";
import Excel_SVG from "./SvgIcon/excelSvg";
import { apiService } from "../Application_Configuration_Modules/api/api_service";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import ReactNativeBlobUtil from "react-native-blob-util";
import { APP_CONFIG, SUB_URL } from "../constants";
import uuid from "react-native-uuid";
import RNFS from "react-native-fs";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import {
	getDayEndEpoch,
	getDayStartEpoch,
	getMinSelectableDate,
	MAX_PAST_MONTHS_ALLOWED,
} from "./Utils";

const ExportStatistics_Screen = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const statisticsType = props?.statisticsType;
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const [nodes, setNodes] = useState([]);
	const [expandedIndex, setExpandedIndex] = useState(0);
	const [deviceInstallation, setDeviceInstallation] = useState(null);
	const [loading, setLoading] = useState(false);
	const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

	const [duration, setDuration] = useState({
		from: null,
		to: null,
		selected_type: "from",
	});

	const [interval, setInterval] = useState("day");
	const [isDownloading, setIsDownloading] = useState(false);

	const isPremisesSelected = useMemo(() => nodes.some((n) => n?.selected?._id), [nodes]);

	const isFromEnabled = isPremisesSelected && !!deviceInstallation?.installationEpoch;
	const isToEnabled = !!duration.from && isFromEnabled;
	const isIntervalEnabled = !!duration.from && !!duration.to && isToEnabled;

	let isDownloadDisabled = !(
		isPremisesSelected &&
		duration.from &&
		duration.to &&
		isIntervalEnabled
	);

	const requestPermissions = async () => {
		if (Platform.OS !== "android") return true;

		if (Platform.Version >= 33) {
			const granted = await PermissionsAndroid.request(
				PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
			);
			return granted === PermissionsAndroid.RESULTS.GRANTED;
		}
		return true;
	};

	const downLoadStatisticsExcel = async (filename) => {
		if (!filename) {
			toastShow("Invalid file name");
			return;
		}
		if (isDownloading) return; // prevent double click

		setIsDownloading(true);
		try {
			// await requestPermissions(); not needed
			// const { fs } = ReactNativeBlobUtil; not working

			//Ensure correct extension
			const safeFileName = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;

			const downloadUrl = `${APP_CONFIG.BASEURL1}/download-export-statistics/${safeFileName}`;

			const localPath =
				Platform.OS === "android"
					? `${RNFS.DownloadDirectoryPath}/${filename}`
					: `${RNFS.DocumentDirectoryPath}/${filename}`;

			let uuidString1 = uuid.v4();
			ReactNativeBlobUtil.config({
				fileCache: false,
				path: localPath,
				addAndroidDownloads: {
					useDownloadManager: true,
					notification: true,
					title: safeFileName,
					description: "Downloading Excel file",
					mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
					mediaScannable: true,
					path: localPath,
				},
			})
				.fetch("GET", downloadUrl, {
					"Content-Type": "application/json",
					"X-Request-Id": uuidString1,
				})
				.then(() => {
					toastShow("File has been downloaded successfully");
					props?.hideExport && props.hideExport();
					// navigation.goBack();
				})
				.catch((err) => {
					saveConsole("Export Statistics Download error", err);
					toastShow("Download failed, Please try again");
				});
		} catch (error) {
			saveConsole("Excel download error:", error);
			toastShow("Download failed, Please try again");
		} finally {
			setIsDownloading(false);
		}
	};

	const handleSubmit = async () => {
		if (isDownloadDisabled || isDownloading) return;
		try {
			const selectId = await getFinalSelectedObject(nodes);
			let location_id = selectId?.selected?._id;
			if (!selectId?.selected?._id) {
				location_id = selectId?.device_location_id;
			}
			const selectedDayStart = getDayStartEpoch(duration.from, deviceInstallation?.timezone);
			const selectedDayEnd = getDayEndEpoch(duration.to, deviceInstallation?.timezone);

			const payload = {
				baseUrl: APP_CONFIG.BASEURL1,
				url: SUB_URL.EXPORT_DEVICE_STATISTICS,
				method: "post",
				data: {
					from:
						deviceInstallation?.installationEpoch > selectedDayStart
							? Math.floor(deviceInstallation?.installationEpoch / 1000)
							: Math.floor(selectedDayStart / 1000),
					to: Math.floor(selectedDayEnd / 1000),
					from_formatted: duration.from,
					to_formatted: duration.to,
					export_for: statisticsType === "duration" ? "active_duration" : "energy_used",
					interval,
					selected_locations: [
						{
							location_id: location_id,
							device_ids: selectId?.device_id ? [selectId?.device_id] : [],
						},
					],
				},
			};
			setIsDownloading(true);

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				downLoadStatisticsExcel(response?.data?.filename);
			}
		} catch (error) {
			saveConsole("Export Statistics error", error);
			toastShow("Export failed");
			setIsDownloading(false);
		} finally {
			setIsDownloading(false);
		}
	};

	const handleConfirmDate = useCallback((date) => {
		setDatePickerVisibility(false);

		setDuration((prev) => {
			if (prev.selected_type === "to" && prev.from) {
				if (new Date(date) <= new Date(prev.from)) {
					toastShow("To date must be greater than From date");
					return prev;
				}
			}

			if (prev.selected_type === "from") {
				console.log("from date ", date);

				return {
					...prev,
					from: epoch_To_Date_Conversion(date),
					to: null,
				};
			}
			console.log("to date ", date);
			return {
				...prev,
				to: epoch_To_Date_Conversion(date),
			};
		});
	}, []);

	const handleSelect = async (index, selectedItem) => {
		const currentSelected = nodes[index]?.selected;
		setDuration({
			from: null,
			to: null,
			selected_type: "from",
		});

		if (currentSelected?._id === selectedItem._id) {
			const updatedNodes = [...nodes];
			updatedNodes[index].selected = null;
			updatedNodes.splice(index + 1);
			setNodes(updatedNodes);
			setDeviceInstallation(null);
			return;
		}

		const updatedNodes = [...nodes];
		updatedNodes[index].selected = selectedItem;
		updatedNodes.splice(index + 1);
		setNodes(updatedNodes);
		setExpandedIndex(null);
		setDeviceInstallation(null); // reset on hierarchy change
		if (nodes[index]?.isSwitchLevel) {
			// setIsSwitchSelected(true);
			return; // No further action needed after switch selection
		}
		// Handle switch dropdown (after selecting a device)
		if (nodes[index]?.isDeviceSelection && selectedItem.options) {
			// setNodes((prev) => [
			// 	...prev,
			// 	{
			// 		_id: `${selectedItem._id}`,
			// 		label: `List of ${selectedItem.name}`,
			// 		options: selectedItem.options, // Already normalized switches
			// 		selected: null,
			// 		isSwitchLevel: true,
			// 	},
			// ]);
			setDeviceInstallation({
				timezone: selectedItem?.timezone,
				installationEpoch: selectedItem?.installationEpoch,
			});
			// setExpandedIndex(index + 1);
			return;
		}

		if (selectedItem?.leaf === true) {
			setLoading(true);
			const deviceData = await fetchChildren(
				selectedItem._id,
				shareScreenInfo?.user_id,
				shareScreenInfo?.isSharedScreen,
			);
			setLoading(false);

			if (deviceData?.data?.length > 0) {
				const deviceOptions = deviceData.data.map((device) => ({
					_id: device.device_id,
					name: device.nick_name,
					timezone: device.timezone,
					installationEpoch: device.installationEpoch,
					options: device.switches.map((s) => ({
						_id: s.switch_id,
						name: s.switch_name,
						type: s.switch_type,
						image: s.switch_image,
					})),
				}));

				setDeviceInstallation({
					timezone: deviceData.timezone,
					installationEpoch: deviceData.installationEpoch,
				});

				setNodes((prev) => [
					...prev,
					{
						_id: selectedItem._id,
						label: "Select Device",
						options: deviceOptions,
						selected: null,
						isDeviceSelection: true,
					},
				]);

				setExpandedIndex(index + 1);
			}
			return;
		}

		setLoading(true);
		const children = await fetchChildren(
			selectedItem._id,
			shareScreenInfo?.user_id,
			shareScreenInfo?.isSharedScreen,
		);
		setLoading(false);

		if (children?.data?.length > 0) {
			console.log("children", children);
			setDeviceInstallation({
				timezone: children.timezone,
				installationEpoch: children.installationEpoch,
			});

			setNodes((prev) => [
				...prev,
				{
					_id: selectedItem._id,
					label: `List of ${children.data[0].type}`,
					options: children.data,
					selected: null,
				},
			]);

			setExpandedIndex(index + 1);
		}
	};

	const getTopHierarchyList = async () => {
		const data = await getTopHierarchyListAPI(shareScreenInfo);
		if (!data || data.length === 0) return;
		setNodes([
			{
				id: "root",
				label: `List of ${data[0]?.type}`,
				options: data,
				selected: null,
			},
		]);
	};

	useLayoutEffect(() => {
		getTopHierarchyList();
	}, []);

	const styles = StyleSheet.create({
		screenWrapper: { flex: 1, justifyContent: "space-between" },
		flexGrowBox: { maxHeight: "45%" },
		subtitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#797979",
			marginVertical: hpFromPx(10),
		},
		dateContainer: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		dateButtonContainer: {
			backgroundColor: "#FFF",
			flexDirection: "row",
			alignItems: "center",
			gap: wpFromPx(10),
			borderRadius: 10,
			paddingHorizontal: wpFromPx(isTablet ? 30 : 12),
			paddingVertical: hpFromPx(isTablet ? 20 : 14),
		},
		placeHolderText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: app_theme.text,
		},
		intervalContainer: {
			height: hpFromPx(isTablet ? 60 : 50),
			flexDirection: "row",
			width: "50%",
			justifyContent: "space-evenly",
			alignItems: "center",
			borderRadius: 10,
			borderColor: PRIMARY_COLOR,
			borderWidth: 1,
			overflow: "hidden",
		},
		intervalButton: {
			height: "100%",
			width: "50%",
			alignItems: "center",
			justifyContent: "center",
		},
		intevalText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		excelContainer: {
			backgroundColor: "#FFF",
			height: hpFromPx(isTablet ? 70 : 60),
			borderRadius: 10,
			flexDirection: "row",
			alignItems: "center",
			gap: wpFromPx(10),
			paddingHorizontal: wpFromPx(12),
		},
		excelText: {
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
	});

	if (isDownloading) {
		return (
			<View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
				<ActivityIndicator size="large" color={PRIMARY_COLOR} />
				<Text
					style={{
						textAlign: "center",
						marginTop: 8,
						color: app_theme.text,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 22 : 18),
					}}
				>
					{`Downloading report...`}
				</Text>
			</View>
		);
	}

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: app_theme.background }}>
			{/* <BackIcon_Component title="Download Report" navigation={navigation} /> */}

			<View style={{ flex: 1 }}>
				<Text style={styles.subtitle}>Select Premises</Text>

				<View style={styles.flexGrowBox}>
					<ScrollView showsVerticalScrollIndicator={false}>
						{nodes.map((node, index) => (
							<RadioList
								key={node.label}
								node={node}
								isExpanded={expandedIndex === index}
								toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
								onSelect={(item) => handleSelect(index, item)}
								app_theme={app_theme}
							/>
						))}
						{loading && <ActivityIndicator />}
					</ScrollView>
				</View>

				<Text style={styles.subtitle}>Select Duration</Text>

				<View style={styles.dateContainer}>
					<TouchableOpacity
						disabled={!isFromEnabled}
						onPress={() => {
							setDuration((p) => ({
								...p,
								selected_type: "from",
								to: null,
							}));
							setDatePickerVisibility(true);
						}}
						style={[
							styles.dateButtonContainer,
							{ opacity: isFromEnabled ? 1 : 0.4, backgroundColor: app_theme.profileBoxColor },
						]}
					>
						<Text style={styles.placeHolderText}>{duration.from || "DD / MM / YYYY"}</Text>
						<CalenderIcon_SVG />
					</TouchableOpacity>

					<Text style={[styles.placeHolderText, { fontFamily: FONT_FAMILY_BOLD }]}>To</Text>

					<TouchableOpacity
						disabled={!isToEnabled}
						onPress={() => {
							setDuration((p) => ({ ...p, selected_type: "to" }));
							setDatePickerVisibility(true);
						}}
						style={[
							styles.dateButtonContainer,
							{ opacity: isToEnabled ? 1 : 0.4, backgroundColor: app_theme.profileBoxColor },
						]}
					>
						<Text style={styles.placeHolderText}>{duration.to || "DD / MM / YYYY"}</Text>
						<CalenderIcon_SVG />
					</TouchableOpacity>
				</View>

				<Text style={styles.subtitle}>Select Interval</Text>

				<View
					style={[
						styles.intervalContainer,
						{ width: statisticsType === "duration" ? "25%" : "50%" },
					]}
				>
					<TouchableOpacity
						disabled={!isIntervalEnabled}
						style={[
							styles.intervalButton,
							{
								backgroundColor:
									interval === "day" && isIntervalEnabled ? PRIMARY_COLOR : "transparent",
								opacity: isIntervalEnabled ? 1 : 0.4,
								width: statisticsType === "duration" ? "100%" : "50%",
							},
						]}
						onPress={() => setInterval("day")}
					>
						<Text
							style={[
								styles.intevalText,
								{
									color: interval === "day" && isIntervalEnabled ? "#FFF" : app_theme.text,
								},
							]}
						>
							Day
						</Text>
					</TouchableOpacity>
					{statisticsType !== "duration" && (
						<TouchableOpacity
							disabled={!isIntervalEnabled}
							style={[
								styles.intervalButton,
								{
									backgroundColor:
										interval === "month" && isIntervalEnabled ? PRIMARY_COLOR : "transparent",
									opacity: isIntervalEnabled ? 1 : 0.4,
								},
							]}
							onPress={() => setInterval("month")}
						>
							<Text
								style={[styles.intevalText, { color: interval === "month" ? "#FFF" : app_theme.text }]}
							>
								Month
							</Text>
						</TouchableOpacity>
					)}
				</View>

				<Text style={styles.subtitle}>File Format</Text>

				<View style={[styles.excelContainer, { backgroundColor: app_theme.profileBoxColor }]}>
					<Excel_SVG />
					<Text style={[styles.excelText, { color: app_theme.text }]}>
						Excel (xlsx)
						{/* {epoch_To_Date_Conversion(Date.now())} */}
					</Text>
				</View>

				<View style={{ marginTop: hpFromPx(20) }}>
					<ButtonComponent
						buttonName={isDownloading ? "Downloading..." : "Download Report"}
						onPress={handleSubmit}
						disabled={isDownloadDisabled || isDownloading}
					/>
				</View>

				{/* <DateTimePickerModal
					isVisible={isDatePickerVisible}
					mode="date"
					minimumDate={
						duration.selected_type === "to" && duration.from
							? new Date(duration.from)
							: deviceInstallation?.installationEpoch
							? new Date(deviceInstallation.installationEpoch)
							: undefined
					}
					maximumDate={new Date()}
					onConfirm={handleConfirmDate}
					onCancel={() => setDatePickerVisibility(false)}
				/> */}
				<DateTimePickerModal
					isVisible={isDatePickerVisible}
					mode="date"
					minimumDate={
						duration.selected_type === "to" && duration.from
							? new Date(duration.from)
							: getMinSelectableDate(MAX_PAST_MONTHS_ALLOWED, deviceInstallation?.installationEpoch)
					}
					accentColor={PRIMARY_COLOR}
					textColor="#797979"
					maximumDate={new Date()}
					onConfirm={handleConfirmDate}
					onCancel={() => setDatePickerVisibility(false)}
				/>
			</View>
		</SafeAreaView>
	);
};

export default ExportStatistics_Screen;
