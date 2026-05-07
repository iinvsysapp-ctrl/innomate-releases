import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	FlatList,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
	Modal,
	Platform,
	TouchableWithoutFeedback,
	ScrollView,
	Keyboard,
	KeyboardAvoidingView,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useSelector } from "react-redux";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR, width } from "../config/theme";
import { useResponsive } from "../config/responsiveConvert";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { toPascalCase } from "../UserControl_Management/helper";
import { elementProps } from "@packages/shared";
const Hierarchy_Component = ({
	data,
	activeTab,
	handleAddItem,
	handleItemClick,
	roomTypes = [],
	isLastTab = false,
	updateHierarchyData,
	EditHierarchy,
	UpdatedEditedHierarchyData,
	deleteHierarchyData,
}) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const [inputText, setInputText] = useState("");
	const [isEditable, setIsEditable] = useState(true);
	const [showInput, setShowInput] = useState(false);
	const [selectedRoomType, setSelectedRoomType] = useState(null);
	const [dropdownVisible, setDropdownVisible] = useState(false);
	const [editIndex, setEditIndex] = useState(null);
	const [editText, setEditText] = useState("");
	const [editCategory, setEditCategory] = useState(null);
	const [editingCategoryDropdown, setEditingCategoryDropdown] = useState(false);

	const handleAddClick = () => {
		setInputText("");
		setSelectedRoomType(null);
		setShowInput(true);
		setIsEditable(true);
	};
	const editTextInputRef = useRef(null);
	const addTextInputRef = useRef(null);
	// For edit mode
	useEffect(() => {
		if (editIndex !== null && editTextInputRef.current) {
			editTextInputRef.current.focus();
		}
	}, [editIndex]);

	// For add mode
	useEffect(() => {
		if (showInput && addTextInputRef.current) {
			addTextInputRef.current.focus();
		}
	}, [showInput]);

	const handleConfirmAdd = () => {
		if (!inputText.trim()) {
			toastShow("Field cannot be empty");
			return;
		}

		if (isLastTab && !selectedRoomType?.room_type) {
			toastShow("Please select the room type");
			return;
		}
		const itemToAdd = inputText.trim();
		let category = null;
		if (isLastTab && selectedRoomType) {
			category = selectedRoomType;
		}
		handleAddItem(itemToAdd, category);
		setInputText("");
		setSelectedRoomType(null);
		setShowInput(false);
		setIsEditable(false);
	};

	const handleEditItem = (singleItem, index) => {
		if (singleItem?.dev_role == 1 || singleItem?.dev_role == null) {
			setShowInput(false);
			const item = data[index];
			setEditIndex(index);
			setEditText(item.name);
			setEditCategory({ room_type: item.catagory, room_image: item.catagory_image });
		} else {
			toastShow("You don't have access for this");
		}
	};

	const handleConfirmEdit = () => {
		if (!editText.trim()) {
			toastShow("Field cannot be empty");
			return;
		}
		if (isLastTab && !editCategory?.room_type) {
			toastShow("Please select the room type");
			return;
		}
		if (!EditHierarchy) {
			const updatedItem = {
				...data[editIndex],
				name: editText.trim(),
			};

			if (editCategory) {
				updatedItem.catagory = editCategory.room_type;
				updatedItem.catagory_image = editCategory.image;
			}

			const updatedData = [...data];
			updatedData[editIndex] = updatedItem;

			updateHierarchyData(updatedData);
			setEditIndex(null);
			setEditText("");
			setEditCategory(null);
		} else {
			UpdatedEditedHierarchyData(editText.trim(), data, editIndex, editCategory);
			setEditIndex(null);
			setEditText("");
			setEditCategory(null);
		}
	};

	const handleRemoveItem = (singleItem, index) => {
		if (singleItem?.dev_role == 1 || singleItem?.dev_role == null) {
			if (!EditHierarchy) {
				const newData = [...data];
				newData.splice(index, 1);
				updateHierarchyData(newData);
			} else {
				deleteHierarchyData(index);
			}
		} else {
			toastShow("You don't have access for this");
		}
	};

	const styles = StyleSheet.create({
		card: {
			borderRadius: 10,
			// overflow: "hidden",
			maxHeight: height - 300,
			height: "60%",
			flex: 1,
			marginTop: hpFromPx(15),
			marginBottom: hpFromPx(20),
		},
		listItem: {
			backgroundColor: "#F2F2F2",
			flexDirection: "row",
			borderRadius: 10,
			width: "100%",
			marginBottom: hpFromPx(5),
			shadowColor: "#8E8E8E",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.1,
			shadowRadius: 4,
			elevation: 3,
			alignItems: "center",
		},
		inputBox: {
			backgroundColor: "#F2F2F2",
			borderTopLeftRadius: 10,
			borderBottomLeftRadius: 10,
			paddingLeft: wpFromPx(10),
			height: hpFromPx(isTablet ? 70 : 56),
			width: "60%",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: wpFromPx(isTablet ? 18 : activeTab.length >= 8 ? 13 : 14),
			color: "#08100C",
		},
		inputView: {
			backgroundColor: "#F2F2F2",
			flexDirection: "row",
			borderRadius: 10,
			width: "100%",

			marginTop: hpFromPx(10),
			shadowColor: "#8E8E8E",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.1,
			shadowRadius: 4,
			elevation: 3,
			alignItems: "center",
			paddingHorizontal: wpFromPx(10),
		},
		iconBox: {
			width: wpFromPx(40),
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(60),
		},
		dropdownBox: {
			backgroundColor: "#D9D9D9",
			borderRadius: 8,
			paddingHorizontal: wpFromPx(10),
			height: hpFromPx(40),
			justifyContent: "center",
			alignItems: "center",
			width: activeTab.length >= 7 ? wpFromPx(120) : wpFromPx(140),
			// marginHorizontal: 5,
		},
		dropdownBoxText: {
			color: "#000",
			fontSize: rfFromPx(isTablet ? 14 : 12),
			maxWidth: "100%",
		},
		addRoomButton: {
			marginTop: hpFromPx(10),
			height: hpFromPx(isTablet ? 70 : 56),
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: "#F2F2F2",
			borderRadius: 10,
			// marginBottom: hpFromPx(10),
		},
		addRoomText: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			color: "#555",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0,0,0,0.5)",
			justifyContent: "center",
			alignItems: "center",
		},
		dropdownList: {
			backgroundColor: "#fff",
			borderRadius: 10,
			width: isTablet ? width - 300 : width - 60,
			maxHeight: "50%", // Important: allow scroll
			padding: 15,
		},
		dropdownItem: {
			paddingVertical: hpFromPx(10),
			// borderBottomWidth: 1,
			borderBottomColor: "#ccc",
		},

		optionText: {
			padding: hpFromPx(5),
			fontSize: rfFromPx(16),
			color: "#333",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		popupMenu: {
			padding: hpFromPx(8),
			borderRadius: 10,
			backgroundColor: "#fff",
			elevation: 5,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.2,
			shadowRadius: 4,
		},
		dropDownText: {
			fontSize: rfFromPx(16),
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "600",
		},
	});

	return (
		<View {...elementProps("Hierarchy_CardContainer")} style={styles.card}>
			<KeyboardAvoidingView
				{...elementProps("Hierarchy_KeyboardAvoidingView")}
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={{ flex: 1 }}
				keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
			>
				<ScrollView
					{...elementProps("Hierarchy_MainScrollView")}
					showsVerticalScrollIndicator={false}
					style={{ paddingBottom: hpFromPx(50) }}
					keyboardShouldPersistTaps="handled"
				>
					{data.map((item, index) => (
						<View
							{...elementProps(`Hierarchy_ListItemContainer_${index}`)}
							style={[
								styles.listItem,
								{
									backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
									color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
								},
							]}
							key={index}
						>
							<View
								{...elementProps(`Hierarchy_EditRow_${index}`)}
								style={{ width: "90%", flexDirection: "row", alignItems: "center" }}
							>
								{editIndex === index ? (
									<>
										<TextInput
											{...elementProps(`Hierarchy_EditInput_${index}`)}
											style={[
												styles.inputBox,
												{
													backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
													color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
													flex: 1,
												},
											]}
											placeholderTextColor="#797979"
											value={editText}
											onChangeText={(e) => {
												setEditText(e);
											}}
											maxLength={isLastTab ? 25 : 20}
											ref={editTextInputRef}
										/>
										{isLastTab && (
											<TouchableOpacity
												{...elementProps(`Hierarchy_EditCategoryDropdown_${index}`)}
												style={[
													styles.dropdownBox,
													{
														backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#DDDDDD",
													},
												]}
												onPress={() => {
													setEditingCategoryDropdown(true);
													setDropdownVisible(true);
												}}
											>
												<Text
													{...elementProps(`Hierarchy_EditCategoryText_${index}`)}
													numberOfLines={1}
													ellipsizeMode="tail"
													style={[
														styles.dropdownBoxText,
														{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#08100C" },
													]}
												>
													{toPascalCase(editCategory?.room_type) || "Select Type"}
												</Text>
											</TouchableOpacity>
										)}
										<TouchableWithoutFeedback onPress={() => {}}>
											<TouchableOpacity
												{...elementProps(`Hierarchy_EditCancel_${index}`)}
												style={styles.iconBox}
												onPress={() => setEditIndex(null)}
											>
												<Icon name="x" size={wpFromPx(isTablet ? 26 : 22)} color="red" />
											</TouchableOpacity>
										</TouchableWithoutFeedback>
										<TouchableWithoutFeedback onPress={() => {}}>
											<TouchableOpacity
												{...elementProps(`Hierarchy_EditConfirm_${index}`)}
												style={styles.iconBox}
												onPress={handleConfirmEdit}
											>
												<Icon name="check" size={wpFromPx(isTablet ? 26 : 22)} color="green" />
											</TouchableOpacity>
										</TouchableWithoutFeedback>
									</>
								) : (
									<TouchableOpacity
										{...elementProps(`Hierarchy_Item_${index}`)}
										onPress={() => handleItemClick(item)}
										style={{
											flex: 1,
											flexDirection: "row",
											alignItems: "center",
											justifyContent: "space-between",
										}}
									>
										<TextInput
											{...elementProps(`Hierarchy_ItemInput_${index}`)}
											pointerEvents="none"
											style={[
												styles.inputBox,
												{
													backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
													color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
												},
											]}
											placeholderTextColor="#797979"
											placeholder={`Enter ${activeTab.toLowerCase()} name`}
											value={toPascalCase(item.name)}
											maxLength={isLastTab ? 25 : 20}
											editable={false}
										/>
										{isLastTab && (
											<View
												style={[
													styles.dropdownBox,
													{
														backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#DDDDDD",
													},
												]}
											>
												<Text
													numberOfLines={1}
													ellipsizeMode="tail"
													style={[
														styles.dropdownBoxText,
														{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#08100C" },
													]}
												>
													{toPascalCase(item?.catagory) || "Select Type"}
												</Text>
											</View>
										)}
									</TouchableOpacity>
								)}
							</View>
							{editIndex !== index && (
								<Menu>
									<MenuTrigger {...elementProps(`Hierarchy_ItemMenu_${index}`)}>
										<View style={styles.iconBox}>
											<Icon name="more-vertical" size={wpFromPx(isTablet ? 26 : 22)} color="#797979" />
										</View>
									</MenuTrigger>
									<MenuOptions
										customStyles={{
											optionsContainer: [styles.popupMenu, { backgroundColor: app_theme.background }],
										}}
									>
										<MenuOption
											{...elementProps(`Hierarchy_EditOption_${index}`)}
											onSelect={() => handleEditItem(item, index)}
										>
											<Text style={[styles.optionText, { color: app_theme.text }]}>Edit</Text>
										</MenuOption>
										<MenuOption
											{...elementProps(`Hierarchy_RemoveOption_${index}`)}
											onSelect={() => handleRemoveItem(item, index)}
										>
											<Text style={[styles.optionText, { color: app_theme.text }]}>Remove</Text>
										</MenuOption>
									</MenuOptions>
								</Menu>
							)}
						</View>
					))}

					{showInput && (
						<View
							style={[
								styles.inputView,
								{
									backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
									color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
								},
								{ marginBottom: !EditHierarchy ? hpFromPx(20) : hpFromPx(50) },
							]}
						>
							<TextInput
								{...elementProps("Hierarchy_AddInput")}
								style={[
									styles.inputBox,
									{
										// color: app_theme?.mode === "dark" ? "#DDDDDD" : "#262626",
										flex: 1,
										backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
										color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
									},
								]}
								placeholderTextColor="#797979"
								placeholder={`Enter ${activeTab.toLowerCase()} name`}
								onChangeText={(e) => {
									setInputText(e);
								}}
								onPressIn={() => {}}
								value={inputText}
								editable={isEditable}
								maxLength={isLastTab ? 25 : 20}
								ref={addTextInputRef}
							/>

							{isLastTab && (
								<TouchableOpacity
									{...elementProps("Hierarchy_AddCategoryDropdown")}
									style={[
										styles.dropdownBox,
										{
											backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#DDDDDD",
										},
									]}
									onPress={() => {
										setDropdownVisible(true);
										setEditingCategoryDropdown(false);
									}}
								>
									<Text
										style={[
											styles.dropdownBoxText,
											{
												color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
											},
										]}
									>
										{toPascalCase(selectedRoomType?.room_type) || "Select Type"}
									</Text>
								</TouchableOpacity>
							)}

							<TouchableWithoutFeedback onPress={() => {}}>
								<TouchableOpacity
									{...elementProps("Hierarchy_AddCancel")}
									style={styles.iconBox}
									onPress={() => setShowInput(false)}
								>
									<Icon name="x" size={wpFromPx(isTablet ? 26 : 22)} color="red" />
								</TouchableOpacity>
							</TouchableWithoutFeedback>

							<TouchableWithoutFeedback onPress={() => {}}>
								<TouchableOpacity
									{...elementProps("Hierarchy_AddConfirm")}
									style={styles.iconBox}
									onPress={handleConfirmAdd}
								>
									<Icon name="check" size={wpFromPx(isTablet ? 26 : 22)} color="green" />
								</TouchableOpacity>
							</TouchableWithoutFeedback>
						</View>
					)}
				</ScrollView>
			</KeyboardAvoidingView>

			{!showInput && editIndex == null && (
				<TouchableOpacity
					{...elementProps("Hierarchy_AddButton")}
					style={[
						styles.addRoomButton,
						{
							backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
							color: app_theme?.mode == "dark" ? "#F2F2F2" : "#23262A",
						},
					]}
					onPress={handleAddClick}
				>
					<Text style={[styles.addRoomText, { color: app_theme.text }]}>
						{<Icon name="plus" size={wpFromPx(24)} color={app_theme.text} />} {activeTab}
					</Text>
				</TouchableOpacity>
			)}

			<Modal visible={dropdownVisible} transparent animationType="fade">
				<TouchableOpacity
					{...elementProps("HierarchyComponent_Button")}
					style={styles.modalOverlay}
					activeOpacity={1}
					onPress={() => setDropdownVisible(false)}
				>
					<TouchableWithoutFeedback>
						<View
							{...elementProps("Hierarchy_DropdownList")}
							style={[
								styles.dropdownList,
								{
									backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
								},
							]}
						>
							<ScrollView
								{...elementProps("Hierarchy_DropdownScrollView")}
								showsVerticalScrollIndicator={false}
							>
								{[...roomTypes]
									.sort((a, b) => {
										const aIsOthers = a.room_type?.toLowerCase() == "others";
										const bIsOthers = b.room_type?.toLowerCase() == "others";
										return aIsOthers - bIsOthers; // pushes "others" to the end
									})
									.map((type, idx) => (
										<TouchableOpacity
											key={idx}
											{...elementProps(`Hierarchy_DropdownOption_${idx}`)}
											style={styles.dropdownItem}
											onPress={() => {
												if (editingCategoryDropdown) {
													setEditCategory(type);
												} else {
													setSelectedRoomType(type);
												}
												setDropdownVisible(false);
											}}
										>
											<Text
												style={[
													styles.dropDownText,
													{ color: app_theme?.mode === "dark" ? "#F2F2F2" : "#23262A" },
												]}
											>
												{toPascalCase(type.room_type)}
											</Text>
										</TouchableOpacity>
									))}
							</ScrollView>
						</View>
					</TouchableWithoutFeedback>
				</TouchableOpacity>
			</Modal>
		</View>
	);
};

export default Hierarchy_Component;
