import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR } from "../../config/theme";
import { elementProps } from "@packages/shared";

const BreadcrumbWithFilter = ({ breadcrumb = [], theme }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const styles = StyleSheet.create({
		breadcrumbRow: {
			flexDirection: "row",
			alignItems: "center",
			paddingHorizontal: 16,
			paddingVertical: 10,
			gap: 3,
			flexWrap: "wrap",
			width: "75%",
		},
		breadcrumbText: {
			fontSize: rfFromPx(12),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		breadcrumbSep: {
			fontSize: rfFromPx(12),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		breadcrumbActive: {
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	return (
		<View {...elementProps("BreadcrumbWithFilter_Container")} style={styles.breadcrumbRow}>
			{breadcrumb.map((crumb, i, arr) => (
				<View key={i} style={{ flexDirection: "row", alignItems: "center" }}>
					{i > 0 && (
						<Text style={[styles.breadcrumbSep, { color: theme.colors.textSecondary }]}> &gt; </Text>
					)}
					<Text
						style={[
							[styles.breadcrumbText, { color: theme.colors.textSecondary }],
							i === arr.length - 1 && [styles.breadcrumbActive, { color: theme.colors.primaryBrand }],
						]}
					>
						{crumb?.label || crumb}
					</Text>
				</View>
			))}
		</View>
	);
};

export default BreadcrumbWithFilter;
