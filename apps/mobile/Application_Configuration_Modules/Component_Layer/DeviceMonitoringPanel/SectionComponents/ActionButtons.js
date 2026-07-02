// import { View } from "react-native";
// import { styles } from "../../../../screens/stylesHome";
// import Ionicons from "react-native-vector-icons/MaterialCommunityIcons";
// import MatIcon from "react-native-vector-icons/MaterialIcons";
// import Bell from "../../../commonAssets/svg/Bell";
// import MaintenanceNotificationRedSvg from "../../../../assets/Svg/MaintenanceNotificationRedSvg";
// import MaintenanceNotificationSvg from "../../../../assets/Svg/MaintenancecNotificatonSvg";
// import TouchableView from "../ReusableComponents/TouchableView";
// import { height } from "../../../../config/theme";
// import { elementProps } from "@packages/shared";

// const ActionButtons = (props) => {
// 	notification_length = props.notification_length;
// 	pageRedirection = props.pageRedirection;

// 	const iconConfig = [
// 		{
// 			onPress: pageRedirection,
// 			elementName: "Home_Analytics_Button",
// 			svg: Ionicons,
// 			name: "chart-line",
// 			size: height * 0.045,
// 			color: "#fff",
// 			pageName: "Analytics",
// 		},
// 		{
// 			onPress: pageRedirection,
// 			elementName: "Home_Maintenance_Button",
// 			size: height * 0.045,
// 			svg: notification_length.maintenance
// 				? MaintenanceNotificationRedSvg
// 				: MaintenanceNotificationSvg,
// 			pageName: "Maintenance",
// 		},
// 		{
// 			onPress: pageRedirection,
// 			elementName: "Home_Navigation_Button",
// 			svg: MatIcon,
// 			name: "schedule",
// 			size: height * 0.045,
// 			color: "#fff",
// 			pageName: "Scheduler",
// 		},
// 		{
// 			elementName: "Home_Notification_Button",
// 			onPress: pageRedirection,
// 			svg: Bell,
// 			size: height * 0.045,
// 			length: notification_length.notification,
// 			pageName: "Notification",
// 		},
// 	];

// 	return (
// 		<View {...elementProps("Navigation_Container")} style={styles.navigationContainer}>
// 			{/* <View style={styles.innerCont}> */}
// 			{iconConfig.map((values, index) => (
// 				<TouchableView
// 					{...elementProps("action_button")}
// 					key={index}
// 					onPress={() => values.onPress(values.pageName)}
// 					elementName={values.elementName}
// 					svg={values.svg}
// 					name={values.name}
// 					size={values.size}
// 					color={values.color}
// 					length={values.length}
// 				/>
// 			))}
// 			{/* </View> */}
// 		</View>
// 	);
// };

// export default ActionButtons;
