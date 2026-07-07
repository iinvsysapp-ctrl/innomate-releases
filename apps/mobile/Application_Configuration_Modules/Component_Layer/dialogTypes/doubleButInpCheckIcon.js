// import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
// import React from "react";
// import { PRIMARY, SECONDARY } from "../../../config/theme";
// import TitleDescription from "../dialogueBox_Wrapper/titleDescription";
// import CheckBox from "@react-native-community/checkbox";
// import { elementProps } from "@packages/shared";

// const DoubleButInpCheckIcon = (props) => {
// 	return (
// 		<>
// 			<TitleDescription Title={props.title} Description={props.desc} />
// 			{props.extraTag === true && (
// 				<TextInput
// 					{...elementProps("DoubleButInpCheckIcon_Input1")}
// 					placeholder={props.placeholder}
// 					style={{
// 						color: "#000",
// 						fontFamily: "OpenSans-Regular",
// 						width: "90%",
// 						borderBottomColor: SECONDARY,
// 						borderBottomWidth: 1,
// 						paddingVertical: 2,
// 					}}
// 					onChangeText={(text) => props.handleChange(text)}
// 					defaultValue={props.input1Value}
// 				/>
// 			)}

// 			<TextInput
// 				{...elementProps("DoubleButInpCheckIcon_Input2")}
// 				placeholderTextColor={"black"}
// 				placeholder={props.input2Plac}
// 				style={{
// 					color: "#000",
// 					fontFamily: "OpenSans-Regular",
// 					width: "90%",
// 					borderBottomColor: SECONDARY,
// 					borderBottomWidth: 1,
// 					paddingVertical: 2,
// 				}}
// 				secureTextEntry={!props.isChecked}
// 				onChangeText={(text) => {
// 					props.input2Func(text);
// 				}}
// 				defaultValue={props.input2Value}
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
// 			<View
// 				style={{
// 					paddingBottom: "4%",
// 					width: "90%",
// 				}}
// 			>
// 				<Text
// 					style={{
// 						color: "black",
// 						fontFamily: "OpenSans-Regular",
// 						fontSize: 13,
// 						textAlign: "left",
// 						fontFamily: "OpenSans-Regular",
// 					}}
// 				>
// 					{props.icon} {props.iconText}
// 				</Text>
// 			</View>
// 			{props?.iconText1 && (
// 				<View
// 					style={{
// 						width: "90%",
// 					}}
// 				>
// 					<Text
// 						style={{
// 							color: "black",
// 							fontFamily: "OpenSans-Regular",
// 							fontSize: 13,
// 							textAlign: "left",
// 							fontFamily: "OpenSans-Regular",
// 						}}
// 					>
// 						{props.icon1} {props.iconText1}
// 					</Text>
// 				</View>
// 			)}
// 			<View
// 				style={{
// 					width: "100%",
// 					flexDirection: "row",
// 					justifyContent: "center",
// 					alignItems: "center",
// 					gap: 20,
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
// 							justifyContent: "center",
// 							backgroundColor: "#FFFFFF",
// 							padding: "2%",

// 							width: 110,
// 							borderRadius: 25,
// 						}}
// 					>
// 						<Text
// 							style={{
// 								color: "black",
// 								fontFamily: "OpenSans-Regular",
// 								fontSize: 18,
// 								fontWeight: "normal",
// 								textAlign: "center",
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
// 							justifyContent: "center",
// 							backgroundColor: PRIMARY,
// 							padding: "2%",
// 							borderRadius: 25,
// 							width: 110,
// 						}}
// 					>
// 						<Text
// 							style={{
// 								color: "white",
// 								fontFamily: "OpenSans-Regular",
// 								fontSize: 18,
// 								fontWeight: "normal",
// 								textAlign: "center",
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

// const styles = StyleSheet.create({
// 	iconGroup: {
// 		display: "flex",
// 		width: "90%",
// 		flexDirection: "row",
// 		alignItems: "center",
// 	},
// });

// export default DoubleButInpCheckIcon;
