// import React, { useEffect, useState } from "react";
// import {
// 	View,
// 	Text,
// 	TouchableOpacity,
// 	StyleSheet,
// 	ActivityIndicator,
// 	ScrollView,
// } from "react-native";
// import Icon from "react-native-vector-icons/Feather";
// import { useSelector } from "react-redux";
// import { FONT_FAMILY_REGULAR } from "../config/theme";
// import { hpFromPx, rfFromPx } from "../config/responsiveConvert";
// import { SUB_URL } from "../constants";
// import { apiService } from "../Application_Configuration_Modules/api/api_service";
// import { object } from "yup";

// const fetchChildren = async (_id = null) => {
// 	return new Promise(async (resolve) => {
// 		const payload = {
// 			method: "get",
// 			url:
// 				_id != null
// 					? `${SUB_URL.ANALYTICS_GET_HIERARCHY}?location_id=${_id}`
// 					: SUB_URL.ANALYTICS_GET_HIERARCHY,
// 		};

// 		const response = await apiService(payload);

// 		if (response?.status >= 200 && response?.status <= 299) {
// 			resolve(response.data?.data);
// 		} else {
// 			resolve([]);
// 		}
// 	});
// };

// const RadioList = ({
// 	node,
// 	isExpanded,
// 	toggleExpand,
// 	onSelect,
// 	isFirstNode,
// 	isLastNode,
// 	app_theme,
// }) => {
// 	//  const displayData = [{ name: "Select All", isSelectAll: true }, ...node.options];
// 	const displayData = [...node.options];

// 	return (
// 		<View
// 			style={[
// 				styles.radioListContainer,
// 				{
// 					borderTopLeftRadius: isFirstNode ? 10 : 0,
// 					borderTopRightRadius: isFirstNode ? 10 : 0,
// 					borderBottomLeftRadius: isLastNode ? 10 : 0,
// 					borderBottomRightRadius: isLastNode ? 10 : 0,
// 					overflow: "hidden", // keeps radius clipping clean
// 				},
// 			]}
// 		>
// 			<TouchableOpacity
// 				style={[
// 					styles.header,
// 					{
// 						backgroundColor: app_theme.profileBoxColor,
// 					},
// 				]}
// 				onPress={toggleExpand}
// 			>
// 				<Text
// 					style={[
// 						styles.title,
// 						{
// 							color: app_theme.text,
// 						},
// 					]}
// 				>
// 					{node.selected ? node.selected.name : node.label}
// 				</Text>
// 				<Icon name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#555" />
// 			</TouchableOpacity>
// 			<View
// 				style={{
// 					gap: 2,
// 				}}
// 			>
// 				{isExpanded &&
// 					displayData.map((item, index) => {
// 						const isSelected = node.selected?.name === item.name;
// 						const isFirst = index === 0;
// 						const isLast = index === displayData.length - 1;
// 						return (
// 							<TouchableOpacity
// 								key={index}
// 								style={[
// 									styles.itemContainer,
// 									{
// 										borderTopLeftRadius: isFirst ? 10 : 0,
// 										borderTopRightRadius: isFirst ? 10 : 0,
// 										borderBottomLeftRadius: isLast ? 10 : 0,
// 										borderBottomRightRadius: isLast ? 10 : 0,
// 										backgroundColor: app_theme.profileBoxColor,
// 									},
// 								]}
// 								onPress={() => onSelect(item)}
// 							>
// 								<Text
// 									style={[
// 										styles.itemText,
// 										{
// 											color: app_theme.text,
// 										},
// 									]}
// 								>
// 									{item.name}
// 								</Text>
// 								<View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
// 									{isSelected && <View style={styles.radioInner} />}
// 								</View>
// 							</TouchableOpacity>
// 						);
// 					})}
// 			</View>
// 		</View>
// 	);
// };

// const FilterScreen = ({ filterData, onFilterSubmitFun }) => {
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const [nodes, setNodes] = useState([]);

// 	const [expandedIndex, setExpandedIndex] = useState(0);
// 	const [loading, setLoading] = useState(false);

// 	//  const handleSelect = async (index, selectedItem) => {
// 	//   const currentSelected = nodes[index]?.selected;

// 	//   if (currentSelected?.id === selectedItem._id) {
// 	//    setExpandedIndex(null);
// 	//    return;
// 	//   }

