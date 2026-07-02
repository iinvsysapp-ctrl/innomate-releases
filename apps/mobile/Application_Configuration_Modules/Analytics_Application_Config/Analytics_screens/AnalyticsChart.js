// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   SafeAreaView,
//   Pressable,
// } from "react-native";
// import SelectDropdown from "react-native-select-dropdown";
// import Entypo from "react-native-vector-icons/Entypo";
// // import IonIcons from "react-native-vector-icons/FontAwesome";
// import IonIcons from "react-native-vector-icons/Entypo";
// import { AuthContext } from "../../../Store/context";
// import { height, SECONDARY, PRIMARY, width, SECONDARY_COLOR } from "../../../config/theme";
// import { CustomChart, WeekChart } from "./chart";
// import Globalstrings from "../../Localisation/Localisation";
// import { PRODUCT_TYPE } from "../../../constants";
// import { elementProps } from "@packages/shared";
// import { ScrollView } from "react-native-gesture-handler";
// const AnalyticsChart = ({
//   analyticData,
//   chartType,
//   weekSelected,
//   setWeek,
//   setChartType,
//   onMonthChange,
//   onList,
// }) => {
//   const { loginState } = React.useContext(AuthContext);
//   const { MobileNumber, UserName, _id } =
//     loginState.userToken == ""
//       ? loginState.guestDetails
//         ? loginState.guestDetails
//         : {}
//       : loginState.userDetails
//       ? loginState.userDetails
//       : {};
//   const [chartData, setChartData] = useState([]);
//   var WeekChartData;
//   WeekChartData = [
//     {
//       label: Globalstrings.getString("energyUsed"),
//       data: "electricity_consumption",
//       color: "#FFEE56",
//       icon: "flash",
//       units: "Units",
//     },
//     {
//       label: Globalstrings.getString("energyDuration"),
//       data: "electricity_duration",
//       color: "#d0a3ff",
//       icon: "flash",
//       units: "mins",
//     },
//     {
//       label: Globalstrings.getString("activeDuration"),
//       data: "active_duration",
//       color: "#C6FF00",
//       icon: "flash",
//       units: "mins",
//     },
//   ];

//   if (PRODUCT_TYPE == "1") {
//     WeekChartData = WeekChartData.concat([
//       {
//         label: Globalstrings.getString("waterUsed"),
//         data: "water_consumption",
//         color: "#4DEAFF",
//         icon: "water",
//         units: "Ltrs",
//       },
//       {
//         label: Globalstrings.getString("waterDuration"),
//         data: "water_duration",
//         color: "#ff8d63",
//         icon: "water",
//         units: "mins",
//       },
//     ]);
//   }

//   const months_list = [
//     "Jan",
//     "Feb",
//     "Mar",
//     "Apr",
//     "May",
//     "Jun",
//     "Jul",
//     "Aug",
//     "Sep",
//     "Oct",
//     "Nov",
//     "Dec",
//   ];
//   const Month = () => {
//     var montharr = [];
//     var current = Math.round(new Date().getTime() / 1000);
//     for (var i = 0; i < 12; i++) {
//       let t = current - i * 2419200;
//       montharr.push(t);
//     }
//     return montharr.map((element, index) =>
//       index == 0
//         ? Globalstrings.recent28days
//         : months_list[new Date(element * 1000).getMonth()] +
//           "-" +
//           months_list[new Date((element - 2419200) * 1000).getMonth()]
//     );
//   };

//   useEffect(() => {
//     let chartDataTemp = analyticData[WeekChartData[chartType]["data"]];

//     let chartDataWeek = chartDataTemp ? chartDataTemp[weekSelected] : [];

//     chartDataWeek.allWeekValues = [];
//     if (chartDataTemp)
//       chartDataTemp.forEach((element) => {
//         chartDataWeek.allWeekValues.push(
//           Math.round(
//             element.value.reduce(function (a, b) {
//               return a + b;
//             }, 0)
//           )
//         );
//       });
//     chartDataWeek.colour = WeekChartData[chartType]["color"];
//     setChartData(chartDataWeek);
//   }, [chartType, analyticData, weekSelected]);

//   //  useEffect(() => {
//   //   let chartDataTemp = analyticData[WeekChartData[chartType]?.data];
//   //   let chartDataWeek = chartDataTemp ? chartDataTemp[weekSelected] : {};
//   //   const chartKey = WeekChartData[chartType]?.data;

//   //   if (!chartDataWeek) {
//   //    chartDataWeek = {};
//   //   }

