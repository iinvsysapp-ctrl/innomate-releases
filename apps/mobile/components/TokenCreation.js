import React, { useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import { secondUserPinGeneration } from "../Application_Configuration_Modules/api/auth/http_api";
import { PRIMARY, SECONDARY, width } from "../config/theme";
import { interval } from "@react-native-community/rxjs";
import { startWith, takeWhile, scan } from "@react-native-community/rxjs/operators";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { debounce } from "lodash";
import CheckBox from "@react-native-community/checkbox";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { elementProps } from "@packages/shared";

const TokenCreation = (props) => {
	var sub;
	// var code = "000000";
	const [code, setCode] = useState("");
	const [buttonDisable, setButtonDisable] = useState(false);
	const [time, setTime] = useState(59);
	const [assign_admin, Setassign_admin] = useState(false);
	var splitedString = code.split("");
	const errorTag = "ERROR";
	const logTag = "LOG";
	const JSFile = "main";
	const generatePIN = () => {
		var data = {
			serial_no: props.name.params.serial_no,
			secondAdmin: assign_admin,
		};
		saveConsole("Tokencreation.js", "data send to share device pin generation", data);
		secondUserPinGeneration(data)
			.then((response) => {
				saveConsole(logTag, JSFile, "response", response);
				if (response?.status == "success") {
					setCode(response.token);
					setButtonDisable(!buttonDisable);
					sub = count.subscribe((res) => {
						setTime(res);

						if (!res) {
							setButtonDisable(false);
						}
					});
				} else {
					toastShow(Globalstrings.DataNotFoundInServer);
				}
			})
			.catch((error) => {});
	};
	const gen = debounce(generatePIN, 500);
	useEffect(() => {
		return () => {
			if (sub != undefined) sub.unsubscribe();
		};
	}, []);
	var count = interval(1000).pipe(
		startWith(120),
		scan((time) => time - 1),
		takeWhile((time) => time >= 0)
	);
	return (
		<View
          {...elementProps("TokenCreation_Container")}
			style={{
				width: width,
				justifyContent: "space-around",
			}}
		>
			{code ? (
				<View>
					{/* <View
            style={
              {
                // justifyContent: "center",
                // flexDirection: "row",
                // paddingHorizontal: "5%",
              }
            }
          > */}
					<Text
						style={{
							textAlign: "center",
							fontFamily: "ApercuPro-Medium",
							fontSize: 15,
							color: "#ffffff",
							// paddingVertical: height * 0.3,
						}}
					>
						{Globalstrings.yourPinNumberis}
					</Text>
					{/* </View> */}
					<View
						style={{
							justifyContent: "space-around",
							flexDirection: "row",
							paddingHorizontal: "5%",
						}}
					>
						<View
							style={{
								// height: height * 0.085,
								width: width * 0.9,
								flexDirection: "row",
								alignItems: "center",
								// borderWidth: 1,
								justifyContent: "center",
								// backgroundColor: "#202020",
								// borderColor: "rgba(255,255,255,0.3)",
								borderRadius: 5,
							}}
						>
							{splitedString?.map((element, item) => {
								return (
									<Text
										style={{
											textAlign: "center",
											fontFamily: "ApercuPro-Medium",
											fontSize: 45,
											color: PRIMARY,
											paddingHorizontal: width * 0.02,
										}}
										key={item}
									>
										{element}
									</Text>
								);
							})}
						</View>
					</View>
				</View>
			) : (
				<></>
			)}
			{code && time ? (
				<View>
					<Text style={{ color: "white", textAlign: "center" }}>
						{Globalstrings.pinExpiresIn}
						<Text style={{ color: PRIMARY, fontSize: 17 }}> {time} </Text>
						{Globalstrings.seconds}
					</Text>
				</View>
			) : time ? (
				<></>
			) : (
				<View>
					<Text style={{ color: PRIMARY, textAlign: "center" }}>{Globalstrings.pinExpired}</Text>
				</View>
			)}
			<View>
				<View>
					<Text
						style={{
							textAlign: "center",
							fontFamily: "ApercuPro-Medium",
							color: "rgba(255,255,255,0.75)",
							marginHorizontal: "6%",
						}}
					>
						{Globalstrings.GenratePinShareWithDevice}
					</Text>
					{!buttonDisable ? (
						<View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
							<CheckBox
								type={"checkbox"}
								tintColors={{ true: "#F15927", false: SECONDARY }}
								name="red"
								style={{ color: "#fff", borderColor: "#fff" }}
								value={assign_admin}
								onValueChange={(nextvalue) => {
									Setassign_admin(nextvalue);
								}}
							/>
							<Text
								style={{
									fontFamily: "ApercuPro-Medium",
									color: PRIMARY,
									fontWeight: "bold",
									marginLeft: "2%",
								}}
							>
								Assign as admin
							</Text>
						</View>
					) : null}
				</View>
				{!buttonDisable ? (
					<View>
						<Pressable
							{...elementProps("TokenCreation_Gen_Button")}
							style={{
								backgroundColor: "#39FFE7",
								height: 50,
								color: "#fff",
								marginHorizontal: 20,
								borderRadius: 35,
								alignItems: "center",
								justifyContent: "center",
								shadowOffset: { width: 2, height: 2 },
								shadowColor: "black",
								shadowOpacity: 0.2,
								elevation: 5,
								paddingHorizontal: 40,
								marginVertical: 20,
								paddingVertical: 10,
							}}
							onPress={gen}
							disabled={buttonDisable}
							android_ripple={{
								color: "rgba(0,0,0,0.1)",
								borderless: false,
							}}
						>
							<Text
								style={{
									fontFamily: "ApercuPro-Medium",
									fontSize: 15,
									color: "black",
									// opacity: buttonDisable ? 0.6 : 1,
								}}
							>
								{Globalstrings.generatePin}
							</Text>
						</Pressable>
					</View>
				) : (
					<></>
				)}
			</View>
		</View>
	);
};
export default TokenCreation;