// 	//   const updatedNodes = [...nodes];
// 	//   updatedNodes[index].selected = selectedItem;
// 	//   updatedNodes.splice(index + 1); // remove all nodes after current
// 	//   setNodes(updatedNodes);
// 	//   setExpandedIndex(null);

// 	//   if (nodes[index]?.isDeviceSelection && selectedItem.switches) {
// 	//    setNodes((prev) => [
// 	//     ...prev,
// 	//     {
// 	//      id: `${selectedItem.id}`,
// 	//      label: `${selectedItem.name} Switches`,
// 	//      options: selectedItem.switches.map((s) => ({
// 	//       id: s.switch_id,
// 	//       name: s.switch_name,
// 	//       type: s.switch_type,
// 	//       image: s.switch_image,
// 	//      })),
// 	//      selected: null,
// 	//      isSwitchLevel: true,
// 	//     },
// 	//    ]);

// 	//    setExpandedIndex(index + 1);
// 	//    return;
// 	//   }

// 	//   if (selectedItem?.leaf === true) {
// 	//    setLoading(true);
// 	//    const deviceData = await fetchChildren(selectedItem._id);
// 	//    setLoading(false);

// 	//    if (deviceData.length > 0) {
// 	//     // 1️⃣ Add dropdown for selecting a device
// 	//     const deviceOptions = deviceData.map((device) => ({
// 	//      id: device.device_id,
// 	//      name: device.nick_name,
// 	//      switches: device.switches, // Preserve for next level
// 	//     }));

// 	//     setNodes((prev) => [
// 	//      ...prev,
// 	//      {
// 	//       id: `${selectedItem._id}_device_selector`,
// 	//       label: `Select Device`,
// 	//       options: deviceOptions,
// 	//       selected: null,
// 	//       isDeviceSelection: true,
// 	//      },
// 	//     ]);

// 	//     setExpandedIndex(index + 1);
// 	//    }

// 	//    return;
// 	//   }

// 	//   setLoading(true);

// 	//   const children = await fetchChildren(selectedItem._id);

// 	//   setLoading(false);

// 	//   if (children.length > 0) {
// 	//    setNodes((prev) => [
// 	//     ...prev,
// 	//     {
// 	//      id: selectedItem.id,
// 	//      label: `${capitalizeFirstLetter(children[0].type)} Children`,
// 	//      options: children,
// 	//      selected: null,
// 	//     },
// 	//    ]);
// 	//    setExpandedIndex(index + 1);
// 	//   }
// 	//  };
// 	const handleSelect = async (index, selectedItem) => {
// 		const currentSelected = nodes[index]?.selected;

// 		// ✅ Avoid reselecting the same item
// 		if (currentSelected?._id === selectedItem._id) {
// 			setExpandedIndex(null);
// 			return;
// 		}

// 		// ✅ Update current node selection and trim future levels
// 		const updatedNodes = [...nodes];
// 		updatedNodes[index].selected = selectedItem;
// 		updatedNodes.splice(index + 1); // remove all nodes after current
// 		setNodes(updatedNodes);
// 		setExpandedIndex(null);
// 		if (nodes[index]?.isSwitchLevel) return;
// 		// ✅ Handle switch dropdown (after selecting a device)
// 		if (nodes[index]?.isDeviceSelection && selectedItem.options) {
// 			setNodes((prev) => [
// 				...prev,
// 				{
// 					_id: `${selectedItem._id}`,
// 					label: `${selectedItem.name} Switches`,
// 					options: selectedItem.options, // Already normalized switches
// 					selected: null,
// 					isSwitchLevel: true,
// 				},
// 			]);
// 			setExpandedIndex(index + 1);
// 			return;
// 		}

// 		// ✅ If selected is a leaf → fetch devices
// 		if (selectedItem?.leaf === true) {
// 			setLoading(true);
// 			const deviceData = await fetchChildren(selectedItem._id);
// 			setLoading(false);

// 			if (deviceData.length > 0) {
// 				const deviceOptions = deviceData.map((device) => ({
// 					_id: device.device_id,
// 					name: device.nick_name,
// 					options: device.switches.map((s) => ({
// 						_id: s.switch_id,
// 						name: s.switch_name,
// 						type: s.switch_type,
// 						image: s.switch_image,
// 					})),
// 				}));

