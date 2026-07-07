// import React, { useState, useMemo, useLayoutEffect } from "react";
// import {
// 	SafeAreaView,
// 	StyleSheet,
// 	Text,
// 	TouchableOpacity,
// 	View,
// 	ImageBackground,
// 	TouchableWithoutFeedback,
// 	Keyboard,
// 	Platform,
// 	KeyboardAvoidingView,
// } from "react-native";
// import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
// import { useSelector } from "react-redux";
// import { useResponsive } from "../config/responsiveConvert";
// import ButtonComponent from "../components/btn_Component";
// import { SUB_URL } from "../constants";
// import Hierarchy_Component from "../components/hierarchy_component";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
// import BackIcon from "../assets/Svg/BackIcon";
// import { toPascalCase } from "../UserControl_Management/helper";
// import { getUser, getUserMonitor, elementProps, apiService } from "@packages/shared";
// const Hierarchy = ({ navigation, route }) => {
// 	const TABS = route.params?.tabs;
// 	const hierarchyData = route.params?.HierarchyDetails;
// 	const breadCrumbs = route.params?.breadCrumbs;
// 	const parentHierarchy = route.params?.parentHierarchy;
// 	const ActiveTabIndex = route.params?.activeTabIndex || 0;
// 	const Node = route.params?.node;
// 	const EditHierarchy = route.params?.editHierarchy || false;
// 	const [activeTab, setActiveTab] = useState(TABS[ActiveTabIndex]);
// 	const [roomTypes, setRoomTypes] = useState([]);
// 	const [hierarchy, setHierarchy] = useState(hierarchyData || []);
// 	const [breadcrumb, setBreadcrumb] = useState([]);
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { rfFromPx, hpFromPx } = useResponsive();
// 	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

// 	useLayoutEffect(() => {
// 		getRoomTypes();
// 	}, []);

// 	const getRoomTypes = async () => {
// 		const payload = {
// 			url: `${SUB_URL.ROOM_TYPES}?user_id=${
// 				shareScreenInfo?.isSharedScreen && !getUserMonitor()
// 					? shareScreenInfo?.user_id
// 					: getUser() || ""
// 			}`,
// 			method: "get",
// 			data: "",
// 		};
// 		const response = await apiService(payload);

// 		if (response?.status >= 200 && response?.status <= 299) {
// 			const types = response.data?.room_types || [];
// 			setRoomTypes(types);
// 		}
// 	};

// 	const addSingleNodeAPI = async (data) => {
// 		const payload = {
// 			method: "post",
// 			url: `/users/add-single-node`,
// 			data: data,
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			const newNode = response?.data?.node;
// 			setHierarchy([...hierarchy, newNode]);
// 			toastShow(`New ${data?.type} created successfully`);
// 		} else {
// 			if (!(response?.status >= 400 && response?.status <= 499)) {
// 			}
// 		}
// 	};

// 	const handleAddItem = async (name, category = null) => {
// 		if (EditHierarchy) {
// 			switch (Node) {
// 				case 1:
// 					const alreadyExists = hierarchy?.findIndex((item) => {
// 						// return item.name == name.toLowerCase();
// 						return item.name == name;
// 					});
// 					if (alreadyExists == -1) {
// 						const data = {
// 							// name: name.toLowerCase(),
// 							name: name,
// 							// type: TABS[ActiveTabIndex].toLowerCase(),
// 							type: TABS[ActiveTabIndex],
// 							parent_id: parentHierarchy?._id,
// 							catagory_image: category?.room_image,
// 							catagory: category?.room_type,
// 						};
// 						await addSingleNode(data);
// 					} else {
// 						toastShow(`${name} is already in the ${TABS[ActiveTabIndex]} list.`);
// 					}
// 					break;
// 				case 2:
// 					const alreadyExists1 = hierarchy?.findIndex((item) => {
// 						// return item.name == name.toLowerCase();
// 						return item.name == name;
// 					});
// 					if (alreadyExists1 == -1) {
// 						const data = {
// 							// name: name.toLowerCase(),
// 							name: name,
// 							// type: TABS[ActiveTabIndex].toLowerCase(),
// 							type: TABS[ActiveTabIndex],
// 							parent_id: parentHierarchy?._id,
// 						};

// 						await addSingleNode(data);
// 					} else {
// 						toastShow(`${name} is already in the ${TABS[ActiveTabIndex]} list.`);
// 					}
// 					break;
// 				default:
// 					break;
// 			}
// 		} else if (ActiveTabIndex == 0) {
// 			// const type = activeTab.toLowerCase();
// 			const type = activeTab;
// 			const newNode = { name, type };
// 			// const lastTabType = TABS[TABS.length - 1].toLowerCase();
// 			const lastTabType = TABS[TABS.length - 1];

