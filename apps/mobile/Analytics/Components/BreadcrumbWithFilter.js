import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import FilterResetIcon from "../SvgIcon/FilterResetIconSvg";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import BreadCrumbIcon from "../SvgIcon/BreadCrumbIconSvg";
import BreadCrumbRight from "../SvgIcon/BreadCrumbRightIcon";
import { CHILD_FONT_SIZE, TEXT_FONT_SIZE } from "../../config/theme";
import { useSelector } from "react-redux";
import { toPascalCase } from "../../UserControl_Management/helper";
import { elementProps } from "../../helper/elementid";
import NewFilterIcon_SVG from "../SvgIcon/newFilterIconSvg";
// import FilterIcon from '../assets/FilterIcon'; // Replace with your SVG if available

const COLORS = {
	breadcrumb: "#BDBDBD",
	active: "#797979",
	filter: "#323232",
	underline: "#323232",
};

const BreadcrumbWithFilter = ({
	breadcrumb = [],
	onFilterClick,
	app_theme,
	showFilterReset = false,
	urlObject,
	cardData,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	let items = breadcrumb;
	if (breadcrumb.length > 2) {
		items = [
			breadcrumb[0],
			//  breadcrumb[1],
			{ label: "...", id: "ellipsis" },
			//  breadcrumb[breadcrumb.length - 2],
			breadcrumb[breadcrumb.length - 1],
		];
	}

	const styles = StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: "10%",
			// paddingVertical: hpFromPx(isTablet ? 25 : 20),
			// backgroundColor: "red",
		},
		breadcrumbRow: {
			flexDirection: "row",
			alignItems: "center",
			flex: 0.7,
			flexWrap: "wrap",
		},
		breadcrumbText: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			marginHorizontal: wpFromPx(2),

			//   backgroundColor: "red",
		},
		breadcrumbInactive: {
			color: COLORS.breadcrumb,
			fontWeight: "400",
			opacity: 0.5,
		},
		breadcrumbEllipsis: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// opacity: 0.7,

			// backgroundColor: "red",
			// fontSize: rfFromPx(50),
			// justifyContent: "center",
			// height: "100%",
		},
		chevron: {
			color: COLORS.breadcrumb,
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			marginHorizontal: wpFromPx(2),
			opacity: 0.7,
		},
		filterBtn: {
			flexDirection: "row",
			alignItems: "center",
			// borderBottomWidth: 1,
			// borderBottomColor: COLORS.underline,
			// paddingBottom: hpFromPx(1),
			// flex: 0.3,
			justifyContent: "flex-end",
			//   marginLeft: wpFromPx(8),
			gap: 5,
		},
		filterIcon: {
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			color: COLORS.filter,
			marginRight: wpFromPx(4),
		},
		filterText: {
			color: COLORS.filter,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			paddingRight: wpFromPx(8),
			// textDecorationLine: "underline",
		},
	});

	return (
		<View {...elementProps("BreadcrumbWithFilter_Container")} style={styles.container}>
			<View {...elementProps("Breadcrumb_Row")} style={styles.breadcrumbRow}>
				{/* {urlObject && (
					<> */}
				{items?.map((item, idx) => (
					<React.Fragment key={item.id}>
						<Text
							{...elementProps(
								item.id !== "ellipsis" ? `Breadcrumb_Text_${item.label}` : `Breadcrumb_Ellipsis`,
							)}
							style={[
								styles.breadcrumbText,
								// idx === items.length - 1 && styles.breadcrumbInactive,
								item.label === "..." && styles.breadcrumbEllipsis,
							]}
						>
							{item.id != "ellipsis" ? (
								toPascalCase(item.label)
							) : (
								<View
									{...elementProps("Breadcrumb_IconWrapper")}
									style={{
										//   backgroundColor: "red",
										justifyContent: "center",
										paddingTop: 5,
									}}
								>
									<BreadCrumbIcon {...elementProps("Breadcrumb_Icon")} />
								</View>
							)}
						</Text>

						{idx < items.length - 1 && (
							<View
								{...elementProps(`Breadcrumb_Chevron_${idx}`)}
								style={{
									transform: [{ rotate: "-90deg" }],
								}}
							>
								<Text style={styles.breadcrumbText}>
									<BreadCrumbRight {...elementProps(`Breadcrumb_RightArrow_${idx}`)} />
								</Text>
							</View>
						)}
					</React.Fragment>
				))}
				{/* </>
				)} */}
			</View>
			{/* {showFilterReset && ( */}
			{cardData == "energy" && (
				<TouchableOpacity
					{...elementProps("Breadcrumb_FilterResetButton")}
					style={[
						styles.filterBtn,
						{
							borderBottomColor: app_theme.text,
						},
					]}
					onPress={onFilterClick}
				>
					<NewFilterIcon_SVG {...elementProps("Breadcrumb_NewFilterIcon")} />
					<Text
						{...elementProps("Breadcrumb_FilterResetText")}
						style={[
							styles.filterText,
							{
								color: app_theme.text,
								textDecorationLine: "underline",
							},
						]}
					>
						Filter
					</Text>
				</TouchableOpacity>
			)}
			{/* )} */}
		</View>
	);
};

export default BreadcrumbWithFilter;