// 				setNodes((prev) => [
// 					...prev,
// 					{
// 						_id: `${selectedItem._id}`,
// 						label: `Select Device`,
// 						options: deviceOptions,
// 						selected: null,
// 						isDeviceSelection: true,
// 					},
// 				]);

// 				setExpandedIndex(index + 1);
// 			}

// 			return;
// 		}

// 		// ✅ Else: fetch normal child hierarchy
// 		setLoading(true);
// 		const children = await fetchChildren(selectedItem._id);
// 		setLoading(false);

// 		if (children.length > 0) {
// 			setNodes((prev) => [
// 				...prev,
// 				{
// 					_id: selectedItem._id,
// 					label: `${capitalizeFirstLetter(children[0].type)} Children`,
// 					options: children,
// 					selected: null,
// 				},
// 			]);
// 			setExpandedIndex(index + 1);
// 		}
// 	};

// 	//  const getFinalSelectedObject = () => {
// 	//   if (nodes.length === 0) return null;

// 	//   for (let i = nodes.length - 1; i >= 0; i--) {
// 	//    const node = nodes[i];
// 	//    if (node?.selected) return node.selected; // return full selected object
// 	//   }

// 	//   return null;
// 	//  };
// 	const getFinalSelectedObject = () => {
// 		if (nodes.length === 0) return null;

// 		for (let i = nodes.length - 1; i >= 0; i--) {
// 			const node = nodes[i];

// 			// Switch is selected
// 			if (node?.isSwitchLevel && node?.selected && i > 0) {
// 				const deviceNode = nodes[i - 1];
// 				return {
// 					device_id: deviceNode?.selected?._id || null,
// 					switch_id: node.selected._id,
// 				};
// 			}

// 			// Device is selected
// 			if (node?.isDeviceSelection && node?.selected) {
// 				return {
// 					device_id: node.selected._id,
// 				};
// 			}

// 			// General selection (e.g. room, floor, etc.)
// 			if (node?.selected) {
// 				return {
// 					selected: node.selected,
// 				};
// 			}
// 		}

// 		return null;
// 	};
// 	const capitalizeFirstLetter = (str) => {
// 		if (!str) return "";
// 		return str.charAt(0).toUpperCase() + str.slice(1);
// 	};

// 	const getTopHierarchyList = async () => {
// 		const children = await fetchChildren();

// 		if (children.length > 0) {
// 			setNodes((prev) => [
// 				...prev,
// 				{
// 					id: null,
// 					label: `${capitalizeFirstLetter(children[0].type)}`,
// 					options: children,
// 					selected: null,
// 				},
// 			]);
// 			//  setExpandedIndex(index + 1);
// 		}
// 	};
// 	useEffect(() => {
// 		if (filterData.length) {
// 			setNodes([...filterData]);
// 		} else {
// 			getTopHierarchyList();
// 		}
// 	}, []);

// 	const submitFunc = async () => {
// 		var selectId = await getFinalSelectedObject();
// 		onFilterSubmitFun(selectId, nodes);
// 	};
// 	return (
// 		<View style={[styles.container]}>
// 			{nodes.length ? (
// 				<View style={styles.screenWrapper}>
// 					<View>
// 						<Text
// 							style={{
// 								color: app_theme.text,
// 								fontSize: 16,
// 								fontWeight: "bold",
// 								fontFamily: FONT_FAMILY_REGULAR,
// 								marginBottom: hpFromPx(10),
// 							}}
// 						>
// 							{/* Apartment */}
// 							{capitalizeFirstLetter(nodes[0]?.label)}
// 						</Text>
// 					</View>
// 					<View style={styles.flexGrowBox}>
// 						<ScrollView
// 							contentContainerStyle={styles.accordionBox}
// 							keyboardShouldPersistTaps="handled"
// 							showsVerticalScrollIndicator={false}
// 						>
// 							{nodes.map((node, index) => (
// 								<RadioList
// 									key={node.id}
// 									node={node}
// 									isExpanded={expandedIndex === index}
// 									toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
// 									onSelect={(item) => handleSelect(index, item)}
// 									isFirstNode={index === 0}
// 									isLastNode={index === nodes.length - 1}
// 									app_theme={app_theme}
// 								/>
// 							))}
// 							{loading && <ActivityIndicator size="small" color="#c29b6b" />}
// 						</ScrollView>
// 					</View>

