import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	ActivityIndicator,
	ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useSelector } from "react-redux";
import {
	CHILD_FONT_SIZE,
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	PRIMARY_COLOR,
	TEXT_FONT_SIZE,
} from "../../config/theme";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { SUB_URL } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { object } from "yup";
import ButtonComponent from "../../components/btn_Component";
import { elementProps } from "../../helper/elementid";
import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
const PressableEx = withPreventDoubleClick(TouchableOpacity);

const capitalizeFirstLetter = (str) => {
	if (!str) return "";
	return str.charAt(0).toUpperCase() + str.slice(1);
};
const fetchChildren = async (_id = null, user_id = null, share_status = null) => {
	return new Promise(async (resolve) => {
		const payload = {
			method: "get",
			url:
				_id != null
					? `${SUB_URL.ANALYTICS_GET_HIERARCHY}?location_id=${_id}&shared=${
							share_status ? true : false
					  }&assignedFrom=${user_id}`
					: `${SUB_URL.ANALYTICS_GET_HIERARCHY}?shared=false`,
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			resolve(response?.data);
		} else {
			resolve([]);
		}
	});
};
const fetchShareUserChildren = async (_id = null) => {
	return new Promise(async (resolve) => {
		const payload = {
			method: "post",
			url: SUB_URL.ANALYTICS_SHARE_HIERARCHY_LEVEL,
			data: {
				assignedFrom: _id,
			},
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			resolve(response?.data?.locations);
		} else {
			resolve([]);
		}
	});
};

