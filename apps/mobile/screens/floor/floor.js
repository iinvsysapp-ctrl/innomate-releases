import React, { useCallback, useState } from "react";
import { StyleSheet, SafeAreaView, Dimensions, View } from "react-native";
import { height } from "../../config/theme";
import EditIconSVG from "../../assets/Svg/edit_svg";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { useSelector } from "react-redux";
import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
import LoaderComponent from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/loader_component";
import ApartmentSvg from "../../assets/Svg/ApartmentSvg";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import { useResponsive } from "../../config/responsiveConvert";
import { RenderBody, RenderHeader } from "./flat_home_component";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import MainBottomTabBar from "../../components/MainBottomTabBar";

const MenuObj = [
	{
		text_name: "Add and Edit",
		icon_svg: <EditIconSVG />,
	},
	// {
	//   text_name: "Share",
	//   icon_svg: <ShareIconSVG />,
	// },
];

const Floor_screen = (props) => {
	const navigation = useNavigation();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const HierarchyData = props.route?.params?.item;
	const hierarchyLevel = props.route?.params?.hierarchyLevel;
	const breadCrumbs = props.route?.params?.breadCrumbs;
	const getFloorData = props.route?.params?.getFloorData;
	const isSharedScreen = props.route?.params?.isSharedScreen || false;
	const [showMenu, setShowMenu] = useState(false);
	const [HierarchyDetails, setHierarchyDetails] = useState([]);
	const [networkError, setNetworkError] = useState(false);
	const [loader, setLoader] = useState(true);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();

	const toggleMenu = () => setShowMenu((prev) => !prev);
	const handleRoom = (item) => {
		const breadCrumbsData = getFloorData ? [item.name] : [...breadCrumbs, item.name];

		navigation.navigate("HomeScreen", {
			item,
			hierarchyLevel,
			breadCrumbs: breadCrumbsData,
			isSharedScreen,
		});
	};

	useFocusEffect(
		useCallback(() => {
			if (getFloorData) {
				getFloorDataAPI();
			} else {
				getHierarchyDetailsAPI(HierarchyData?._id);
			}
			return () => {
				setShowMenu(false);
			};
		}, []),
	);

	const getFloorDataAPI = async () => {
		const payload = {
			method: "get",
			url: `users/get-top-hierarchy`,
			data: "",
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const topHierarchy = response?.data?.topHierarchy;
			setHierarchyDetails(topHierarchy);
		} else {
			if (!(response?.status >= 400 && response?.status <= 499)) {
				setNetworkError(true);
			}
		}
		setLoader(false);
	};

	const getHierarchyDetailsAPI = async (id) => {
		id = id || undefined;

		if (!id) {
			setLoader(false);
			return;
		}
		const payload = {
			method: "get",
			url: `/users/get-sub-hierarchy?hierarchy_id=${id}`,
			data: "",
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			setLoader(false);
			let leafHierarchyData = response?.data?.leafHierarchy;
			if (isSharedScreen) {
				leafHierarchyData = leafHierarchyData.filter((item) => {
					return item.dev_role != null;
				});
			}
			setHierarchyDetails(leafHierarchyData);
		} else {
			if (!(response?.status >= 400 && response?.status <= 499)) {
				setNetworkError(true);
			}
		}
		setLoader(false);
	};

	const handleReload = () => {
		setNetworkError(false);
		setLoader(true);
		getHierarchyDetailsAPI(HierarchyData?._id);
	};
	const navigateToHierarchy = () => {
		if (getFloorData) {
			navigation.navigate("hierarchy", {
				HierarchyDetails,
				tabs: hierarchyLevel,
				parentHierarchy: null,
				activeTabIndex: 0,
				breadCrumbs: [],
				editHierarchy: true,
				node: 2,
			});
		} else {
			navigation.navigate("hierarchy", {
				HierarchyDetails,
				tabs: hierarchyLevel,
				parentHierarchy: HierarchyData,
				activeTabIndex: hierarchyLevel?.length - 3,
				breadCrumbs: breadCrumbs,
				editHierarchy: true,
				node: 2,
			});
		}
	};

	const handleNavigateMenu = (index) => {
		setShowMenu(false);
		if (index == 1) {
			navigation.navigate("shareControl");
		} else {
			if (getFloorData) {
				navigation.navigate("hierarchy", {
					HierarchyDetails,
					tabs: hierarchyLevel,
					parentHierarchy: null,
					activeTabIndex: 0,
					breadCrumbs: [],
					editHierarchy: true,
					node: 2,
				});
			} else {
				navigation.navigate("hierarchy", {
					HierarchyDetails,
					tabs: hierarchyLevel,
					parentHierarchy: HierarchyData,
					activeTabIndex: hierarchyLevel?.length - 3,
					breadCrumbs: breadCrumbs,
					editHierarchy: true,
					node: 2,
				});
			}
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
	});

	return (
		<SafeAreaView
			style={[
				styles.container,
				{
					backgroundColor:
						app_theme.mode == "dark" ? "rgba(8, 16, 12, 1)" : "rgba(242, 242, 242, 1)",
				},
			]}
		>
			{showMenu && (
				<MenuBarComponent
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={MenuObj}
				/>
			)}
			{networkError && <NetworkErrorScreen Reload={() => handleReload()} />}
			{loader ? (
				// <LoaderComponent height={height} />
				<SkeletonLoader type={"room"} />
			) : (
				<>
					<RenderHeader
						backgroundImage={require("../../assets/images/floor_bg.png")}
						navigation={navigation}
						showMenu={showMenu}
						toggleMenu={toggleMenu}
						title={getFloorData ? hierarchyLevel[0] : hierarchyLevel[hierarchyLevel?.length - 3]}
						breadCrumbs={breadCrumbs}
					/>
					<RenderBody
						HierarchyDetails={HierarchyDetails}
						handleRoom={handleRoom}
						navigateToHierarchy={navigateToHierarchy}
						icon={
							<ApartmentSvg
								width={wpFromPx(70)}
								height={hpFromPx(70)}
								color={app_theme.mode === "dark" ? "rgba(121, 121, 121, 1)" : undefined}
							/>
						}
					/>
				</>
			)}
			<View>
				<MainBottomTabBar currentTab="Apartment" />
			</View>
		</SafeAreaView>
	);
};

export default Floor_screen;