//   //   chartDataWeek.value = chartDataWeek.value || [];
//   //   chartDataWeek.date = chartDataWeek.date || [];
//   //   chartDataWeek.lable = chartDataWeek.lable || "";

//   //   chartDataWeek.allWeekValues = [];

//   //   if (Array.isArray(chartDataTemp)) {
//   //    chartDataTemp.forEach((element) => {
//   //     if (Array.isArray(element?.value)) {
//   //      chartDataWeek.allWeekValues.push(Math.round(element.value.reduce((a, b) => a + b, 0)));
//   //     } else {
//   //      chartDataWeek.allWeekValues.push(0); // fallback value
//   //     }
//   //    });
//   //   }

//   //   chartDataWeek.colour = WeekChartData[chartType]?.color || "#ccc";
//   //   setChartData(chartDataWeek);
//   //  }, [chartType, analyticData, weekSelected]);

//   const dropdown_icon = () => {
//     return (
//       <View>
//         <Entypo
//           name="chevron-small-down"
//           size={18}
//           color={WeekChartData[chartType]["color"]}
//         />
//       </View>
//     );
//   };

//   return (
//     /*........................Custom Own Charts............................*/
//     // <SafeAreaView>
//     <View style={styles.container}>
//       {chartData && chartData.value && (
//         <>
//           <View
//             style={{
//               //  height: height / 3,
//               justifyContent: "space-around",
//               //  paddingVertical: 10,

//               //  backgroundColor: "blue",
//             }}
//           >
//             <View
//               style={{ height: 95 }}
//               //  style={{
//               //   flexDirection: "row",
//               //   justifyContent: "space-around",
//               //  backgroundColor: "red",
//               //  }}
//             >
//               <ScrollView
//                 horizontal
//                 showsHorizontalScrollIndicator={false}
//                 contentContainerStyle={{ paddingHorizontal: 10 }}
//               >
//                 {WeekChartData.map((weekData, i) => {
//                   let elementKey;
//                   if (weekData.data === "electricity_consumption") {
//                     elementKey = "EnergyUsed";
//                   } else if (weekData.data === "active_duration") {
//                     elementKey = "ActiveDuration";
//                   } else if (weekData.data === "electricity_duration") {
//                     elementKey = "EnergyDuration";
//                   } else if (weekData.data === "water_consumption") {
//                     elementKey = "WaterUsed";
//                   } else if (weekData.data === "water_duration") {
//                     elementKey = "WaterDuration";
//                   }

//                   {
//                     /* {WeekChartData.map((weekData, i) => {
//         // const elementKey =

//         //  weekData.data === "electricity_consumption" ? "EnergyUsed" : "EnergyDuration";
//         let elementKey;
//         if (weekData.data === "electricity_consumption") {
//          elementKey = "EnergyUsed";
//         } else if (weekData.data === "active_duration") {
//          elementKey = "ActiveDuration";
//         } else {
//          elementKey = "EnergyDuration";
//         } */
//                   }

//                   return (
//                     //  <TouchableOpacity
//                     //   {...elementProps(`${elementKey}_TouchableOpacity`)}
//                     //   activeOpacity={0.9}
//                     //   key={weekData.label}
//                     //   onPress={() => setChartType(i)}
//                     //  >

