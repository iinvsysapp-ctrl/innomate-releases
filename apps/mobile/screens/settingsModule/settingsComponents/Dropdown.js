import React, { useRef, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	Modal,
	TouchableWithoutFeedback,
	Dimensions,
	ScrollView,
} from "react-native";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR } from "../../../config/theme";
import BackIcon from "../../../assets/Svg/BackIcon";
import { useResponsive } from "../../../config/responsiveConvert";
import { elementProps } from "../../../helper/elementid";

const Dropdown = ({ options = [], selected, onSelect, style }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [open, setOpen] = useState(false);
	const [dropdownPos, setDropdownPos] = useState({ x: 0, y: 0, width: 0, height: 0 });
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const dropdownRef = useRef();

	const handleOpen = () => {
		dropdownRef.current?.measureInWindow((x, y, width, height) => {
			setDropdownPos({ x, y, width, height });
			setOpen(true);
		});
	};

	const styles = StyleSheet.create({
		wrapper: {
			position: "relative",
		},
		dropdownButton: {
			flexDirection: "row",
			alignItems: "center",
			borderRadius: 10,
			paddingHorizontal: wpFromPx(isTablet ? 28 : 28),
			paddingVertical: hpFromPx(isTablet ? 24 : 20),
			justifyContent: "space-between",
		},
		dropdownText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		modalOverlay: {
			flex: 1,
		},
		dropdownList: {
			borderRadius: 16,
			borderWidth: 1,
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.15,
			shadowRadius: 8,
			elevation: 4,
			zIndex: 9999,
		},
		dropdownOption: {
			flexDirection: "row",
			alignItems: "center",
			paddingHorizontal: wpFromPx(isTablet ? 28 : 28),
			paddingVertical: hpFromPx(isTablet ? 24 : 20),
			justifyContent: "space-between",
			marginBottom: 2,
			zIndex: 999,
		},
		optionText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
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
			marginLeft: 16,
		},
		radioOuterSelected: {
			borderColor: "#c29b6b",
		},
		radioInner: {
			width: wpFromPx(16),
			height: wpFromPx(16),
			borderRadius: wpFromPx(8),
			backgroundColor: PRIMARY_COLOR,
		},
	});

	return (
		<View {...elementProps("Dropdown_Wrapper")} style={styles.wrapper}>
			<TouchableOpacity
				{...elementProps("Dropdown_Button")}
				ref={dropdownRef}
				style={[
					styles.dropdownButton,
					{
						backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#ffffff",
					},
				]}
				onPress={handleOpen}
				activeOpacity={0.7}
			>
				<Text
					{...elementProps("Dropdown_SelectedText")}
					style={[styles.dropdownText, { color: "#797979" }]}
				>
					{selected}
				</Text>
				<View
					{...elementProps("Dropdown_Arrow")}
					style={{ transform: [{ rotate: open ? "90deg" : "270deg" }] }}
				>
					<BackIcon color="#797979" />
				</View>
			</TouchableOpacity>

			{open && (
				<Modal {...elementProps("Dropdown_Modal")} transparent visible animationType="fade">
					<TouchableWithoutFeedback
						{...elementProps("Dropdown_ModalClose")}
						onPress={() => setOpen(false)}
					>
						<View {...elementProps("Dropdown_ModalOverlay")} style={styles.modalOverlay}>
							<View
								{...elementProps("Dropdown_List")}
								style={[
									styles.dropdownList,
									{
										height: "70%",
										position: "absolute",
										top: dropdownPos.y + dropdownPos.height,
										left: dropdownPos.x,
										width: dropdownPos.width,
										overflow: "hidden",
										...(style ? style : {}),
										backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#f2f2f2",
										borderColor: app_theme?.mode === "dark" ? "#23262A" : "#f2f2f2",
									},
								]}
							>
								<ScrollView
									{...elementProps("Dropdown_ScrollView")}
									showsVerticalScrollIndicator={false}
								>
									{options.map((option, idx) => {
										const isFirst = idx === 0;
										const isLast = idx === options.length - 1;
										const dynamicRowStyle = {
											...(isFirst && {
												borderTopLeftRadius: 15,
												borderTopRightRadius: 15,
												borderBottomLeftRadius: 5,
												borderBottomRightRadius: 5,
											}),
											...(isLast && {
												borderBottomLeftRadius: 15,
												borderBottomRightRadius: 15,
												borderTopLeftRadius: 5,
												borderTopRightRadius: 5,
											}),
											...(!isFirst && !isLast && { borderRadius: 5 }),
										};

										return (
											<TouchableOpacity
												key={idx}
												style={[
													styles.dropdownOption,
													dynamicRowStyle,
													{
														backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF",
													},
												]}
												onPress={() => {
													onSelect(option);
													setOpen(false);
												}}
												activeOpacity={0.7}
												{...elementProps(`Dropdown_Option_${option}`)}
											>
												<Text
													{...elementProps(`Dropdown_OptionText_${option}`)}
													style={[
														styles.optionText,
														{
															color: app_theme?.mode === "dark" ? "#F2F2F2" : "#323232",
														},
													]}
												>
													{option}
												</Text>
												<View
													{...elementProps(`Dropdown_OptionRadio_${option}`)}
													style={[
														styles.radioOuter,
														selected === option && styles.radioOuterSelected,
														{
															backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#f2f2f2",
														},
													]}
												>
													{selected === option && <View style={styles.radioInner} />}
												</View>
											</TouchableOpacity>
										);
									})}
								</ScrollView>
							</View>
						</View>
					</TouchableWithoutFeedback>
				</Modal>
			)}
		</View>
	);
};

export default React.memo(Dropdown);
