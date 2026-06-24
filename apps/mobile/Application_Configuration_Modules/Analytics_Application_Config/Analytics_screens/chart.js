// import React, { useEffect, useRef, useState } from "react";
// import { View, Text, Animated, StyleSheet, TextInput, Easing } from "react-native";
// import { PRIMARY, SECONDARY, SECONDARY_COLOR, width } from "../../../config/theme";
// // import IonIcons from "react-native-vector-icons/FontAwesome";
// import IonIcons from "react-native-vector-icons/Entypo";
// import Svg, { G, Circle } from "react-native-svg";
// import { PRODUCT_TYPE } from "../../../constants";
// import { saveConsole, elementProps } from "@packages/shared";

// import { formatTimeHMS, formatTimeCompact } from "../../Utility_Layer/timeformatter";

// export const WeekChart = ({
// 	data,
// 	duration,
// 	label,
// 	color,
// 	iconName,
// 	units,
// 	chartSelected,
// }) => {
// 	const animated = React.useRef(new Animated.Value(0)).current;
// 	const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// 	const value = Math.round(
// 		data.reduce(function (a, b) {
// 			return a + b;
// 		}, 0),
// 	);
// 	const inputRef = React.useRef();
// 	const animation = (toValue) => {
// 		return Animated.timing(animated, {
// 			delay: 0,
// 			toValue,
// 			duration,
// 			useNativeDriver: true,
// 			easing: Easing.out(Easing.ease),
// 		}).start();
// 	};

// 	const dynamicElementProps =
// 		units === "Units"
// 			? elementProps("energy_used_live_units_watts")
// 			: elementProps("energy_used_live_units_minutes");

// 	React.useEffect(() => {
// 		animation(value);
// 		animated.addListener(
// 			(v) => {
// 				if (inputRef?.current) {
// 					if (units == "mins") {
// 						inputRef.current.setNativeProps({
// 							text: formatTimeHMS(v.value),
// 							// v.value > 60
// 							//  ? `${Math.trunc(v.value / 60)}h ${Math.trunc(v.value % 60)}m`
// 							//  : `${v.value} mins`,
// 						});
// 					} else if (units == "Units") {
// 						var kiloWattData = Math.round(v.value);
// 						if (kiloWattData > 1000) {
// 							kiloWattData = kiloWattData / 1000;
// 							if (kiloWattData > 1000) {
// 								kiloWattData = kiloWattData / 1000;
// 								inputRef.current.setNativeProps({
// 									//  text: `${kiloWattData.toFixed(2)} GWh`,
// 									text: `${typeof kiloWattData === "number" ? kiloWattData.toFixed(2) : "0.00"} GWh`,
// 								});
// 							} else {
// 								inputRef.current.setNativeProps({
// 									//  text: `${kiloWattData.toFixed(2)} MWh`,
// 									text: `${typeof kiloWattData === "number" ? kiloWattData.toFixed(2) : "0.00"} MWh`,
// 								});
// 							}
// 						} else {
// 							inputRef.current.setNativeProps({
// 								text: `${kiloWattData} Units`,
// 							});
// 						}
// 					} else {
// 						inputRef.current.setNativeProps({
// 							text: `${Math.round(v.value)} Lts`,
// 						});
// 					}
// 				}
// 			},
// 			[value],
// 		);

// 		return () => {
// 			animated.removeAllListeners();
// 		};
// 	});

// 	return (
// 		<View
// 			style={{
// 				borderColor: chartSelected ? color : "#1c1c1e",
// 				borderWidth: 2,
// 				backgroundColor: SECONDARY_COLOR,
// 				marginHorizontal: 10,
// 				borderRadius: 10,
// 				width: PRODUCT_TYPE == "1" ? width / 4 - 20 : width / 3 - 20,