//                     <TouchableOpacity
//                       {...elementProps(`${elementKey}_TouchableOpacity`)}
//                       activeOpacity={0.9}
//                       key={weekData.label}
//                       onPress={() => setChartType(i)}
//                       style={{ marginRight: 10, paddingVertical: 10 }} // spacing between tabs
//                     >
//                       <WeekChart
//                         label={weekData.label}
//                         //  data={analyticData[weekData.data][weekSelected].value}
//                         data={analyticData?.[weekData?.data]?.[weekSelected]?.value ?? []}
//                         duration={1000}
//                         color={weekData.color}
//                         iconName={weekData.icon}
//                         units={weekData.units}
//                         chartSelected={chartType == i}
//                       />
//                     </TouchableOpacity>
//                   );
//                 })}
//               </ScrollView>
//             </View>
//           </View>
//           <View
//             style={{
//               paddingTop: "5%",
//               // paddingBottom: "5%",
//               // backgroundColor: "green",
//             }}
//           >
//             <View testID="days_Recent_SelectDropdown">
//               <SelectDropdown
//                 {...elementProps("Month_SelectDropdown")}
//                 renderDropdownIcon={dropdown_icon}
//                 defaultButtonText={Globalstrings.recent28days}
//                 rowTextStyle={{
//                   textAlign: "left",
//                   fontFamily: "ApercuPro-Medium",
//                   fontSize: 15,
//                   fontWeight: "bold",
//                   flexDirection: "column",
//                   justifyContent: "space-evenly",
//                   color: "black",
//                 }}
//                 dropdownIconPosition="right"
//                 buttonTextStyle={{
//                   textAlign: "left",
//                   fontFamily: "ApercuPro-Medium",
//                   fontSize: 15,
//                   flexDirection: "column",
//                   justifyContent: "space-evenly",
//                   color: "#fff",
//                 }}
//                 buttonStyle={{
//                   width: "100%",
//                   borderRadius: 10,
//                   borderWidth: 1,
//                   borderColor: chartData.colour,
//                   backgroundColor: SECONDARY_COLOR,
//                 }}
//                 data={Month()}
//                 onSelect={(selectedItem, index) => {
//                   onMonthChange(selectedItem, index, Month());
//                 }}
//                 buttonTextAfterSelection={(selectedItem, index) => {
//                   return onList;
//                 }}
//                 rowTextForSelection={(item, index) => {
//                   return item;
//                 }}
//               />
//             </View>
//           </View>
//           <View
//             {...elementProps("Analytics_WeekChartData")}
//             style={{
//               flexDirection: "row-reverse",
//               width: width - 25,
//               justifyContent: "space-around",
//               paddingVertical: 10,
//               // backgroundColor: "blue",
//               // paddingTop: "5%",
//               // paddingBottom: "5%",
//             }}
//           >
//             {/* {analyticData[WeekChartData[chartType]["data"]].map((week, i) => {  */}

//             {analyticData?.[WeekChartData[chartType]?.data]?.map((week, i) => {
//               return (
//                 <TouchableOpacity
//                   {...elementProps(`${week.label}_TouchableOpacity`)}
//                   key={i}
//                   onPress={() => setWeek(i)}
//                   style={{
//                     borderColor: weekSelected == i ? chartData.colour : SECONDARY,
//                     width: (width - 40) / 4,
//                     borderWidth: 1,
//                     padding: 4,
//                     borderRadius: 4,
//                   }}
//                 >
//                   <Text
//                     {...elementProps(`Weeks_selection_block_${i}`)}
//                     style={{
//                       color: weekSelected == i ? "#fff" : SECONDARY,
//                       fontSize: 12,
//                       fontFamily: "ApercuPro-Regular",
//                     }}
//                   >
//                     {week.lable}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>

//           <View
//             style={{
//               // height: height/2,
//               padding: 10,
//               backgroundColor: SECONDARY_COLOR,
//               borderRadius: 5,
//             }}
//           >
//             <View
//               style={{
//                 justifyContent: "space-between",
//                 alignItems: "center",
//                 flexDirection: "row",
//                 paddingBottom: 10,
//                 // backgroundColor: "gray",
//               }}
//             >
//               <View
//                 style={{
//                   flexDirection: "row",
//                   width: "105%",
//                   flexWrap: "wrap",
//                 }}
//               >
//                 <IonIcons
//                   {...elementProps("Analytics_Energy_Icon")}
//                   style={{
//                     backgroundColor: WeekChartData[chartType].color,
//                     borderRadius: 5,
//                     padding: 5,
//                     marginRight: 5,
//                     width: 25,
//                   }}
//                   name={WeekChartData[chartType].icon}
//                   color={"black"}
//                   size={15}
//                 />
//                 <Text
//                   {...elementProps("Analytics_DailyEnergyUsed")}
//                   style={{
//                     color: "#fff",
//                     fontSize: 15,
//                     fontFamily: "ApercuPro-Medium",
//                     marginRight: 5,
//                   }}
//                 >
//                   {Globalstrings.daily} {WeekChartData[chartType].label}
//                 </Text>
//                 {/* <Text
//          {...elementProps("Analytics_Units")}
//          style={{
//           color: WeekChartData[chartType].color,
//           fontSize: 15,
//           fontFamily: "ApercuPro-Medium",
//          }}
//         >
//          ({WeekChartData[chartType].units})
//         </Text> */}
//               </View>
//             </View>
//             <CustomChart
//               width={30}
//               height={Platform.OS == "android" ? height / 2.25 : height / 2.35}
//               data={chartData.value}
//               color={chartData.colour}
//               label={chartData.date}
//               units={WeekChartData[chartType].units}
//             />
//           </View>
//           {/* <View style={{ flexDirection: "row" }}></View> */}
//         </>
//       )}
//     </View>
//     // </SafeAreaView>
//   );
// };
// export default AnalyticsChart;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "space-around",
//     alignItems: "center",
//   },
// });
