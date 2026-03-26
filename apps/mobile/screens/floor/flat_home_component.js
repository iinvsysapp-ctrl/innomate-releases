import {
	BackHandler,
	ImageBackground,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { height } from "../../config/theme";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
} from "../../Application_Configuration_Modules/common_constants";
import LinearGradient from "react-native-linear-gradient";
import HeaderComponent from "../../components/header_component";
import { toPascalCase } from "../../UserControl_Management/helper";
import NoFloorDataComponent from "../../components/no_floor_data_component";
import { elementProps } from "../../helper/elementid";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";

const RenderHeader = ({
	backgroundImage,
	navigation,
	showMenu,
	toggleMenu,
	title,
	breadCrumbs,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		background: { height: height / 2, width: "100%" },
		gradient: {
			...StyleSheet.absoluteFillObject,
		},
		breadcrumbs: {
			// textTransform: "capitalize",
			fontSize: rfFromPx(isTablet ? 22 : 16),
			flexWrap: "wrap",
			fontFamily: FONT_FAMILY_BOLD,
			fontWeight: "400",
		},
		breadcrumbsView: {
			width: "95%",
			justifyContent: "flex-end",
			paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
			position: "absolute",
			bottom: hpFromPx(70),
			zIndex: 99,
		},
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "55%", // Gradient covers bottom 30% of image
		},
	});

	useFocusEffect(
		useCallback(() => {
			const handleBackAction = () => {
				navigation.goBack();
				return true;
			};

			const backHandler = BackHandler.addEventListener("hardwareBackPress", handleBackAction);

			return () => backHandler.remove();
		}, [navigation]),
	);

	return (
		<ImageBackground
			source={backgroundImage} // Replace with your actual image
			style={[styles.background]}
			resizeMode="cover"
			{...elementProps("RenderHeader_Background")}
		>
			<LinearGradient
				colors={[
					"transparent",
					"transparent",
					"transparent",
					app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.3)" : "rgba(255, 255, 255, 0.3)",
					app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.7)" : "rgba(255, 255, 255, 0.7)",
					app_theme?.mode == "dark" ? "#08100C" : "#F2F2F2",
				]}
				start={{ x: 0, y: 0 }}
				end={{ x: 0, y: 1 }}
				style={styles.fadeGradient}
				locations={[0, 0.3, 0.5, 0.7, 0.85, 1]}
				pointerEvents="none"
			/>
			<HeaderComponent
				{...elementProps("RenderHeader_Header")}
				navigation={navigation}
				showMenu={showMenu}
				toggleMenu={toggleMenu}
				title={title}
			/>
			<View style={styles.breadcrumbsView} {...elementProps("RenderHeader_BreadcrumbsView")}>
				<Text
					{...elementProps("RenderHeader_Breadcrumbs")}
					style={[
						styles.breadcrumbs,
						{
							color: app_theme?.mode == "dark" ? "rgba(255, 255, 255, 1)" : "rgba(0, 0, 0, 1)",
						},
					]}
				>
					{breadCrumbs?.map((b) => b).join(" > ")}
				</Text>
			</View>
		</ImageBackground>
	);
};

const RenderBody = ({ HierarchyDetails, handleRoom, icon, navigateToHierarchy }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	return (
		<View
			{...elementProps("RenderBody_Container")}
			style={{
				flex: 1,
				backgroundColor: "transparent",
				marginTop: hpFromPx(-60),
			}}
		>
			{HierarchyDetails.length > 0 ? (
				<ScrollView
					contentContainerStyle={{
						flexGrow: 1,
						flexDirection: "row",
						paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
						paddingBottom: hpFromPx(50),
						paddingTop: hpFromPx(10),
					}}
					showsVerticalScrollIndicator={false}
					{...elementProps("RenderBody_ScrollView")}
				>
					<View
						style={{
							flexDirection: "row",
							width: "100%",
							gap: isTablet ? 20 : 16,
						}}
						{...elementProps("RenderBody_Columns")}
					>
						{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
							<View
								key={`col-${columnIndex}`}
								style={{
									flex: 1,
									flexDirection: "column",
									gap: isTablet ? 20 : 16,
								}}
								{...elementProps(`RenderBody_Column_${columnIndex}`)}
							>
								{HierarchyDetails.filter((_, i) => i % (isTablet ? 3 : 2) === columnIndex).map(
									(item, index) => (
										<TouchableOpacity
											key={`item-${index}`}
											onPress={() => handleRoom(item)}
											{...elementProps(`HierarchyItem_${toPascalCase(item?.name)}_${index}`)}
											style={[
												{
													backgroundColor:
														app_theme?.mode === "dark" ? "rgba(35, 38, 42, 0.95)" : "rgba(255, 255, 255, 1)",
													height: hpFromPx(isTablet ? 225 : 196),
													borderRadius: 10,
													paddingTop: hpFromPx(isTablet ? 44 : 30),
													paddingLeft: wpFromPx(isTablet ? 20 : 14),
												},
											]}
										>
											{icon}
											<Text
												{...elementProps(`HierarchyItem_Name_${toPascalCase(item?.name)}_${index}`)}
												style={{
													paddingTop: hpFromPx(isTablet ? 45 : 40),
													fontFamily: FONT_FAMILY_BOLD,
													fontSize: rfFromPx(isTablet ? 22 : 16),
													color:
														app_theme?.mode === "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
													// textAlign: "center",
												}}
											>
												{toPascalCase(item?.name)}
											</Text>
											{item?.dev_role && (
												<Text
													{...elementProps(`HierarchyItem_Role_${toPascalCase(item?.name)}_${index}`)}
													style={{
														marginTop: 2,
														fontFamily: FONT_FAMILY_REGULAR,
														fontSize: rfFromPx(isTablet ? 16 : 12),
														color: "#797979",
														// textAlign: "center",
													}}
												>
													{item?.dev_role === 1
														? "Full access"
														: item?.dev_role === 2
														? "Partial access"
														: item?.dev_role === 3
														? "View only"
														: ""}
												</Text>
											)}
										</TouchableOpacity>
									),
								)}
							</View>
						))}
					</View>
				</ScrollView>
			) : (
				<View style={{ height: height / 2 }} {...elementProps("RenderBody_NoFloorData")}>
					<NoFloorDataComponent theme={app_theme?.mode} handleNavigate={navigateToHierarchy} />
				</View>
			)}
		</View>
	);
};

export { RenderHeader, RenderBody };
