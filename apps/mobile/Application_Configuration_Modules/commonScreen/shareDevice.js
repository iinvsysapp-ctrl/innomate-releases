// import React, { useState } from "react";
// import { StyleSheet, View, Text, Image, Animated, SafeAreaView } from "react-native";
// import BackIcon from "../screenComponents/BackIcon";
// import LinearGradient from "react-native-linear-gradient";
// import Globalstrings from "../Localisation/Localisation";
// import LocalStrings from "../../config/localization";
// import { height, PRIMARY, PRIMARY_COLOR, SECONDARY, width } from "../../config/theme";
// import QR from "../Pairing_Communication_Module/SecondUserPairing_Module/QR";
// import { AuthContext } from "../../Store/context";
// import { elementProps } from "@packages/shared";

// const ShareDevice = ({ route, navigation }) => {
// 	const { loginState } = React.useContext(AuthContext);
// 	const { associative_devices } = loginState;
// 	const scrollX = React.useRef(new Animated.Value(0)).current;
// 	const data = [
// 		{
// 			id: "1",
// 			type: "QR",
// 		},
// 		{
// 			id: "2",
// 			type: "PIN",
// 		},
// 	];
// 	const renderItem = (item) => {
// 		if (item.item.type == "QR") {
// 			return <QR name={route} />;
// 		}
// 		// if (item.item.type == "PIN") {
// 		//   return <TokenCreation name={route} />;
// 		// }
// 	};

// 	return (
// 		<>
// 			<SafeAreaView style={{ flex: 1 }}>
// 				<LinearGradient
// 					start={{ x: 0, y: 0 }}
// 					end={{ x: 1, y: 1 }}
// 					colors={[PRIMARY_COLOR, PRIMARY_COLOR]}
// 					style={{
// 						width: "100%",
// 						height: "100%",
// 						flexDirection: "column",
// 						justifyContent: "space-evenly",
// 					}}
// 				>
// 					<BackIcon onPress={() => navigation.goBack()} />
// 					<Image
// 						{...elementProps("ShareDevice_sZephyr_Image")}
// 						source={require("../../assets/images/logo.png")}
// 						style={{
// 							//    backgroundColor: "red",
// 							alignSelf: "center",
// 							height: height * 0.2,
// 							width: width * 0.45,
// 						}}
// 					/>
// 					<View
// 						style={{
// 							alignItems: "center",
// 							justifyContent: "center",
// 						}}
// 					>
// 						<Text
// 							{...elementProps("ShareDevice_sZephyrDeviceName")}
// 							style={{
// 								fontFamily: "ApercuPro-Medium",
// 								fontSize: 15,
// 								color: PRIMARY,
// 							}}
// 						>
// 							{Globalstrings.deviceName}
// 						</Text>
// 						<Text
// 							{...elementProps("ShareDevice_DeviceName")}
// 							style={{
// 								fontFamily: "ApercuPro-Medium",
// 								fontSize: 20,
// 								color: "rgba(255,255,255,1)",
// 							}}
// 						>
// 							{route.params.name}
// 						</Text>
// 					</View>
// 					<View
// 						style={{
// 							width: width,
// 							height: height * 0.6,
// 							// backgroundColor: "rgba(255,255,255,0.02)",
// 							backgroundColor: "rgba(128,128,128,0.09)",
// 						}}
// 					>
// 						<Animated.FlatList
// 							data={data}
// 							renderItem={renderItem}
// 							horizontal={true}
// 							showsHorizontalScrollIndicator={false}
// 							pagingEnabled={true}
// 							bounces={true}
// 							keyExtractor={(item) => item.id}
// 							onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
// 								useNativeDriver: false,
// 							})}
// 						/>
// 					</View>
// 					{/* <View
//           style={{
//               // backgroundColor: "red",
//             flexDirection: "row",
//             justifyContent: "center",
//           }}
//         >
//           {data.map((dvc, i) => {
//             const inputRange = [(i - 1)  width, i  width, (i + 1) * width];
//             const dotWidth = scrollX.interpolate({
//               inputRange,
//               outputRange: [10, 15, 10],
//               extrapolate: "clamp",
//             });
//             return (
//               <Animated.View
//                 style={[style.dot, { width: dotWidth }]}
//                 key={i}
//               ></Animated.View>
//             );
//           })}
//         </View> */}
// 				</LinearGradient>
// 			</SafeAreaView>
// 		</>
// 	);
// };

// const style = StyleSheet.create({
// 	dot: {
// 		backgroundColor: PRIMARY,
// 		height: 10,
// 		// width: dotWidth,
// 		borderRadius: height / 4,
// 		marginHorizontal: "2%",
// 	},
// });
// export default ShareDevice;