// 				paddingHorizontal: 2,
// 				// elevation: 5,
// 				shadowColor: PRIMARY,
// 				shadowOpacity: 0.2,
// 				shadowOffset: { width: 2, height: 2 },
// 				// flex: 1,
// 				// width: 90,
// 				// justifyContent: "center",
// 				// alignItems: "center",
// 				paddingBottom: 10,
// 				height: 80,
// 			}}
// 			{...elementProps(`WeekCard_Container_${label.replace(/\s/g, "_")}`)}
// 		>
// 			<IonIcons
// 				style={{
// 					position: "absolute",
// 					right: -10,
// 					top: -10,
// 					backgroundColor: color,
// 					borderRadius: 5,
// 					padding: 5,
// 				}}
// 				name={iconName}
// 				color={"black"}
// 				size={15}
// 				{...elementProps(`WeekCard_Icon_${label.replace(/\s/g, "_")}`)}
// 			/>
// 			<View
// 				style={{
// 					//  height: "45%",
// 					justifyContent: "center",
// 					alignItems: "center",
// 					// backgroundColor: "green",
// 					marginTop: 10,
// 					padding: 0,
// 				}}
// 				{...elementProps(`WeekCard_LabelContainer_${label.replace(/\s/g, "_")}`)}
// 			>
// 				<Text
// 					style={{
// 						fontFamily: "ApercuPro-Medium",
// 						fontSize: 12,
// 						color: "#fff",
// 						paddingTop: 12,
// 						textAlign: "center",
// 					}}
// 					{...elementProps(`WeekCard_Label_${label.replace(/\s/g, "_")}`)}
// 				>
// 					{label}
// 				</Text>
// 			</View>

// 			<View
// 				style={{
// 					flexDirection: "row",
// 					//  alignContent: "flex-start",
// 					justifyContent: "center",
// 					//  backgroundColor: "red",
// 					alignItems: "center",
// 					flex: 1,
// 				}}
// 				{...elementProps(`WeekCard_ValueContainer_${label.replace(/\s/g, "_")}`)}
// 			>
// 				<AnimatedTextInput
// 					{...dynamicElementProps}
// 					ref={inputRef}
// 					underlineColorAndroid="transparent"
// 					editable={false}
// 					defaultValue="0"
// 					style={[
// 						{
// 							fontSize: 12,
// 							fontFamily: "ApercuPro-Medium",
// 							color: color ? color : PRIMARY,
// 							textAlign: "center",
// 							padding: 0,
// 						},
// 					]}
// 					{...elementProps(`WeekCard_Value_${label.replace(/\s/g, "_")}`)}
// 				/>
// 				{/* <Text
//      style={{
//       color: color,
//       fontSize: 10,
//       // alignSelf: "center",
//       // paddingLeft: 2,
//       fontFamily: "ApercuPro-Regular",
//       textAlign: "center",
//      }}
//     >
//      {units == "Ltrs" ? units : null}
//     </Text> */}
// 			</View>
// 		</View>
// 	);
// };

// export const CustomChart = ({ width, height, data, color, label, units }) => {
// 	saveConsole(data, "data====================>");
// 	let steps = Math.max(...data);
// 	steps = steps > 0 ? steps + Math.trunc(steps) : 1;
// 	return (
// 		<View
// 			style={{
// 				flexDirection: "row-reverse",
// 				paddingHorizontal: 10,
// 				justifyContent: "flex-end",
// 				alignContent: "center",
// 				borderBottomColor: SECONDARY,
// 				borderBottomWidth: 1,
// 				marginBottom: 20,
// 				// backgroundColor: "blue",
// 			}}
// 			{...elementProps("CustomChart_Container")}
// 		>
// 			{data.map((step, i) => {
// 				return (
// 					<Progress
// 						key={i}
// 						step={step}
// 						steps={steps}
// 						width={width}
// 						height={height}
// 						color={color}
// 						label={label[i]}
// 						units={units}
// 						{...elementProps("WeekCard_Progress")}
// 					/>
// 				);
// 			})}
// 		</View>
// 	);
// };

// export const Progress = ({ step, steps, width, height, color, label, units }) => {
// 	const [height1, setHeight] = useState(0);
// 	const animatedValue = useRef(new Animated.Value(200)).current;
// 	const reactive = useRef(new Animated.Value(height)).current;
// 	//  step = step.toFixed(1);
// 	//  step = (step ?? 0).toFixed(1);
// 	step = typeof step === "number" && !isNaN(step) ? step.toFixed(1) : "0.0";

// 	useEffect(() => {
// 		Animated.timing(animatedValue, {
// 			toValue: reactive,
// 			duration: 1500,
// 			useNativeDriver: true,
// 		}).start();
// 	}, []);

