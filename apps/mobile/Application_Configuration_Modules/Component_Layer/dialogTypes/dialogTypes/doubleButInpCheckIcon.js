// import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
// import React from "react";
// import { PRIMARY, SECONDARY } from "../../config/theme";
// import TitleDescription from "../dialogueBox_Wrapper/titleDescription";
// import CheckBox from "@react-native-community/checkbox";
// import { elementProps } from "@packages/shared";

// const DoubleButInpCheckIcon = (props) => {
// 	return (
// 		<>
// 			<TitleDescription Title={props.title} Description={props.desc} />
// 			{props.extraTag != null && (
// 				<TextInput
// 					{...elementProps("DoubleButInpCheckIcon_Input1")}
// 					placeholder={props.extraPlaceH}
// 					style={{
// 						color: "#000",
// 						fontFamily: "OpenSans-Regular",
// 						width: "90%",
// 						borderBottomColor: SECONDARY,
// 						borderBottomWidth: 1,
// 						paddingVertical: 2,
// 					}}
// 					// secureTextEntry={!isChecked}
// 					onChangeText={(extraValue) => {
// 						props.setExtraValue(extraValue);
// 					}}
// 					value={props.extraValue}
// 				/>
// 			)}
// 			<TextInput
// 				{...elementProps("DoubleButInpCheckIcon_Input2")}
// 				placeholder={props.placeholder}
// 				style={{
// 					color: "#000",
// 					fontFamily: "OpenSans-Regular",
// 					width: "90%",
// 					borderBottomColor: SECONDARY,
// 					borderBottomWidth: 1,
// 					paddingVertical: 2,
// 				}}
// 				secureTextEntry={!props.isChecked}
// 				onChangeText={props.handleChange}
// 				defaultValue={props.pwd}
// 			/>

// 			<View
// 				style={{
// 					width: "95%",
// 					flexDirection: "row",
// 					alignItems: "center",
// 					justifyContent: "flex-start",
// 					marginVertical: "2%",
// 				}}
// 			>
// 				<CheckBox
// 					value={props.isChecked}
// 					tintColors={{
// 						true: PRIMARY,
// 						false: SECONDARY,
// 					}}
// 					onValueChange={() => props.setIsChecked(!props.isChecked)}
// 				/>
// 				<Text
// 					style={{
// 						color: "rgba(0,0,0,0.8)",
// 						fontFamily: "OpenSans-Regular",
// 						marginLeft: "2%",
// 					}}
// 				>
// 					{props.checkboxText}
// 				</Text>
// 			</View>
// 			<View style={styles.iconGroup}>
// 				{props.icon}
// 				<Text style={{ marginLeft: "2%" }}>{props.iconText}</Text>
// 			</View>
// 			<View
// 				style={{
// 					width: "95%",
// 					flexDirection: "row",
// 					justifyContent: "space-around",
// 					paddingTop: "5%",
// 					marginBottom: "5%",
// 				}}
// 			>
// 				<View>
// 					<TouchableOpacity
// 						{...elementProps("DoubleButInpCheckIcon_Button1")}
// 						onPress={props.cancel_dismissModal}
// 						style={{
// 							borderWidth: 1,
// 							alignItems: "center",
// 							backgroundColor: "#FFFFFF",
// 							padding: "2%",
// 							width: 125,
// 							borderRadius: 25,
// 						}}
// 					>
// 						<Text
// 							style={{
// 								color: "black",
// 								fontFamily: "OpenSans-Regular",
// 								fontSize: 18,
// 								fontWeight: "normal",
// 								top: 2,
// 							}}
// 						>
// 							Cancel
// 						</Text>
// 					</TouchableOpacity>
// 				</View>
// 				<View>
// 					<TouchableOpacity
// 						{...elementProps("DoubleButInpCheckIcon_Button2")}
// 						onPress={props.submit_dismissModal}
// 						style={{
// 							alignItems: "center",
// 							backgroundColor: PRIMARY,
// 							padding: "2%",
// 							borderRadius: 25,
// 							width: 125,
// 						}}
// 					>
// 						<Text
// 							style={{
// 								color: "white",
// 								fontFamily: "OpenSans-Regular",
// 								fontSize: 18,
// 								fontWeight: "normal",
// 								top: 2,
// 							}}
// 						>
// 							Submit
// 						</Text>
// 					</TouchableOpacity>
// 				</View>
// 			</View>
// 		</>
// 	);
// };

// export default DoubleButInpCheckIcon;

// const styles = StyleSheet.create({});