// 			if (type === lastTabType && category) {
// 				newNode.catagory = category.room_type;
// 				newNode.catagory_image = category.room_image;
// 			}

// 			let newHierarchy = JSON.parse(JSON.stringify(hierarchy));
// 			let pointer = newHierarchy;

// 			breadcrumb.forEach((crumb) => {
// 				let node = pointer.find((el) => el.name === crumb.name);
// 				if (!node.children) node.children = [];
// 				pointer = node.children;
// 			});

// 			const alreadyExists = pointer.some(
// 				// (node) => node.name.trim().toLowerCase() === name.trim().toLowerCase()
// 				(node) => node.name.trim() === name.trim(),
// 			);

// 			if (alreadyExists) {
// 				toastShow("Name already exists");
// 				return;
// 			}

// 			pointer.push(newNode);
// 			setHierarchy(newHierarchy.length ? newHierarchy : [newNode]);
// 		}
// 	};

// 	const handleItemClick = (item) => {
// 		if (!EditHierarchy) {
// 			const nextIndex = TABS.indexOf(activeTab) + 1;
// 			if (nextIndex < TABS.length) {
// 				setBreadcrumb([...breadcrumb, item]);
// 				setActiveTab(TABS[nextIndex]);
// 			}
// 		}
// 	};

// 	const handleTabClick = (tab) => {
// 		if (!EditHierarchy) {
// 			const index = TABS.indexOf(tab);
// 			const activeIndex = TABS.indexOf(activeTab);
// 			if (index < TABS.length - 1 && index <= activeIndex) {
// 				setActiveTab(tab);
// 				setBreadcrumb(breadcrumb.slice(0, index));
// 			}
// 		}
// 	};

// 	const getItemsForTab = () => {
// 		let pointer = hierarchy;
// 		breadcrumb.forEach((crumb) => {
// 			let node = pointer.find((el) => el.name === crumb.name);
// 			pointer = node?.children || [];
// 		});
// 		return pointer;
// 	};

// 	const handleSave = async () => {
// 		const payload = { url: SUB_URL.ADD_HIERARCHY, data: { hierarchy } };
// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			navigation.navigate("Home");
// 			toastShow(response?.data?.message);
// 		}
// 	};