// 	useEffect(
// 		() => {
// 			// saveConsole(
// 			//  "chart.js useEffect default heigh is 380",
// 			//  height1 - (height1 * step) / steps,
// 			//  height1,
// 			//  step
// 			// );
// 			var data = Math.abs(height1 - (height1 * step) / steps);
// 			// saveConsole("file: chart.js:226 , useEffect , data:", data);
// 			// saveConsole(
// 			//  LOG_TYPE[0],
// 			//  CONSOLE_MODE[6],
// 			//  MODULE_NUMBER[6] + "39",
// 			//  `Data : ${JSON.stringify(data)} height1 - (height1 * step) / steps : ${JSON.stringify(
// 			//   height1 - (height1 * step) / steps
// 			//  )} height1 : ${height1} step : ${step}`
// 			// );

// 			if (data > 30) {
// 				reactive.setValue(data);
// 			} else {
// 				reactive.setValue(Math.abs(30));
// 			}
// 		},
// 		// Removed dependency of [step, height1] since it didnt render properly at some scenarios
// 	);

// 	const wattCalculation = (value) => {
// 		// saveConsole("Function Name wattCalculation", value);
// 		var value1;
// 		if (value > 1000) {
// 			value1 = value / 1000;

// 			if (value1 > 1000) {
// 				value1 = value1 / 1000;

// 				return value1 + " GWh";
// 			} else {
// 				return value1 + " MWh";
// 			}
// 		} else {
// 			return value + " Units";
// 		}
// 	};

// 	const MinuteCalculation = (data) => {
// 		saveConsole("Function Name MinuteCalculation", data);
// 		return formatTimeHMS(data);
// 		// let data1 =
// 		//  data > 60 ? `${Math.trunc(data / 60)}h ${Math.trunc(data % 60)}m` : `${data} mins`;
// 		// return data1;
// 	};

// 	const litreCalculation = (data) => {
// 		saveConsole("Function Name litreCalculation", data);
// 		return data + " ltr";
// 	};

// 	const wattCheck = (units, Step) => {
// 		var data;
// 		switch (units) {
// 			case "Units":
// 				data = wattCalculation(Step);
// 				break;
// 			case "mins":
// 				data = MinuteCalculation(Step);

// 				break;
// 			case "Ltrs":
// 				data = litreCalculation(Step);
// 				break;
// 		}

// 		return data;
// 	};

// 	const dynamicChartElementProps =
// 		units === "Units"
// 			? elementProps(`Bar_chart_energy_used_${label}`)
// 			: elementProps(`Bar_chart_energy_duration_${label}`);
// 	const timeStr = units === "mins" ? formatTimeHMS(step) : "";
// 	let topOffset = -22;

// 	if (units === "mins") {
// 		if (timeStr.includes("h")) {
// 			topOffset = -32;
// 		} else if (timeStr.includes("m")) {
// 			topOffset = -22;
// 		} else {
// 			topOffset = -12;
// 		}
// 	}

// 	return (
// 		<View style={{ flexDirection: "column", height: height, flex: 1 / 7 }}>
// 			<View
// 				onLayout={(e) => {
// 					const newHeight = e.nativeEvent.layout.height;
// 					setHeight(newHeight);
// 				}}
// 				style={{
// 					width: width,

// 					height: height,
// 					overflow: "hidden",
// 				}}
// 			>
// 				<Animated.View
// 					{...elementProps(`WeekCard_Bar_${label.replace(/\s/g, "_")}`)}
// 					{...dynamicChartElementProps}
// 					{...dynamicChartElementProps}
// 					style={{
// 						width: width,
// 						height: height,
// 						borderTopLeftRadius: width,
// 						borderTopRightRadius: width,
// 						backgroundColor: color,
// 						position: "absolute",
// 						alignItems: "center",
// 						// backgroundColor: "red",
// 						left: 0,
// 						bottom: 0,
// 						top: 0,
// 						transform: [
// 							{
// 								translateY: animatedValue,
// 							},
// 						],
// 					}}
// 				>
// 					<Text
// 						style={{
// 							fontFamily: "ApercuPro-Medium",
// 							fontSize: 8.5,
// 							width: 23,
// 							//  top: -33,
// 							top: topOffset,
// 							textAlign: "center",
// 							color: "#fff",
// 							overflow: "visible",
// 							//  backgroundColor: "blue",
// 							zIndex: 1,
// 						}}
// 					>
// 						{wattCheck(units, step)}
// 					</Text>
// 				</Animated.View>
// 			</View>

