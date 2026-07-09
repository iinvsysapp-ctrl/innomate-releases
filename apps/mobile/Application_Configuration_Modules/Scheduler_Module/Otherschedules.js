import React from "react";
import { View, Text, SafeAreaView, TouchableOpacity, Pressable } from "react-native";
import { PRIMARY, height, width, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import ToggleSwitch from "toggle-switch-react-native";
import { log, scheduleEndTime_Func, elementProps } from "@packages/shared";
import { toastShow } from "../screenComponents/All_toast";
import Globalstrings from "../Localisation/Localisation";
import { PRODUCT_TYPE } from "../../constants";

// import { scheduleEndTime_Func } from "./Schedule_Operation";

const Otherschedules = (props) => {
	var data = props.others ? props.others : [];
	var len = data.filter(function (element) {
		return element.appid != props.appid;
	});
	log.sys("props in other schedules", { len, props, appidType: typeof props.appid });
	const handlemodify = () => {
		toastShow(Globalstrings.CanModifyOtherUserSchedule);
	};

	return (
		<SafeAreaView>
			<View>
				{(() => {
					var data = props.others ? props.others : [];
					var len = data.filter(function (element) {
						return element.appid != props.appid;
					});
					if (props.others == null || len == 0) {
						return (
							<View
								style={{
									display: "flex",
									justifyContent: "center",
									alignItems: "center",
									height: height - 220,
								}}
							>
								<Text
									style={{
										color: "white",
										fontFamily: FONT_FAMILY_SEMIBOLD,
										fontWeight: "bold",
										alignItems: "center",
									}}
								>
									{Globalstrings.NoOthersSchedulesFound}
								</Text>
							</View>
						);
					}
				})()}
				<Pressable {...elementProps("Otherschedules_Modify_Button")} onPress={handlemodify}>
					{props.others &&
						props.others
							.filter(function (element) {
								return element.appid != props.appid;
							})
							.map((e, i) => {
								var Hhour = e.heatingduration / 60;
								var Hminutes = e.heatingduration % 60;
								return (
									<View
										key={i}
										style={{
											borderBottomWidth: 1,
											borderBottomColor: "#716F81",
											paddingVertical: 5,
											paddingBottom: 10,
										}}
									>
										<View
											style={{
												flexDirection: "row",
												justifyContent: "space-between",
												alignItems: "center",
											}}
										>
											<TouchableOpacity {...elementProps("Otherschedules_Button")}>
												<View
													style={{
														alignItems: "flex-end",
														flexDirection: "row",
													}}
												>
													{(() => {
														var hour = new Date(e.selectedtime).getHours();
														var min = new Date(e.selectedtime).getMinutes();
														return (
															<Text
																{...elementProps("OtherUsersSchedule_Time")}
																style={{
																	fontSize: 35,
																	fontFamily: FONT_FAMILY_SEMIBOLD,
																	color: e.toggle ? PRIMARY : "#716F81",
																	fontWeight: "500",
																}}
															>
																{((hour + 11) % 12) + 1}:{min > 9 ? min : "0" + min}
															</Text>
														);
													})()}
													{(() => {
														var hour = new Date(e.selectedtime).getHours();
														return (
															<Text
																{...elementProps("OtherUsersSchedule_Time_Meridiem")}
																style={{
																	fontFamily: FONT_FAMILY_SEMIBOLD,
																	paddingLeft: 3,
																	paddingVertical: 5,
																	color: e.toggle ? PRIMARY : "#716F81",
																	fontWeight: "400",
																}}
															>
																{hour >= 12 ? "PM" : "AM"}{" "}
															</Text>
														);
													})()}
													{(() => {
														var hour = new Date(e.selectedtime).getHours();
														var min = new Date(e.selectedtime).getMinutes();
														let endtime = scheduleEndTime_Func(e.selectedtime, e.heatingduration);
														return (
															<>
																<Text
																	{...elementProps("OtherUsersSchedule_Time")}
																	style={{
																		fontSize: 35,
																		fontFamily: FONT_FAMILY_SEMIBOLD,
																		color: e.toggle ? PRIMARY : "#716F81",
																		fontWeight: "500",
																	}}
																>
																	{" "}
																	-{" "}
																	{`${endtime.endHour}:${
																		endtime.endMinute > 9 ? endtime.endMinute : "0" + endtime.endMinute
																	}`}
																</Text>
																<Text
																	{...elementProps("OtherUsersSchedule_Time_Meridiem")}
																	style={{
																		fontFamily: FONT_FAMILY_SEMIBOLD,
																		paddingLeft: 3,
																		paddingVertical: 5,
																		color: e.toggle ? PRIMARY : "#716F81",
																		fontWeight: "400",
																	}}
																>
																	{`${endtime.endMeridiem}`}
																</Text>
															</>
														);
													})()}
												</View>
											</TouchableOpacity>
											<View
												style={{
													flexDirection: "column",
													//  justifyContent: "center",
													//  paddingTop: 10,
												}}
											>
												<View
													style={{
														flexDirection: "column",
														// justifyContent: "center",
														top: 15,
														opacity: e.enable_disable == 1 ? 1 : 0.5,
													}}
												>
													<ToggleSwitch
														{...elementProps("OtherUsersSchedule_Switch")}
														isOn={e.toggle}
														onColor={PRIMARY}
														offColor="#716F81"
														size="medium"
														circleColor="#000"
														onToggle={handlemodify}
													/>
												</View>
												{/* <View>
             {PRODUCT_TYPE == "6" && (
              <Text {...elementProps("OtherUsersSchedule_Schedule_Type")}
               style={{
                color: e.toggle ? PRIMARY : "#716F81",
                top: 20,
                right: 10,
                opacity: e.enable_disable == 1 ? 1 : 0.5,
               }}
              >
               {e.endAction ? Globalstrings.offDuration : Globalstrings.onDuration}
              </Text>
             )}
            </View> */}
											</View>
										</View>
										<View style={{ flexDirection: "column" }}>
											{(() => {
												if (e.weekdays.length === 7 && e.repeat == true) {
													return (
														<Text
															style={{
																fontFamily: FONT_FAMILY_REGULAR,
																opacity: 1,
																textDecorationLine: "none",
																color: e.toggle
																	? e.synced == false
																		? "red"
																		: PRIMARY
																	: e.synced == false
																	? "red"
																	: "#716F81",
																paddingLeft: 5,
																fontWeight: "400",
															}}
														>
															{Globalstrings.HeatingDuration}
															{": "}
															{Hhour == 0 && Hminutes == 0 ? Globalstrings.alwayson : ""}
															{Hhour >= 1 ? Math.trunc(Hhour) + " " + Globalstrings.hrs : ""}{" "}
															{Hminutes >= 1 ? Math.trunc(Hminutes) + " " + Globalstrings.mins : ""}
															{"\n"}
															<Text
																style={{
																	fontFamily: FONT_FAMILY_REGULAR,
																	opacity: e.enable_disable == 1 ? 1 : 0.5,
																	textDecorationLine:
																		e.enable_disable == 0 && e.synced == false ? "line-through" : "none",
																	color: e.toggle ? "#FFFFFF" : "#716F81",
																	paddingLeft: 5,
																	fontWeight: "400",
																}}
															>
																{Globalstrings.everyday}
															</Text>
														</Text>
													);
												} else if (e.weekdays.length > 0 && e.repeat == true) {
													var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];
													var t = days.filter((el, i) => e.weekdays.some((j) => i === j));
													return (
														<Text
															style={{
																fontFamily: FONT_FAMILY_REGULAR,
																opacity: 1,
																textDecorationLine: "none",
																color: e.toggle
																	? e.synced == false
																		? "red"
																		: PRIMARY
																	: e.synced == false
																	? "red"
																	: "#716F81",
																paddingLeft: 5,
																fontWeight: "400",
															}}
														>
															{Globalstrings.duration}
															{": "}
															{Hhour == 0 && Hminutes == 0 ? Globalstrings.alwayson : ""}
															{Hhour >= 1 ? Math.trunc(Hhour) + " " + Globalstrings.hrs : ""}{" "}
															{Hminutes >= 1 ? Math.trunc(Hminutes) + " " + Globalstrings.mins : ""}
															{"\n"}
															<Text
																style={{
																	fontFamily: FONT_FAMILY_SEMIBOLD,
																	opacity: e.enable_disable == 1 ? 1 : 0.5,
																	textDecorationLine:
																		e.enable_disable == 0 && e.synced == false ? "line-through" : "none",
																	color: e.toggle ? "#FFFFFF" : "#716F81",
																	paddingLeft: 5,
																	fontWeight: "400",
																}}
															>
																{Globalstrings.every} {t.join()}
															</Text>
														</Text>
													);
												} else if (e.weekdays.length == 0) {
													var t1 = Number(e.hh) * 60 + Number(e.mm) + e.heatingduration;
													var now = new Date();
													var nowhh = now.getHours();
													var nowmm = now.getMinutes();
													var tmin = nowhh * 60 + nowmm;
													var day = t1 > tmin ? (t1 < tmin ? "Tomorrow" : "Today") : "Tomorrow";
													return (
														<Text
															style={{
																fontFamily: FONT_FAMILY_REGULAR,
																opacity: 1,
																textDecorationLine: "none",
																color: e.toggle
																	? e.synced == false
																		? "red"
																		: PRIMARY
																	: e.synced == false
																	? "red"
																	: "#716F81",
																paddingLeft: 5,
																fontWeight: "400",
															}}
														>
															{Globalstrings.HeatingDuration}
															{": "}
															{Hhour == 0 && Hminutes == 0 ? Globalstrings.alwayson : ""}
															{Hhour >= 1 ? Math.trunc(Hhour) + " " + Globalstrings.hrs : ""}{" "}
															{Hminutes >= 1 ? Math.trunc(Hminutes) + " " + Globalstrings.mins : ""}
															{"\n"}
															<Text
																style={{
																	fontFamily: FONT_FAMILY_SEMIBOLD,
																	opacity: e.enable_disable == 1 ? 1 : 0.5,
																	textDecorationLine:
																		e.enable_disable == 0 && e.synced == false ? "line-through" : "none",
																	color: e.toggle ? "#FFFFFF" : "#716F81",
																	paddingLeft: 5,
																	fontWeight: "400",
																}}
															>
																{day}
															</Text>
														</Text>
													);
												} else if (e.weekdays.length > 0 && e.repeat == false) {
													var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];
													var today = new Date().getDay();
													var hh = new Date(e.selectedtime).getHours();
													var mm = new Date(e.selectedtime).getMinutes();
													var tmin = hh * 60 + mm;
													tmin = tmin * e.heatingduration;
													var tminnow = new Date().getHours() * 60 + new Date().getMinutes();
													if (tmin > tminnow) {
														days[today] = "Today";
													}
													var h = days.filter((el, i) => e.weekdays.some((j) => i === j));
													return (
														<Text
															style={{
																fontFamily: FONT_FAMILY_REGULAR,
																opacity: 1,
																textDecorationLine: "none",
																color: e.toggle
																	? e.synced == false
																		? "red"
																		: PRIMARY
																	: e.synced == false
																	? "red"
																	: "#716F81",
																paddingLeft: 5,
																fontWeight: "400",
															}}
														>
															{Globalstrings.HeatingDuration}
															{": "}
															{Hhour == 0 && Hminutes == 0 ? Globalstrings.alwayson : ""}
															{Hhour >= 1 ? Math.trunc(Hhour) + " " + Globalstrings.hrs : ""}{" "}
															{Hminutes >= 1 ? Math.trunc(Hminutes) + " " + Globalstrings.mins : ""}
															{"\n"}
															<Text
																{...elementProps("OtherUsersSchedule_Day")}
																style={{
																	fontFamily: FONT_FAMILY_SEMIBOLD,
																	opacity: e.enable_disable == 1 ? 1 : 0.5,
																	textDecorationLine:
																		e.enable_disable == 0 && e.synced == false ? "line-through" : "none",
																	color: e.toggle ? "#FFFFFF" : "#716F81",
																	paddingLeft: 5,
																	fontWeight: "400",
																}}
															>
																{h.join()}
															</Text>
														</Text>
													);
												}
											})()}
										</View>
									</View>
								);
							})}
				</Pressable>
			</View>
		</SafeAreaView>
	);
};
export default Otherschedules;
