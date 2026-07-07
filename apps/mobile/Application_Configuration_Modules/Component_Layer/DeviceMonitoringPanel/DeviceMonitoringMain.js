// import { View } from "react-native";
// import DeviceSelection from "./SectionComponents/DeviceSelection";
// / FirstSection /;
// import MainDeviceInfo from "./SectionComponents/MainDeviceInfo";
// / SecondSection /;
// import MetricsDisplay from "./SectionComponents/MetricsDisplay";
// / ThirdSection /;
// import OnOffControl from "./SectionComponents/OnOffControl";
// / FourthSection /;
// import ActionButtons from "./SectionComponents/ActionButtons";
// / FifthSection /;
// import SvgComponent from "../../../screens/svg";
// import { styles } from "../../../screens/stylesHome";
// import { width } from "../../../config/theme";
// import { Animated } from "react-native";
// import { elementProps } from "@packages/shared";
// import { useSelector } from "react-redux";
// import { setON1 } from "../../Utility_Layer/home_helper";
// import CurrentRunningMode from "./SectionComponents/CurrentRunningMode";

// /**
//  *flatlistref is required and it coming as a props from home.js
//   @param {} props
//  * @returns
//  */
// const DeviceMonitoringMain = (props) => {
// 	flatListRef = props.flatListRef;
// 	scrollX = props.scrollX;
// 	onViewRef = props.onViewRef;
// 	viewConfigRef = props.viewConfigRef;
// 	setON = props.setON;
// 	navigation = props.navigation;
// 	notification_length = props.notify_length;
// 	pageRedirection = props.pageRedirection;
// 	notify_length = props.notify_length;

// 	const temp_value = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.periodic_data[
// 				props.associative_devices[props.selectedDevice]?.serial_no
// 			]?.temp,
// 	);

// 	const connectivity = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.connection[
// 				props.associative_devices[props.selectedDevice]?.serial_no
// 			] || false,
// 	);
// 	const onOff = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.onOffState[
// 				props.associative_devices[props.selectedDevice]?.serial_no[1]
// 			] || false,
// 	);

// 	const loading_status = useSelector(
// 		(state) =>
// 			state.deviceStatus_state.deviceLoader[
// 				props.associative_devices[props.selectedDevice]?.serial_no
// 			][1] || false,
// 	);

// 	//   props.associative_devices[props.selectedDevice]?.serial_no,
// 	// ]);

// 	const Item = ({
// 		temp,
// 		onOffStatus,
// 		connection,
// 		localConnection,
// 		serverConnection,
// 		index,
// 		scrollX,
// 		height,
// 		current,
// 		voltage,
// 		power,
// 		loading,
// 		auth_status,
// 	}) => {
// 		const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
// 		const inputRangeOpacity = [(index - 0.3) * width, index * width, (index + 0.3) * width];

// 		const scale = scrollX.interpolate({
// 			inputRange,
// 			outputRange: [0, 1, 0],
// 		});

// 		const translateXHeading = scrollX.interpolate({
// 			inputRange,
// 			outputRange: [width * 0.1, 0, -width * 0.1],
// 		});

// 		const translateXDescription = scrollX.interpolate({
// 			inputRange,
// 			outputRange: [width * 0.7, 0, -width * 0.7],
// 		});

// 		const opacity = scrollX.interpolate({
// 			inputRange: inputRangeOpacity,
// 			outputRange: [0, 1, 0],
// 		});