// 			<View style={{ color: "#fff", justifyContent: "space-around", padding: 8 }}>
// 				<Text
// 					style={{
// 						color: SECONDARY,
// 						justifyContent: "space-around",
// 						fontSize: 10,
// 						fontFamily: "OpenSans-Regular",
// 					}}
// 				>
// 					{label}
// 				</Text>
// 			</View>
// 		</View>
// 	);
// };

// // export const AccountsProgressBar = ({ step, steps, width, height, color }) => {
// //  const [width1, setWidth] = useState(0);
// //  const animatedValue = useRef(new Animated.Value(-1000)).current;
// //  const reactive = useRef(new Animated.Value(-1000)).current;

// //  useEffect(() => {
// //   Animated.timing(animatedValue, {
// //    toValue: reactive,
// //    duration: 1000,
// //    useNativeDriver: true,
// //   }).start();
// //  }, []);

// //  useEffect(() => {
// //   reactive.setValue(-width1 + (width1 * step) / steps);
// //  }, [step, width1]);
// //  return (
// //   <View style={{ flexDirection: "column", height: height, flex: 1 }}>
// //    <View
// //     onLayout={(e) => {
// //      const newWidth = e.nativeEvent.layout.width;

// //      setWidth(newWidth);
// //     }}
// //     style={{
// //      width: width,
// //      height: height,
// //      borderRadius: height,
// //      backgroundColor: "rgba(0, 0, 0, 0.26)",
// //      overflow: "hidden",
// //     }}>
// //     <Animated.View
// //      style={{
// //       width: width,
// //       height: height,
// //       borderRadius: height,
// //       backgroundColor: color,
// //       position: "absolute",
// //       alignItems: "center",
// //       left: 0,
// //       top: 0,
// //       transform: [
// //        {
// //         translateX: animatedValue,
// //        },
// //       ],
// //      }}></Animated.View>
// //    </View>
// //   </View>
// //  );
// // };

// // export const ProgressHorizontal = ({ step, steps, width, height, color, label, units }) => {
// //  const [width1, setWidth] = useState(0);
// //  const animatedValue = useRef(new Animated.Value(-1000)).current;
// //  const reactive = useRef(new Animated.Value(-1000)).current;
// //  step = Math.round(step);
// //  useEffect(() => {
// //   Animated.timing(animatedValue, {
// //    toValue: reactive,
// //    duration: 1000,
// //    useNativeDriver: true,
// //   }).start();
// //  }, []);

// //  useEffect(() => {
// //   reactive.setValue(-width1 + (width1 * step) / steps);
// //  }, [step, width1]);

// //  return (
// //   <View style={{ flexDirection: "column", height: height, flex: 1 }}>
// //    <View
// //     onLayout={(e) => {
// //      const newWidth = e.nativeEvent.layout.width;

// //      setWidth(newWidth);
// //     }}
// //     style={{
// //      width: width,
// //      height: height,

// //      overflow: "hidden",
// //     }}>
// //     <Animated.View
// //      style={{
// //       width: width,
// //       height: height,
// //       borderRadius: height,
// //       backgroundColor: color,
// //       position: "absolute",

// //       alignItems: "center",
// //       left: 0,
// //       top: 0,
// //       transform: [
// //        {
// //         translateX: animatedValue,
// //        },
// //       ],
// //      }}></Animated.View>
// //    </View>

// //    <View
// //     style={{
// //      color: "#fff",
// //      justifyContent: "space-between",
// //      flexDirection: "row",
// //     }}>
// //     <Text
// //      style={{
// //       fontFamily: "ApercuPro-Medium",
// //       fontSize: 12,
// //       marginBottom: 8,
// //       color: "#fff",
// //      }}>
// //      {units == "mins"
// //       ? step > 60
// //         ? Math.trunc(step / 60) + "hr" + " " + Math.trunc(step % 60) + "mins"
// //         : step + " " + units
// //       : step + " " + units}
// //     </Text>
// //     <Text
// //      style={{
// //       color: "#fff",
// //       justifyContent: "space-around",
// //       fontSize: 10,
// //       fontFamily: "OpenSans-Regular",
// //       paddingRight: 10,
// //      }}>
// //      {label}
// //     </Text>
// //    </View>
// //   </View>
// //  );
// // };