// 					{/* <TouchableOpacity style={styles.doneButton} onPress={submitFunc}   {...elementProps("FilterDoneButton")}>
//             <Text
//               style={[
//                 styles.doneButtonText,
//                 {
//                   color: app_theme.alertButtonTextColor,
//                 },
//               ]}
//             >
//               Done
//             </Text>
//           </TouchableOpacity> */}
// 				</View>
// 			) : (
// 				<>
// 					<Text>{"No device found"}</Text>
// 				</>
// 			)}
// 		</View>
// 	);

// 	//  return (
// 	//   <View style={styles.container}>
// 	//    <View style={styles.accordionBox}>
// 	//     {nodes.map((node, index) => (
// 	//      <RadioList
// 	//       key={node.id}
// 	//       node={node}
// 	//       isExpanded={expandedIndex === index}
// 	//       toggleExpand={() => setExpandedIndex(expandedIndex === index ? null : index)}
// 	//       onSelect={(item) => handleSelect(index, item)}
// 	//      />
// 	//     ))}
// 	//     {loading && <ActivityIndicator size="small" color="#c29b6b" />}
// 	//    </View>

// 	//    <TouchableOpacity style={styles.doneButton} onPress={submitFunc}>
// 	//     <Text style={styles.doneButtonText}>Done</Text>
// 	//    </TouchableOpacity>
// 	//   </View>
// 	//  );
// };

// export default FilterScreen;

// const styles = StyleSheet.create({
// 	radioListContainer: {
// 		//   backgroundColor: "#fff",
// 		//   marginBottom: 8, // spacing between dropdowns
// 	},
// 	container: {
// 		flex: 1,
// 		padding: 20,
// 		// backgroundColor: "#f2f2f2",
// 	},
// 	//  accordionBox: {
// 	//   //   backgroundColor: "#fff",
// 	// //   borderRadius: 10,
// 	// //   paddingVertical: 10,
// 	//   flexGrow: 1,
// 	//   gap: 2,
// 	//  },
// 	screenWrapper: {
// 		flex: 1,
// 		justifyContent: "flex-start",
// 	},

// 	flexGrowBox: {
// 		flex: 1,
// 		marginBottom: 20, // spacing above button
// 	},

// 	accordionBox: {
// 		//   paddingVertical: 10,
// 		gap: 2,
// 	},
// 	header: {
// 		flexDirection: "row",
// 		justifyContent: "space-between",
// 		paddingHorizontal: 16,
// 		paddingVertical: 16,
// 		// backgroundColor: "#fff",
// 		//   borderRadius: 10,
// 	},
// 	title: {
// 		fontSize: 16,
// 		fontWeight: "bold",
// 	},
// 	itemContainer: {
// 		flexDirection: "row",
// 		paddingVertical: 12,
// 		paddingHorizontal: 20,
// 		alignItems: "center",
// 		justifyContent: "space-between",
// 		// backgroundColor: "#fff",
// 		borderRadius: 10,
// 	},
// 	itemText: {
// 		fontSize: 14,
// 		color: "#333",
// 	},
// 	radioOuter: {
// 		width: 18,
// 		height: 18,
// 		borderRadius: 9,
// 		borderWidth: 2,
// 		borderColor: "#ccc",
// 		alignItems: "center",
// 		justifyContent: "center",
// 	},
// 	radioOuterActive: {
// 		borderColor: "#c29b6b",
// 	},
// 	radioInner: {
// 		width: 8,
// 		height: 8,
// 		borderRadius: 4,
// 		backgroundColor: "#c29b6b",
// 	},
// 	doneButton: {
// 		backgroundColor: "#c29b6b",
// 		borderRadius: 8,
// 		paddingVertical: 14,
// 		//   marginTop: 20,
// 		alignItems: "center",
// 	},
// 	doneButtonText: {
// 		color: "#fff",
// 		fontWeight: "400",
// 		fontSize: rfFromPx(16),
// 	},
// 	screenWrapper: {
// 		flex: 1,
// 		justifyContent: "space-between",
// 	},
// });
