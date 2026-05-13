import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import BreadCrumbIcon from "./BreadCrumbIconSvg";
import BreadCrumbRight from "./BreadCrumbRightIcon";
import { useSelector } from "react-redux";
import { useResponsive } from "../scheduler_component/config";
import { elementProps } from "@packages/shared";

const COLORS = {
	breadcrumb: "#BDBDBD",
	active: "#797979",
	filter: "#323232",
	underline: "#323232",
};

const BreadcrumbWithFilter = ({ breadcrumb = [], onFilterReset, app_theme }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	let items = breadcrumb;
	if (breadcrumb.length > 2) {
		items = [
			breadcrumb[0],
			//    breadcrumb[1],
			//    { label: "...", id: "ellipsis" },
			"...",
			//    breadcrumb[breadcrumb.length - 2],
			breadcrumb[breadcrumb.length - 1],
		];
	}

	const styles = StyleSheet.create({
		container: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			// paddingHorizontal: wpFromPx(20),
			//   paddingVertical: 4,
			//   backgroundColor: "#FAFAFA",
		},
		breadcrumbRow: {
			flexDirection: "row",
			alignItems: "center",
			flex: 1,
			//   backgroundColor: "red",
			marginBottom: hpFromPx(isTablet ? 20 : 10),
		},
		breadcrumbText: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 16 : 12),
			//   fontWeight: "400",
			marginHorizontal: 4,
			//   backgroundColor: "red",
		},
		breadcrumbInactive: {
			color: COLORS.breadcrumb,
			//   fontWeight: "400",
			opacity: 0.5,
		},
		breadcrumbEllipsis: {
			color: "#797979",
			//   fontWeight: "400",
			// opacity: 0.7,
			alignItems: "flex-start",
			// backgroundColor: "red",
			// fontSize: rfFromPx(50),
			// justifyContent: "center",
			// height: "100%",
		},
	});

	// const toPascalCase = (str) =>
	//   str
	//     ?.split(" ")
	//     .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
	//     .join(" ");
	const toPascalCase = (str) => str ?? "";

	return (
		<View
          {...elementProps("BreadcrumbWithFilter_Container")} style={styles.container}>
			<View style={styles.breadcrumbRow}>
				{items.map((item, idx) => (
					<React.Fragment key={idx}>
						<Text
							style={[
								styles.breadcrumbText,
								// idx === items.length - 1 && styles.breadcrumbInactive,
								item === "..." && styles.breadcrumbEllipsis,
								{
									//  color: "",
								},
							]}
						>
							{item != "ellipsis" ? toPascalCase(item) : <BreadCrumbIcon />}
						</Text>
						{idx < items.length - 1 && (
							//   <Text style={styles.breadcrumbText}>
							<View
								style={{
									// backgroundColor: "red",
									transform: [{ rotate: "-90deg" }],
									// paddingLeft: -20,
								}}
							>
								<Text style={styles.breadcrumbText}>
									<BreadCrumbRight />
								</Text>
							</View>
							//   </Text>
						)}
					</React.Fragment>
				))}
			</View>
		</View>
	);
};

export default BreadcrumbWithFilter;