// // export const PieDonut = ({
// //  percentage,
// //  radius,
// //  strokeWidth = 10,
// //  width,
// //  duration = 500,
// //  color,
// //  delay = 0,
// //  textColor,
// //  max = 100,
// //  label,
// // }) => {
// //  const animatedValue = useRef(new Animated.Value(10)).current;
// //  const Animatedircle = Animated.createAnimatedComponent(Circle);
// //  const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
// //  const halfCircle = radius + strokeWidth;
// //  const circleRef = useRef();
// //  const inputRef = useRef();
// //  const circleCircumference = 2 * Math.PI * radius;
// //  const maxPerc = (100 * percentage) / max;
// //  let strokeDashoffset = circleCircumference - (circleCircumference * maxPerc) / 100;
// //  if (inputRef?.current) {
// //   inputRef.current.setNativeProps({
// //    text: `${percentage}`,
// //   });
// //  }
// //  const animation = (toValue) => {
// //   return Animated.timing(animatedValue, {
// //    delay,
// //    toValue,
// //    duration,
// //    useNativeDriver: true,
// //    easing: Easing.out(Easing.ease),
// //   }).start();
// //  };

// //  useEffect(() => {
// //   animation(percentage);
// //   animatedValue.addListener((v) => {
// //    if (inputRef?.current) {
// //     inputRef.current.setNativeProps({
// //      text: `${v.value}`,
// //     });
// //    }

// //    if (circleRef?.current) {
// //     const maxPerc = (100 * v.value) / max;
// //     strokeDashoffset = circleCircumference - (circleCircumference * maxPerc) / 100;
// //     circleRef.current.setNativeProps({
// //      strokeDashoffset,
// //     });
// //    }
// //   });

// //   return () => {
// //    animatedValue.removeAllListeners();
// //   };
// //  }, [max, percentage]);
// //  return (
// //   <View style={{ width: width }}>
// //    <Svg
// //     width={radius * 2}
// //     height={radius * 2}
// //     viewBox={`0 0 ${halfCircle * 2} ${halfCircle * 2}`}>
// //     <G rotation="-90" origin={`${halfCircle}, ${halfCircle}`}>
// //      <Circle
// //       cx="50%"
// //       cy="50%"
// //       stroke={color}
// //       strokeWidth={strokeWidth}
// //       strokeOpacity={0.2}
// //       fill="transparent"
// //       r={radius}
// //      />
// //      <Animatedircle
// //       ref={circleRef}
// //       cx="50%"
// //       cy="50%"
// //       stroke={color}
// //       strokeWidth={strokeWidth}
// //       strokeDasharray={circleCircumference}
// //       strokeDashoffset={strokeDashoffset}
// //       fill="transparent"
// //       strokeLinecap="round"
// //       r={radius}
// //      />
// //     </G>
// //    </Svg>

// //    <AnimatedTextInput
// //     ref={inputRef}
// //     underlineColorAndroid="transparent"
// //     editable={false}
// //     defaultValue={`${percentage}`}
// //     style={[
// //      StyleSheet.absoluteFillObject,
// //      {
// //       fontSize: radius / 2,
// //       fontFamily: "ApercuPro-Medium",
// //       color: color ? color : PRIMARY,
// //      },
// //      { textAlign: "center" },
// //     ]}
// //    />
// //    <Text
// //     style={[
// //      {
// //       fontSize: radius / 5,
// //       fontFamily: "ApercuPro-Medium",
// //       color: color ? color : PRIMARY,
// //      },
// //      {
// //       textAlign: "center",
// //       position: "absolute",
// //       bottom: radius / 2 - 5,
// //       left: radius - 6,
// //      },
// //     ]}>
// //     kW
// //    </Text>
// //   </View>
// //  );
// // };
