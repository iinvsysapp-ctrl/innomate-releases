import { useTheme, elementProps } from "@packages/shared";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { rfFromPx } from "../config/responsiveConvert";

const Breadcrumb = ({ items, onNavigate }) => {
	const { theme } = useTheme();
	return (
		<View {...elementProps("BreadCrumb_Container")} style={styles.breadcrumbRow}>
			{items.map((item, i) => (
				<React.Fragment key={item.id}>
					{i > 0 && (
						<Text style={[styles.ArrowIcon, { color: theme.colors.textSecondary }]}>{">"}</Text>
					)}
					<TouchableOpacity
						{...elementProps("BreadCrumb_Button")}
						onPress={() => onNavigate?.(item.id)}
					>
						<Text
							style={[
								styles.breadcrumbItem,
								{
									color:
										i === items.length - 1 ? theme.colors.primaryBrand : theme.colors.textSecondary,
								},
							]}
						>
							{item.name}
						</Text>
					</TouchableOpacity>
				</React.Fragment>
			))}
		</View>
	);
};
export default Breadcrumb;

const styles = StyleSheet.create({
	breadcrumbRow: {
		flexDirection: "row",
		flexWrap: "wrap",
		marginTop: 6,
		alignItems: "center",
	},
	breadcrumbSep: { fontSize: rfFromPx(12) },
	breadcrumbItem: { fontSize: rfFromPx(12) },
	ArrowIcon: { marginHorizontal: 3, fontSize: rfFromPx(14) },
});
