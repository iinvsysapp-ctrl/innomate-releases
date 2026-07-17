import React, { useState, useRef, useEffect } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	Modal,
	FlatList,
	Animated,
	Easing,
} from "react-native";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import DownArrowSvg from "../../AccountsManagement/HelpSupportSvg/DownArrowSvg";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	PRIMARY_COLOR,
	TEXT_FONT_SIZE,
} from "../../config/theme";
import { useSelector } from "react-redux";
import { elementProps, getMonthsList, getSelectedMonth } from "@packages/shared";

const COLORS = {
	border: "#D6C6A1",
	bg: "#FFF",
	text: "#797979",
	arrow: "#888",
};

const MonthDropdown = ({
	selectedEpoch,
	onMonthChange,
	theme,
	onMonthChangeFunc,
	isTimerRunning,
	deviceRegion,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [visible, setVisible] = useState(false);

	// Animation refs
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const scaleAnim = useRef(new Animated.Value(0.9)).current;
	const months = getMonthsList(deviceRegion?.timezone, deviceRegion?.installationEpoch);
	const selected = getSelectedMonth(selectedEpoch, months, deviceRegion?.timezone);

	// Animate when modal opens or closes
	useEffect(() => {
		if (visible) {
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 1,
					duration: 200,
					useNativeDriver: true,
				}),
				Animated.spring(scaleAnim, {
					toValue: 1,
					friction: 6,
					tension: 60,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 0,
					duration: 150,
					easing: Easing.out(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.timing(scaleAnim, {
					toValue: 0.9,
					duration: 150,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [visible]);

	const styles = StyleSheet.create({
		container: {
			alignItems: "flex-start",
			width: "100%",
		},
		dropdown: {
			flexDirection: "row",
			alignItems: "center",
			// borderWidth: 0.5,
			// borderColor: "#CBAF87",
			// borderRadius: 10,
			// paddingHorizontal: wpFromPx(20),
			// height: hpFromPx(isTablet ? 70 : 55),
			// backgroundColor: COLORS.bg,
		},
		dropdownText: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: theme.colors.textSecondary,
			flex: 1,
			fontFamily: FONT_FAMILY_REGULAR,
			paddingBottom: 5,
		},
		changeButton: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			color: theme.colors.primaryBrand,
			fontFamily: FONT_FAMILY_REGULAR,
		},
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0,0,0,0.2)",
			justifyContent: "center",
			alignItems: "center",
		},
		modalContent: {
			width: "90%",
			borderRadius: 10,
			maxHeight: isTablet ? 600 : 400,
			borderWidth: 1,
			borderColor: theme.colors.divider1,
		},
		item: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingHorizontal: wpFromPx(20),
			height: hpFromPx(isTablet ? 70 : 55),
			borderBottomWidth: 1,
			borderBottomColor: theme.colors.divider1,
		},
		itemLabel: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: theme.colors.textPrimary,
			fontFamily: FONT_FAMILY_REGULAR,
		},
		itemYear: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: theme.colors.textPrimary,
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	return (
		<View style={styles.container} {...elementProps("MonthDropdown_Container")}>
			{/* Dropdown button */}
			<View style={[styles.dropdown]}>
				<Text style={styles.dropdownText} {...elementProps("MonthDropdown_SelectedLabel")}>
					{selected?.label}
				</Text>

				{/* {!isTimerRunning && ( */}
				{months.length > 1 && (
					<TouchableOpacity
						onPress={() => setVisible(true)}
						// disabled={isTimerRunning}
						{...elementProps("MonthDropdown_Button")}
					>
						<Text style={styles.changeButton}>Change</Text>
					</TouchableOpacity>
				)}
				{/* )} */}
			</View>

			{/* Modal with smooth animation */}
			<Modal visible={visible} transparent animationType="none">
				<TouchableOpacity
					style={styles.modalOverlay}
					activeOpacity={1}
					onPress={() => setVisible(false)}
					{...elementProps("MonthDropdown_Overlay")}
				>
					<Animated.View
						style={[
							styles.modalContent,
							{
								backgroundColor: theme.colors.card2,
								opacity: fadeAnim,
								transform: [{ scale: scaleAnim }],
							},
						]}
						{...elementProps("MonthDropdown_ModalContent")}
					>
						<FlatList
							initialNumToRender={10}
							maxToRenderPerBatch={10}
							windowSize={11}
							data={months}
							keyExtractor={(item) => item?.end_epoch?.toString()}
							showsVerticalScrollIndicator={false}
							renderItem={({ item }) => (
								<TouchableOpacity
									style={styles.item}
									onPress={() => {
										setVisible(false);
										onMonthChange(item?.end_epoch);
										onMonthChangeFunc(item?.end_epoch);
									}}
									{...elementProps(`MonthDropdown_Item_${item.label.replace(/\s/g, "_")}`)}
								>
									<Text
										style={styles.itemLabel}
										{...elementProps(`MonthDropdown_ItemLabel_${item.label.replace(/\s|'/g, "_")}`)}
									>
										{item.label}
									</Text>
									<Text
										{...elementProps(`MonthDropdown_ItemYear_${item.label.replace(/\s|'/g, "_")}`)}
										style={styles.itemYear}
									>
										{item.year}
									</Text>
								</TouchableOpacity>
							)}
						/>
					</Animated.View>
				</TouchableOpacity>
			</Modal>
		</View>
	);
};

export default MonthDropdown;
