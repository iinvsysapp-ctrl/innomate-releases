// GlobalCustomDialog.js
import React, { useState, useEffect } from "react";
import {
	View,
	StyleSheet,
	Keyboard,
	KeyboardAvoidingView,
	TouchableWithoutFeedback,
	Platform,
	BackHandler,
	Dimensions,
	StatusBar,
	ScrollView,
} from "react-native";
const { width } = Dimensions.get("window");

import DoubleButInpCheckIcon from "../dialogTypes/doubleButInpCheckIcon.native";
import DoubleButInpImgCheckIcon from "../dialogTypes/doubleButInpImgCheckIcon.native";
import DoubleButTitleDesc from "../dialogTypes/doubleButTitleDesc.native";
import DoubleButInpTitleDesc from "../dialogTypes/doubleButInpTitleDesc.native";
import SingleButTitleDesc from "../dialogTypes/singleButIconTitleDesc.native";
import DoubleButTitleDesc1 from "../dialogTypes/doubleButTitleDesc1.native";
import BottomPopup from "../dialogTypes/BottomPopup.native";
import { elementProps } from "../../helper";
import { useTheme } from "@packages/shared";
import { BORDER_RADIUS } from "@innomate/theme/base/spacing";

const GlobalCustomDialog = ({ dialogs = [], onHide }) => {
	const [localDialogs, setLocalDialogs] = useState(dialogs);
	const { theme } = useTheme();
	const IOS_OFFSET = Platform.OS === "ios" ? 44 : 0;

	const styles = StyleSheet.create({
		modalContainer: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			justifyContent: "center",
			alignItems: "center",
			zIndex: 9999,
			elevation: 9999,
			flex: 1,
		},
		backdrop: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			backgroundColor: "rgba(0,0,0,0.4)",
		},
		modalView: {
			width: width * 0.8,
			padding: "2%",
			backgroundColor: theme.colors.card1,
			borderRadius: BORDER_RADIUS.md,
			alignItems: "center",
			elevation: 10000,
			zIndex: 10000,
		},
	});

	// Sync when dialogs prop changes from DialogService
	useEffect(() => {
		setLocalDialogs(dialogs);
	}, [dialogs]);

	// Block Android hardware back when dialog is open
	useEffect(() => {
		if (localDialogs.length > 0) {
			const backHandler = BackHandler.addEventListener("hardwareBackPress", () => true);
			return () => backHandler.remove();
		}
	}, [localDialogs.length]);

	const handleChangeText = (text) => {
		setLocalDialogs((prev) => {
			const updated = [...prev];
			if (updated.length > 0) {
				updated[updated.length - 1] = {
					...updated[updated.length - 1],
					input2Value: text,
				};
			}
			return updated;
		});
	};

	const cancel_dismissModal = (dialogParams) => {
		dialogParams?.but1Func?.();
		onHide?.();
	};

	const submit_dismissModal = (dialogParams) => {
		Keyboard.dismiss();
		dialogParams?.but2Func?.(dialogParams?.input2Value);
		if (dialogParams.isClose !== false) {
			onHide?.();
		}
	};

	const secondary_submit_dismissModal = (dialogParams) => {
		Keyboard.dismiss();
		dialogParams?.but3Func?.();
		if (dialogParams.isClose !== false) {
			onHide?.();
		}
	};

	const renderPopUp = (dialogParams) => {
		switch (dialogParams.model) {
			case 1:
				return (
					<DoubleButInpCheckIcon
						title={dialogParams.title}
						desc={dialogParams.desc}
						placeholder={dialogParams.input1Plac}
						handleChange={dialogParams.input1Func}
						input1Value={dialogParams.input1Value}
						input2Plac={dialogParams.input2Plac}
						input2Func={dialogParams.input2Func || handleChangeText}
						input2Value={dialogParams.input2Value}
						isChecked={dialogParams.checkBox}
						setIsChecked={(checked) =>
							setLocalDialogs((prev) => {
								const updated = [...prev];
								updated[updated.length - 1] = {
									...updated[updated.length - 1],
									checkBox: checked,
								};
								return updated;
							})
						}
						checkboxText={dialogParams.checkBoxText}
						icon={dialogParams.icon}
						iconText={dialogParams.iconText}
						icon1={dialogParams?.icon1}
						iconText1={dialogParams?.iconText1}
						extraTag={dialogParams.extraTag}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);

			case 2:
				return (
					<DoubleButInpImgCheckIcon
						title={dialogParams.title}
						desc={dialogParams.desc}
						image={dialogParams.image}
						placeholder={dialogParams.input2Plac}
						handleChange={dialogParams.input2Func || handleChangeText}
						input1Value={dialogParams.input2Value}
						isChecked={dialogParams.checkBox}
						setIsChecked={(checked) =>
							setLocalDialogs((prev) => {
								const updated = [...prev];
								updated[updated.length - 1] = {
									...updated[updated.length - 1],
									checkBox: checked,
								};
								return updated;
							})
						}
						checkboxText={dialogParams.checkBoxText}
						icon={dialogParams.icon}
						iconText={dialogParams.iconText}
						icon1={dialogParams?.icon1}
						iconText1={dialogParams?.iconText1}
						extraTag={dialogParams.extraTag}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);
			case 3:
				return (
					<DoubleButTitleDesc
						title={dialogParams.title}
						desc={dialogParams.desc}
						note={dialogParams.note}
						but1Text={dialogParams.but1Text}
						but2Text={dialogParams.but2Text}
						variant={dialogParams.variant}
						icon={dialogParams.icon}
						iconBgColor={dialogParams.iconBgColor}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
						secondary_submit_dismissModal={() => secondary_submit_dismissModal(dialogParams)}
					/>
				);

			case 4:
				return (
					<DoubleButInpTitleDesc
						title={dialogParams.title}
						desc={dialogParams.desc}
						but1Text={dialogParams.but1Text}
						but2Text={dialogParams.but2Text}
						variant={dialogParams.variant}
						placeholder={dialogParams.input2Plac}
						handleChange={dialogParams.input2Func || handleChangeText}
						input2Value={dialogParams.input2Value}
						isClose={dialogParams.isClose ?? true}
						illustration={dialogParams.illustration}
						hint={dialogParams.hint}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);

			case 5:
				return (
					<SingleButTitleDesc
						title={dialogParams.title}
						desc={dialogParams.desc}
						but1Text={dialogParams.but1Text}
						icon={dialogParams.icon}
						iconText={dialogParams.iconText}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);

			case 6:
				return (
					<DoubleButTitleDesc1
						title={dialogParams.title}
						desc={dialogParams.desc}
						but1Text={dialogParams.but1Text}
						but2Text={dialogParams.but2Text}
						cancel_dismissModal={() => cancel_dismissModal(dialogParams)}
						submit_dismissModal={() => submit_dismissModal(dialogParams)}
					/>
				);

			case 7:
				return (
					<dialogParams.component
						data={dialogParams?.data}
						title={dialogParams?.title}
						onSubmit={() => submit_dismissModal(dialogParams)}
						onClose={onHide}
					/>
				);

			default:
				return null;
		}
	};

	if (localDialogs.length === 0) return null;

	return (
		<>
			{localDialogs.map((dialogParams, index) =>
				dialogParams.ispopup ? (
					<TouchableWithoutFeedback key={index} onPress={Keyboard.dismiss}>
						<View {...elementProps("popUpConfiguration_Container")} style={styles.modalContainer}>
							{/* Backdrop */}
							<View style={styles.backdrop} />

							{/* Dialog box */}
							<KeyboardAvoidingView
								style={{ flex: 1, justifyContent: "center", alignItems: "center", width: "100%" }}
								behavior={Platform.OS === "ios" ? "padding" : "height"}
								keyboardVerticalOffset={IOS_OFFSET}
							>
								<ScrollView
									contentContainerStyle={{
										flexGrow: 1,
										justifyContent: "center",
										alignItems: "center",
										paddingVertical: 20,
									}}
									keyboardShouldPersistTaps="handled"
									showsVerticalScrollIndicator={false}
								>
									<TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
										<View style={styles.modalView}>{renderPopUp(dialogParams)}</View>
									</TouchableWithoutFeedback>
								</ScrollView>
							</KeyboardAvoidingView>
						</View>
					</TouchableWithoutFeedback>
				) : (
					<View key={index} style={styles.modalContainer}>
						<View style={styles.backdrop} />
						<BottomPopup
							notClose={dialogParams.notClosePopup}
							Component={() => renderPopUp(dialogParams)}
							onClose={onHide}
						/>
					</View>
				),
			)}
		</>
	);
};

export default GlobalCustomDialog;