const FilterScreen = ({
	filterData,
	onFilterSubmitFun,
	urlObject,
	onFilterReset,
	deviceInstallationEpoch,
}) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const [nodes, setNodes] = useState([]);
	const [expandedIndex, setExpandedIndex] = useState(0);
	const [loading, setLoading] = useState(false);
	const [isSwitchSelected, setIsSwitchSelected] = useState(false);
	const [deviceInstallation, setDeviceInstallation] = useState(
		urlObject ? deviceInstallationEpoch : null,
	);

	const handleSelect = async (index, selectedItem) => {
		const currentSelected = nodes[index]?.selected;

		// ✅ If user tapped the currently-selected item -> unselect it and remove deeper levels
		if (currentSelected?._id === selectedItem._id) {
			const updatedNodes = [...nodes];
			updatedNodes[index].selected = null;
			updatedNodes.splice(index + 1); // remove all nodes after current
			setNodes(updatedNodes);
			setExpandedIndex(null);
			return;
		}

		// ✅ Update current node selection and trim future levels
		const updatedNodes = [...nodes];
		updatedNodes[index].selected = selectedItem;
		updatedNodes.splice(index + 1); // remove all nodes after current
		setNodes(updatedNodes);
		setExpandedIndex(null);
		if (nodes[index]?.isSwitchLevel) {
			setIsSwitchSelected(true);
			return; // No further action needed after switch selection
		}
		// ✅ Handle switch dropdown (after selecting a device)
		if (nodes[index]?.isDeviceSelection && selectedItem.options) {
			setNodes((prev) => [
				...prev,
				{
					_id: `${selectedItem._id}`,
					label: `List of ${selectedItem.name}`,
					options: selectedItem.options, // Already normalized switches
					selected: null,
					isSwitchLevel: true,
				},
			]);
			setDeviceInstallation({
				timezone: selectedItem?.timezone,
				installationEpoch: selectedItem?.installationEpoch,
			});
			setExpandedIndex(index + 1);
			return;
		} else {
			setDeviceInstallation({
				timezone: "",
				installationEpoch: null,
			});
		}

		// ✅ If selected is a leaf → fetch devices
		if (selectedItem?.leaf === true) {
			setLoading(true);
			const deviceData = await fetchChildren(
				selectedItem._id,
				shareScreenInfo?.user_id,
				shareScreenInfo?.isSharedScreen,
			);
			setLoading(false);

			if (deviceData?.data?.length > 0) {
				const deviceOptions = deviceData?.data?.map((device) => ({
					_id: device.device_id,
					name: device.nick_name,
					node_type: device.node_type,
					timezone: device?.timezone,
					installationEpoch: device?.installationEpoch,
					options: device.switches.map((s) => ({
						_id: s?.switch_id,
						name: s?.switch_name,
						type: s?.switch_type,
						image: s?.switch_image,
						// node_type: s?.node_type,
					})),
				}));
				setDeviceInstallation({
					timezone: deviceData?.timezone,
					installationEpoch: deviceData?.installationEpoch,
				});
				setNodes((prev) => [
					...prev,
					{
						_id: `${selectedItem._id}`,
						label: `Select Device`,
						options: deviceOptions,
						selected: null,
						isDeviceSelection: true,
					},
				]);

				setExpandedIndex(index + 1);
			} else {
				setDeviceInstallation({
					timezone: "",
					installationEpoch: null,
				});
			}

			return;
		}

		// ✅ Else: fetch normal child hierarchy
		setLoading(true);
		const children = await fetchChildren(
			selectedItem._id,
			shareScreenInfo?.user_id,
			shareScreenInfo?.isSharedScreen,
		);
		setLoading(false);

		if (children?.data?.length > 0) {
			setDeviceInstallation({
				timezone: children?.timezone,
				installationEpoch: children?.installationEpoch,
			});
			setNodes((prev) => [
				...prev,
				{
					_id: selectedItem._id,
					//  label: `${capitalizeFirstLetter(children[0].type)} Children`,
					label: `List of ${capitalizeFirstLetter(children?.data[0]?.type)}`,
					options: children?.data,
					selected: null,
				},
			]);
			setExpandedIndex(index + 1);
		} else {
			setDeviceInstallation({
				timezone: "",
				installationEpoch: null,
			});
		}
	};

	//  const getFinalSelectedObject = () => {
	//   if (nodes.length === 0) return null;

	//   for (let i = nodes.length - 1; i >= 0; i--) {
	//    const node = nodes[i];
	//    if (node?.selected) return node.selected; // return full selected object
	//   }

	//   return null;
	//  };
	const getFinalSelectedObject = async () => {
		if (nodes.length === 0) return null;

		for (let i = nodes.length - 1; i >= 0; i--) {
			const node = nodes[i];

			// Switch is selected
			if (node?.isSwitchLevel && node?.selected && i > 0) {
				const deviceNode = nodes[i - 1];
				return {
					device_id: deviceNode?.selected?._id || null,
					switch_id: node.selected._id,
					//  node_type: node.selected.node_type,
					node_type: deviceNode?.selected?.node_type,
					is_switch_selected: true,
				};
			}

			// Device is selected
			if (node?.isDeviceSelection && node?.selected) {
				return {
					device_id: node.selected._id,
				};
			}

			// General selection (e.g. room, floor, etc.)
			if (node?.selected) {
				return {
					selected: node.selected,
				};
			}
		}

		return null;
	};

	const getTopHierarchyList = async () => {
		if (shareScreenInfo?.isSharedScreen) {
			let sharedChildren = await fetchShareUserChildren(shareScreenInfo?.user_id);
			if (sharedChildren?.length > 0) {
				// setDeviceInstallation({
				// 	timezone: children?.timezone,
				// 	installationEpoch: children?.installationEpoch,
				// });
				setNodes((prev) => [
					...prev,
					{
						id: null,
						label: `List of ${capitalizeFirstLetter(sharedChildren?.type)}`,
						options: sharedChildren,
						selected: null,
					},
				]);
				//  setExpandedIndex(index + 1);
			}
		} else {
			let children = await fetchChildren();
			if (children?.data?.length > 0) {
				// setDeviceInstallation({
				// 	timezone: children?.timezone,
				// 	installationEpoch: children?.installationEpoch,
				// });
				setNodes((prev) => [
					...prev,
					{
						id: null,
						label: `List of ${capitalizeFirstLetter(children?.data[0]?.type)}`,
						options: children?.data,
						selected: null,
					},
				]);
				//  setExpandedIndex(index + 1);
			}
		}
	};

	useEffect(() => {
		if (filterData.length) {
			setNodes([...filterData]);
		} else {
			getTopHierarchyList();
		}
	}, []);

	const submitFunc = async () => {
		var selectId = await getFinalSelectedObject();
		if (!deviceInstallation?.installationEpoch && !selectId?.is_switch_selected) {
			toastShow("No devices found for the selected location");
			return;
		}
		onFilterSubmitFun(selectId, nodes, isSwitchSelected, deviceInstallation);
	};

	const styles = StyleSheet.create({
		radioListContainer: {
			//   backgroundColor: "#fff",
			//   marginBottom: 8, // spacing between dropdowns
		},
		container: {
			flex: 1,
			// padding: 20,
			// backgroundColor: "#f2f2f2",
		},
		//  accordionBox: {
		//   //   backgroundColor: "#fff",
		// //   borderRadius: 10,
		// //   paddingVertical: 10,
		//   flexGrow: 1,
		//   gap: 2,
		//  },
		screenWrapper: {
			flex: 1,
			justifyContent: "flex-start",
		},

		flexGrowBox: {
			flex: 1,
			marginBottom: hpFromPx(20), // spacing above button
		},

		accordionBox: {
			//   paddingVertical: 10,
			gap: 2,
		},
		header: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			// paddingTop: hpFromPx(16),
			// paddingBottom: hpFromPx(16),
			height: hpFromPx(isTablet ? 70 : 56),
			paddingLeft: wpFromPx(28),
			paddingRight: wpFromPx(22),
			// backgroundColor: "#fff",
			//   borderRadius: 10,
		},
		title: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#23262A",
			fontFamily: FONT_FAMILY_BOLD,
		},
		itemContainer: {
			flexDirection: "row",
			// paddingTop: hpFromPx(16),
			// paddingBottom: hpFromPx(16),
			height: hpFromPx(58),
			paddingLeft: wpFromPx(28),
			paddingRight: wpFromPx(22),
			// paddingVertical: 12,
			// paddingHorizontal: 20,
			alignItems: "center",
			justifyContent: "space-between",

			borderRadius: 10,
		},
		itemText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			// marginTop: hpFromPx(6),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		radioOuter: {
			width: wpFromPx(24),
			height: wpFromPx(24),
			borderRadius: wpFromPx(12),
			borderWidth: 1,
			borderColor: PRIMARY_COLOR,
			alignItems: "center",
			justifyContent: "center",
		},
		radioOuterActive: {
			borderColor: "#c29b6b",
		},
		radioInner: {
			width: wpFromPx(16),
			height: wpFromPx(16),
			borderRadius: wpFromPx(8),
			backgroundColor: PRIMARY_COLOR,
		},
		doneButton: {
			backgroundColor: "#c29b6b",
			borderRadius: 8,
			paddingVertical: 14,
			//   marginTop: 20,
			alignItems: "center",
		},
		doneButtonText: {
			color: "#fff",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(TEXT_FONT_SIZE),
		},
		screenWrapper: {
			flex: 1,
			justifyContent: "space-between",
		},
		main_view: {
			height: hpFromPx(isTablet ? 62 : 55),
			width: wpFromPx(isTablet ? 460 : 380),
			alignSelf: "center",
		},
		button_view: {
			alignItems: "center",
			justifyContent: "center",
			width: wpFromPx(isTablet ? 460 : 380),
			height: hpFromPx(isTablet ? 62 : 55),
			width: "100%",
			backgroundColor: PRIMARY_COLOR,
			borderRadius: 10,
			borderWidth: 1,
			borderColor: PRIMARY_COLOR,
		},
		button_text: {
			fontFamily: FONT_FAMILY_BOLD,
			color: "white",
			fontSize: rfFromPx(isTablet ? 22 : 16),
		},
	});

	const RadioList = ({
		node,
		isExpanded,
		toggleExpand,
		onSelect,
		isFirstNode,
		isLastNode,
		app_theme,
	}) => {
		//  const displayData = [{ name: "Select All", isSelectAll: true }, ...node.options];
		const displayData = [...node.options];

		return (
			<View
				{...elementProps(`RadioListContainer_${node.label}`)}
				style={[
					styles.radioListContainer,
					{
						borderTopLeftRadius: isFirstNode ? 10 : 0,
						borderTopRightRadius: isFirstNode ? 10 : 0,
						borderBottomLeftRadius: isLastNode ? 10 : 0,
						borderBottomRightRadius: isLastNode ? 10 : 0,
						overflow: "hidden", // keeps radius clipping clean
					},
				]}
			>
				<TouchableOpacity
					style={[
						styles.header,
						{
							backgroundColor: app_theme.profileBoxColor,
						},
					]}
					onPress={toggleExpand}
					{...elementProps(`FilterHeader_${node.label}`)}
				>
					{/* <Text
     style={[
      styles.title,
      {
       color: PRIMARY_COLOR,
      },
     ]}
    >
     {node.selected
      ? capitalizeFirstLetter(node.selected.name)
      : capitalizeFirstLetter(node.label)}
    </Text> */}
					{node.selected ? (
						<Text
							{...elementProps(`FilterHeaderText_Selected_${node.selected.name}`)}
							style={[
								styles.title,
								{
									color: app_theme.text,
								},
							]}
						>
							{capitalizeFirstLetter(node.selected.name)}
						</Text>
					) : (
						<Text
							{...elementProps(`FilterHeaderText_${node.label}`)}
							style={[
								styles.title,
								{
									color: PRIMARY_COLOR,
									fontSize: rfFromPx(isTablet ? 18 : 14),
								},
							]}
						>
							{capitalizeFirstLetter(node?.label)}
						</Text>
					)}
					<Icon name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#555" />
				</TouchableOpacity>
				<View
					style={{
						gap: 2,
					}}
					{...elementProps(`FilterItemsWrapper_${node.label}`)}
				>
					{isExpanded &&
						displayData.map((item, index) => {
							const isSelected = node.selected?.name === item.name;
							const isFirst = index === 0;
							const isLast = index === displayData.length - 1;
							return (
								<TouchableOpacity
									key={index}
									style={[
										styles.itemContainer,
										{
											// borderTopLeftRadius: isFirst ? 10 : 0,
											// borderTopRightRadius: isFirst ? 10 : 0,
											// borderBottomLeftRadius: isLast ? 10 : 0,
											// borderBottomRightRadius: isLast ? 10 : 0,
											backgroundColor: app_theme.profileBoxColor,
										},
									]}
									onPress={() => onSelect(item)}
									{...elementProps(`FilterItem_${node.label}_${item.name}`)}
								>
									<Text
										{...elementProps(`FilterItemText_${node.label}_${item.name}`)}
										style={[
											styles.itemText,
											{
												color: app_theme.text,
											},
										]}
									>
										{capitalizeFirstLetter(item.name)}
									</Text>
									<View
										{...elementProps(`RadioOuter_${node.label}_${item.name}`)}
										style={[styles.radioOuter, isSelected && styles.radioOuterActive]}
									>
										{isSelected && (
											<View
												{...elementProps(`RadioInner_${node.label}_${item.name}`)}
												style={styles.radioInner}
											/>
										)}
									</View>
								</TouchableOpacity>
							);
						})}
				</View>
			</View>
		);
	};
	return (
		<View {...elementProps("FilterScreen_MainContainer")} style={[styles.container]}>
			{nodes.length ? (
				<View {...elementProps("FilterScreen_ContentWrapper")} style={styles.screenWrapper}>
					{/* <View>
            <Text
              style={{
                color: app_theme.text,
                fontSize: rfFromPx(isTablet ? 18 : 14),
                fontFamily: FONT_FAMILY_BOLD,
                marginBottom: hpFromPx(10),
              }}
            >

              {capitalizeFirstLetter(nodes[0]?.label)}
            </Text>
          </View> */}
					<View {...elementProps("FilterScreen_FlexGrowBox")} style={styles.flexGrowBox}>
						<ScrollView
							{...elementProps("FilterScreen_ScrollView")}
							contentContainerStyle={styles.accordionBox}
							keyboardShouldPersistTaps="handled"
							showsVerticalScrollIndicator={false}
						>
							{nodes.map((node, index) => (
								<RadioList
									{...elementProps(`RadioList_${node.label}`)}
									key={node.id}
									node={node}
									isExpanded={expandedIndex === index}
									toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
									onSelect={(item) => handleSelect(index, item)}
									isFirstNode={index === 0}
									isLastNode={index === nodes.length - 1}
									app_theme={app_theme}
								/>
							))}
							{loading && <ActivityIndicator size="small" color="#c29b6b" />}
						</ScrollView>
					</View>

					{/* <TouchableOpacity style={styles.doneButton} onPress={submitFunc}>
            <Text
              style={[
                styles.doneButtonText,
                {
                  color: app_theme.alertButtonTextColor,
                },
              ]}
            >
              Done
            </Text>
          </TouchableOpacity> */}
					<View
						{...elementProps("FilterScreen_DoneButtonWrapper")}
						style={{ paddingBottom: hpFromPx(30), gap: 10 }}
					>
						<ButtonComponent
							{...elementProps("FilterScreen_DoneButton")}
							buttonName={"Done"}
							onPress={submitFunc}
							loader={false}
						/>
						{urlObject && (
							<PressableEx
								{...elementProps(`ResetButton`)}
								onPress={() => onFilterReset()}
								style={[
									styles.button_view,
									{
										backgroundColor: app_theme.profileBoxColor,
										alignSelf: "center",
										width: wpFromPx(isTablet ? 460 : 380),
									},
								]}
							>
								<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
									<Text style={[styles.button_text, { color: PRIMARY_COLOR }]}>{"Filter Reset"}</Text>
								</View>
							</PressableEx>
						)}
					</View>
				</View>
			) : (
				<>
					<View
						{...elementProps("FilterScreen_NoDeviceFoundWrapper")}
						style={{
							flex: 1,
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<Text
							{...elementProps("FilterScreen_NoDeviceFoundText")}
							style={{
								color: app_theme.text,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: rfFromPx(16),
								fontWeight: "400",
							}}
						>
							{"No device found"}
						</Text>
					</View>
				</>
			)}
		</View>
	);

	//  return (
	//   <View style={styles.container}>
	//    <View style={styles.accordionBox}>
	//     {nodes.map((node, index) => (
	//      <RadioList
	//       key={node.id}
	//       node={node}
	//       isExpanded={expandedIndex === index}
	//       toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
	//       onSelect={(item) => handleSelect(index, item)}
	//      />
	//     ))}
	//     {loading && <ActivityIndicator size="small" color="#c29b6b" />}
	//    </View>

	//    <TouchableOpacity style={styles.doneButton} onPress={submitFunc}>
	//     <Text style={styles.doneButtonText}>Done</Text>
	//    </TouchableOpacity>
	//   </View>
	//  );
};

export default FilterScreen;