// 		return (
// 			<View key={index} style={styles.itemStyle}>
// 				<Animated.View style={[styles.imageStyle]}>
// 					<SvgComponent
// 						geezer_name={props.associative_devices[props.selectedDevice]?.name}
// 						current={current}
// 						voltage={voltage}
// 						power={power}
// 						showText={true}
// 						temp={temp_value}
// 						OnOff={onOff}
// 						localConnection={connectivity.localConnection}
// 						serverConnection={connectivity.serverConnection}
// 						connection={connectivity.connection}
// 						height={height}
// 						loading={loading_status}
// 						auth_status={auth_status}
// 						temp_connect_status={
// 							props.associative_devices[props.selectedDevice]?.temp_connect_status
// 						}
// 						serial_no={props.associative_devices[props.selectedDevice]?.serial_no}
// 						elementProps={elementProps}
// 						index={index}
// 					/>
// 				</Animated.View>
// 			</View>
// 		);
// 	};

// 	const ColumnContainerConfig = [
// 		{
// 			page: DeviceSelection,
// 			flatListRef: flatListRef,
// 			associative_devices: props.associative_devices,
// 			selectedDevice: props.selectedDevice,
// 			serial_no: props.associative_devices[props.selectedDevice]?.serial_no,
// 		},
// 		{
// 			page: MainDeviceInfo,
// 			flatListRef: flatListRef,
// 			associative_devices: props.associative_devices,
// 			selectedDevice: props.selectedDevice,
// 			serial_no: props.associative_devices[props.selectedDevice]?.serial_no,
// 			scrollX: scrollX,
// 			onViewRef: onViewRef,
// 			viewConfigRef: viewConfigRef,
// 			Item: Item,
// 		},
// 		{
// 			page: MetricsDisplay,
// 			selectedDevice: props.selectedDevice,
// 			serial_no: props.associative_devices[props.selectedDevice]?.serial_no,
// 			associative_devices: props.associative_devices,
// 		},
// 		{
// 			page: CurrentRunningMode,
// 			selectedDevice: props.selectedDevice,
// 			serial_no: props.associative_devices[props.selectedDevice]?.serial_no,
// 			associative_devices: props.associative_devices,
// 		},
// 	];

// 	const RowContainerConfig = [
// 		{
// 			page: OnOffControl,
// 			associative_devices: props.associative_devices,
// 			allDevices: props.allDevices,
// 			selectedDevice: props.selectedDevice,
// 			serial_no: props.associative_devices[props.selectedDevice]?.serial_no,
// 			setON: setON,
// 			associative_devices: props.associative_devices,
// 		},
// 		{
// 			page: ActionButtons,
// 			navigation: navigation,
// 			notification_length: notify_length,
// 			pageRedirection: pageRedirection,
// 			setON: setON,
// 		},
// 	];
// 	return (
// 		<View
// 			style={{
// 				height: "90%",
// 				// backgroundColor: "blue",
// 			}}
// 		>
// 			{ColumnContainerConfig.map((values, index) => (
// 				<values.page
// 					key={index}
// 					flatListRef={values.flatListRef}
// 					associative_devices={values.associative_devices}
// 					selectedDevice={values.selectedDevice}
// 					scrollX={values.scrollX}
// 					onViewRef={values.onViewRef}
// 					viewConfigRef={values.viewConfigRef}
// 					Item={values.Item}
// 					getLatestState={props.getLatestState}
// 					serial_no={values?.serial_no}
// 				/>
// 			))}

// 			<View
// 				style={{
// 					flexDirection: "row",
// 					justifyContent: "center",
// 					alignItems: "center",
// 					height: "32%",
// 					//   backgroundColor: "red",
// 				}}
// 			>
// 				{RowContainerConfig.map((value, index) => (
// 					<value.page
// 						key={index}
// 						associative_devices={value.associative_devices}
// 						allDevices={value.allDevices}
// 						selectedDevice={value.selectedDevice}
// 						setON={value.setON}
// 						navigation={value.navigation}
// 						notification_length={value.notification_length}
// 						pageRedirection={(param) => value.pageRedirection(param, value.setON)}
// 						getLatestState={props.getLatestState}
// 						serial_no={value?.serial_no}
// 					/>
// 				))}
// 			</View>
// 		</View>
// 	);
// };

// export default DeviceMonitoringMain;
