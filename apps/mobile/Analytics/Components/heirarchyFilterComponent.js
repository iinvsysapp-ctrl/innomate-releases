import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { elementProps } from "../../helper/elementid";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import Icon from "react-native-vector-icons/Feather";

const RadioList = ({
	node,
	isExpanded,
	toggleExpand,
	onSelect,
	isFirstNode,
	isLastNode,
	app_theme,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const displayData = [...node.options];

	const styles = StyleSheet.create({
		radioListContainer: {},

		screenWrapper: {
			flex: 1,
			justifyContent: "flex-start",
		},

		header: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			height: hpFromPx(isTablet ? 70 : 56),
			paddingLeft: wpFromPx(28),
			paddingRight: wpFromPx(22),
		},
		title: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#23262A",
			fontFamily: FONT_FAMILY_BOLD,
		},
		itemContainer: {
			flexDirection: "row",
			height: hpFromPx(58),
			paddingLeft: wpFromPx(28),
			paddingRight: wpFromPx(22),
			alignItems: "center",
			justifyContent: "space-between",
			borderRadius: 10,
		},
		itemText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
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

		screenWrapper: {
			flex: 1,
			justifyContent: "space-between",
		},
	});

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
						{node.selected.name}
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
						{node?.label}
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
									{item.name}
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

export default RadioList;