// 	const UpdateSingleNodeAPI = async (name, previousData, index, category) => {
// 		const payload = {
// 			method: "patch",
// 			url: `/users/update-single-node`,
// 			data:
// 				Node == 1
// 					? {
// 							_id: previousData[index]._id,
// 							// name: name.toLowerCase(),
// 							name: name,
// 							catagory_image: category?.room_image,
// 							catagory: category?.room_type,
// 					  }
// 					: // : { _id: previousData[index]._id, name: name.toLowerCase() },
// 					  { _id: previousData[index]._id, name: name },
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			setHierarchy((prevHierarchy) =>
// 				prevHierarchy.map((node) =>
// 					node._id === previousData[index]._id
// 						? {
// 								...node,
// 								// name: name.toLowerCase(),
// 								name: name,
// 								...(category?.room_type && {
// 									catagory_image: category?.room_image,
// 									catagory: category?.room_type,
// 								}),
// 						  }
// 						: node,
// 				),
// 			);
// 			toastShow(`${previousData[index]?.type} updated successfully`);
// 			// setLoader(false);
// 		} else {
// 			if (!(response?.status >= 400 && response?.status <= 499)) {
// 				// setNetworkError(true);
// 			}
// 		}
// 		// setLoader(false);
// 	};

// 	const updateHierarchyData = (newList) => {
// 		const updatedHierarchy = JSON.parse(JSON.stringify(hierarchy));
// 		let pointer = updatedHierarchy;

// 		breadcrumb.forEach((crumb) => {
// 			let node = pointer.find((el) => el.name === crumb.name);
// 			if (!node.children) node.children = [];
// 			pointer = node.children;
// 		});

// 		// Replace children with updated list
// 		pointer.length = 0;
// 		newList.forEach((item) => pointer.push(item));

// 		setHierarchy(updatedHierarchy);
// 	};

// 	const UpdatedEditedHierarchyData = async (name, previousData, index, category) => {
// 		let alreadyExists = 0;
// 		if (Node == 1) {
// 			alreadyExists = hierarchy?.findIndex((item) => {
// 				// return item.name == name.toLowerCase() && item.catagory == category.room_type;
// 				return item.name == name && item.catagory == category.room_type;
// 			});
// 		} else {
// 			alreadyExists = hierarchy?.findIndex((item) => {
// 				// return item.name == name.toLowerCase();
// 				return item.name == name;
// 			});
// 		}

// 		if (alreadyExists == -1) {
// 			await UpdateSingleNodeAPI(name, previousData, index, category);
// 		} else {
// 			// toastShow(`${name.toLowerCase()} is already in the ${hierarchy[0].type} list.`);
// 			toastShow(`${name} is already in the ${hierarchy[0].type} list.`);
// 		}
// 	};

// 	const DeleteSingleNodeAPI = async (id, type, name) => {
// 		const payload = {
// 			method: "delete",
// 			url: `/users/delete-hierarchy?location_id=${id}`,
// 			data: "",
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			setHierarchy((prevHierarchy) => prevHierarchy.filter((node) => node._id !== id));
// 			toastShow(`${name} delete successfully`);
// 			// setLoader(false);
// 		} else {
// 			if (!(response?.status >= 400 && response?.status <= 499)) {
// 				// setNetworkError(true);
// 			}
// 		}
// 		// setLoader(false);
// 	};

// 	const deleteHierarchyData = (index) => {
// 		DeleteSingleNodeAPI(hierarchy[index]?._id, hierarchy[index]?.type, hierarchy[index].name);
// 	};

// 	const styles = StyleSheet.create({
// 		backgroundImage: { flex: 1, width: "100%" },
// 		safeArea: {
// 			flex: 1,
// 			width: "90%",
// 			alignSelf: "center",
// 			height: "100%",
// 		},
// 		title: {
// 			fontSize: rfFromPx(isTablet ? 40 : 26),
// 			textAlign: "center",
// 			fontFamily: FONT_FAMILY_BOLD,
// 			paddingVertical: hpFromPx(28),
// 		},
// 		description: {
// 			fontSize: rfFromPx(isTablet ? 18 : 14),
// 			// fontWeight: "500",
// 			color: "#797979",
// 			textAlign: "center",
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			paddingBottom: hpFromPx(isTablet ? 47 : 20),
// 		},
// 		tabContainer: {
// 			flexDirection: "row",
// 			justifyContent: "space-between",
// 			marginBottom: hpFromPx(18),
// 			gap: 5,
// 		},
// 		tabButton: {
// 			flex: 1,
// 			borderTopLeftRadius: 10,
// 			borderTopRightRadius: 10,
// 			alignItems: "center",
// 			height: hpFromPx(isTablet ? 54 : 36),
// 			justifyContent: "center",
// 			borderBottomWidth: 2,
// 			borderBottomColor: PRIMARY_COLOR,
// 		},
// 		activeTabButton: { backgroundColor: PRIMARY_COLOR },
// 		tabText: {
// 			fontSize: rfFromPx(isTablet ? 16 : 12),
// 			fontWeight: "400",
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			color: "#FFFFFF",
// 		},
// 		activeTabText: {
// 			color: "#F2F2F2",
// 			fontWeight: "400",
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			fontSize: rfFromPx(isTablet ? 16 : 12),
// 		},
// 		breadcrumbs: {
// 			fontSize: rfFromPx(isTablet ? 14 : 12),
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			fontWeight: "400",
// 			color: "#797979",
// 			// paddingBottom: hpFromPx(18),
// 		},
// 		skipText: {
// 			fontFamily: FONT_FAMILY_BOLD,
// 			fontSize: rfFromPx(isTablet ? 16 : 14),
// 			color: "#999",
// 			textAlign: "center",
// 			marginTop: hpFromPx(isTablet ? 20 : 15),
// 		},

// 		underLine: {
// 			height: hpFromPx(2),
// 			backgroundColor: "#999",
// 			marginBottom: hpFromPx(isTablet ? 26 : 17),
// 		},
// 	});

// 	const tabComponents = useMemo(
// 		() =>
// 			TABS.map((tab) => (
// 				<TouchableOpacity
// 					key={tab}
// 					{...elementProps(`Hierarchy_Tab_${tab}_Button`)}
// 					style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
// 					onPress={() => handleTabClick(tab)}
// 				>
// 					<Text
// 						{...elementProps(`Hierarchy_Tab_${tab}_Text`)}
// 						style={[
// 							styles.tabText,
// 							activeTab == tab && styles.activeTabText,
// 							{
// 								color: activeTab == tab ? "#F2F2F2" : app_theme.text,
// 								opacity: activeTab == tab ? 1 : 0.4,
// 							},
// 						]}
// 					>
// 						{tab}
// 					</Text>
// 				</TouchableOpacity>
// 			)),
// 		[activeTab, app_theme],
// 	);

// 	return (
// 		<SafeAreaView {...elementProps("Hierarchy_SafeArea")} style={styles.backgroundImage}>
// 			<ImageBackground
// 				{...elementProps("Hierarchy_BackgroundImage")}
// 				source={require("../assets/images/building_image.png")}
// 				style={styles.backgroundImage}
// 				resizeMode="cover"
// 			>
// 				<TouchableWithoutFeedback
// 					{...elementProps("Hierarchy_TouchableWithoutFeedback")}
// 					onPress={Keyboard.dismiss}
// 				>
// 					<KeyboardAvoidingView
// 						{...elementProps("Hierarchy_KeyboardAvoidingView")}
// 						style={{ flex: 1 }}
// 						behavior={Platform.OS === "ios" ? "padding" : ""}
// 					>
// 						<View
// 							{...elementProps("Hierarchy_OverlayView")}
// 							style={[
// 								StyleSheet.absoluteFill,
// 								{
// 									backgroundColor: app_theme?.mode === "dark" ? "#08100C" : "#F2F2F2",
// 									opacity: 0.8,
// 								},
// 							]}
// 						/>
// 						<View
// 							{...elementProps("Hierarchy_MainContainer")}
// 							style={[styles.safeArea, { position: "relative" }]}
// 						>
// 							<TouchableOpacity
// 								{...elementProps("Hierarchy_BackButton")}
// 								style={{
// 									position: "absolute",
// 									top: 20, // use fixed dp instead of %
// 									left: 0,
// 									padding: 10,
// 									zIndex: 10,
// 									// ensures it's clickable above other elements
// 								}}
// 								onPress={() => {
// 									navigation.goBack();
// 								}}
// 								hitSlop={{ top: 5, bottom: 5, left: 0, right: 5 }} // increases touch area
// 							>
// 								<BackIcon width={18} height={18} color={app_theme.text} />
// 							</TouchableOpacity>
// 							<Text
// 								{...elementProps("Hierarchy_Title")}
// 								style={[styles.title, { color: app_theme.text }]}
// 							>
// 								Hierarchy
// 							</Text>
// 							<Text {...elementProps("Hierarchy_Description")} style={styles.description}>
// 								Build your setup step by step! Create up to 4 levels—like Floor, Unit, Room, and
// 								Zone—to match your real-world layout.
// 							</Text>

// 							<View {...elementProps("Hierarchy_TabContainer")} style={styles.tabContainer}>
// 								{tabComponents}
// 							</View>
// 							{EditHierarchy ? (
// 								<Text {...elementProps("Hierarchy_Breadcrumbs_Edit")} style={styles.breadcrumbs}>
// 									{breadCrumbs?.map((b) => toPascalCase(b)).join(" > ")}
// 								</Text>
// 							) : (
// 								<Text {...elementProps("Hierarchy_Breadcrumbs")} style={styles.breadcrumbs}>
// 									{breadcrumb?.map((b) => toPascalCase(b.name)).join(" > ")}
// 								</Text>
// 							)}
// 							<Hierarchy_Component
// 								{...elementProps("Hierarchy_Component")}
// 								data={getItemsForTab()}
// 								activeTab={activeTab}
// 								handleAddItem={handleAddItem}
// 								handleItemClick={handleItemClick}
// 								roomTypes={roomTypes}
// 								isLastTab={activeTab === TABS[TABS.length - 1]}
// 								updateHierarchyData={updateHierarchyData}
// 								UpdatedEditedHierarchyData={UpdatedEditedHierarchyData}
// 								EditHierarchy={EditHierarchy}
// 								deleteHierarchyData={deleteHierarchyData}
// 							/>
// 							<View
// 								{...elementProps("Hierarchy_ButtonContainer")}
// 								style={{
// 									alignItems: "center",
// 								}}
// 							>
// 								{!EditHierarchy && (
// 									<ButtonComponent
// 										{...elementProps("Hierarchy_SaveButton")}
// 										disabled={
// 											activeTab === TABS[TABS.length - 1] && getItemsForTab().length ? false : true
// 										}
// 										buttonName={"Save"}
// 										onPress={handleSave}
// 										loader={false}
// 									/>
// 								)}

// 								<TouchableOpacity
// 									{...elementProps("Hierarchy_BottomBackButton")}
// 									onPress={() => (EditHierarchy ? navigation.goBack() : navigation.navigate("Home"))}
// 									// style={{ width: "15%", alignSelf: "center" }}
// 								>
// 									{EditHierarchy ? (
// 										<Text
// 											{...elementProps("Hierarchy_BottomBackText")}
// 											style={[styles.skipText, { color: app_theme.text }]}
// 										>
// 											Back
// 										</Text>
// 									) : (
// 										<></>
// 									)}

// 									<View
// 										{...elementProps("Hierarchy_BottomUnderline")}
// 										style={[styles.underLine, { backgroundColor: app_theme.text }]}
// 									/>
// 								</TouchableOpacity>
// 							</View>
// 						</View>
// 					</KeyboardAvoidingView>
// 				</TouchableWithoutFeedback>
// 			</ImageBackground>
// 		</SafeAreaView>
// 	);
// };

// export default Hierarchy;
