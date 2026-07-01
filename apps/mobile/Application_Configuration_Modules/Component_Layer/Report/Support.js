// import {
// 	Keyboard,
// 	KeyboardAvoidingView,
// 	LayoutAnimation,
// 	Linking,
// 	SafeAreaView,
// 	ScrollView,
// 	StyleSheet,
// 	Text,
// 	TouchableOpacity,
// 	TouchableWithoutFeedback,
// 	UIManager,
// 	View,
// 	Platform,
// } from "react-native";
// import FontAwesome5 from "react-native-vector-icons/FontAwesome5";
// import Icon from "react-native-vector-icons/FontAwesome5";
// import Globalstrings from "../../Localisation/Localisation";
// import { useNavigation } from "@react-navigation/native";
// import ContactUsImage from "../../../assets/Svg/SupportSvg";
// import EmailSVG from "../../../assets/Svg/Email_Svg";
// import qs from "qs";
// import { elementProps } from "@packages/shared";
// import BackIcon from "../../screenComponents/BackIcon";
// import ButtonComponent from "../../../components/btn_Component";
// import { height, PRIMARY } from "../../../config/theme";
// import { useState } from "react";

// const Support = () => {
// 	const navigation = useNavigation();

// 	const query = qs.stringify({
// 		subject: "Queries",
// 		body: "",
// 	});
// 	const openDialPad = (phoneNumber) => {
// 		Linking.openURL(`tel:${phoneNumber}`);
// 	};

// 	if (Platform.OS === "android") {
// 		UIManager.setLayoutAnimationEnabledExperimental &&
// 			UIManager.setLayoutAnimationEnabledExperimental(true);
// 	}

// 	const faqData = [
// 		{
// 			question: "Does the Smart Socket track energy usage?",
// 			answer:
// 				"Yes. It shows real-time and history of power consumption data, helping you monitor and reduce your energy usage.",
// 		},
// 		{
// 			question: "Can I control the smart socket remotely?",
// 			answer: "Yes, you can control the socket using the mobile app via Wi-Fi from anywhere.",
// 		},
// 		{
// 			question: "Does the socket support scheduling?",
// 			answer: "Yes, you can set timers and schedules through the app easily.",
// 		},
// 		{
// 			question: "Can I monitor power consumption?",
// 			answer:
// 				"Yes, the smart socket provides real-time energy usage data, helping you track and optimize your air conditioner's power consumption.",
// 		},
// 		{
// 			question: "Will the settings be saved after a power outage?",
// 			answer:
// 				"Yes, the socket saves your settings and resumes normal operation once power is restored.",
// 		},
// 	];

// 	const [expandedIndex, setExpandedIndex] = useState(null);

// 	const handleFAQToggle = (index) => {
// 		LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
// 		setExpandedIndex(index === expandedIndex ? null : index);
// 	};

// 	let SUPPORT_MAIL_ID = "mailto:support@iinvsys.com";
// 	const querySubmit = async () => {
// 		if (query.length) {
// 			SUPPORT_MAIL_ID += `?${query}`;
// 		}
// 		Linking.openURL(SUPPORT_MAIL_ID);
// 	};
// 	const openWarrantyPage = () => {
// 		Linking.openURL("https://iinvsys.com/productregistration");
// 	};

// 	return (
// 		<>
// 			<SafeAreaView style={Styles.main_view}>
// 				<BackIcon
// 					title={Globalstrings.support_help}
// 					onPress={() => {
// 						navigation.pop();
// 					}}
// 				/>
// 				<KeyboardAvoidingView
// 					style={Styles.container}
// 					behavior={Platform.OS === "ios" ? "padding" : "height"}
// 					keyboardVerticalOffset={0}
// 				>
// 					<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
// 						<ScrollView
// 							style={Styles.scrollView}
// 							showsVerticalScrollIndicator={false}
// 							contentContainerStyle={Styles.contentContainer}
// 							keyboardShouldPersistTaps="handled"
// 						>
// 							<View style={Styles.sectionContainer}>
// 								<Text {...elementProps(`FAQTitle`)} style={Styles.sectionTitle}>
// 									{Globalstrings.faq}
// 								</Text>
// 							</View>

// 							<View style={Styles.faqContainer}>
// 								{faqData.map((item, index) => (
// 									<View key={index} style={Styles.faqItem}>
// 										<TouchableOpacity {...elementProps("Support_Button")} onPress={() => handleFAQToggle(index)} style={Styles.faqQuestion}>
// 											<Text style={Styles.faqQuestionText}>{item.question}</Text>
// 										</TouchableOpacity>
// 										{expandedIndex === index && (
// 											<View style={Styles.faqAnswer}>
// 												<Text style={Styles.faqAnswerText}>{item.answer}</Text>
// 											</View>
// 										)}
// 									</View>
// 								))}
// 							</View>

// 							<View style={Styles.sectionContainer}>
// 								<Text {...elementProps(`ContactInfoTitle`)} style={Styles.sectionTitle}>
// 									{Globalstrings.contact_infomation}
// 								</Text>
// 							</View>

// 							<View style={Styles.contactImageContainer}>
// 								<ContactUsImage {...elementProps(`ContactUsImage`)} />
// 							</View>

// 							<TouchableOpacity
// 								{...elementProps(`EmailLinkButton`)}
// 								onPress={() => querySubmit()}
// 								style={Styles.contactItem}
// 							>
// 								<View style={Styles.contactItemLeft}>
// 									<View style={Styles.contactIconContainer}>
// 										<EmailSVG {...elementProps(`EmailSVG`)} />
// 									</View>
// 									<Text {...elementProps(`EmailUsTitle`)} style={Styles.contactLabel}>
// 										{Globalstrings.email_us}
// 									</Text>
// 								</View>
// 								<View>
// 									<Text {...elementProps(`EmailLinkButton`)} style={Styles.contactValue}>
// 										support@iinvsys.com
// 									</Text>
// 								</View>
// 							</TouchableOpacity>

// 							<TouchableOpacity
// 								onPress={() => openDialPad("9443506449")}
// 								{...elementProps(`customer_care_no`)}
// 								style={Styles.contactItem}
// 							>
// 								<View style={Styles.contactItemLeft}>
// 									<View style={[Styles.contactIconContainer, { paddingLeft: 8 }]}>
// 										<FontAwesome5
// 											name="phone"
// 											size={23}
// 											color="#068188"
// 											style={{ transform: [{ rotate: "90deg" }] }}
// 										/>
// 									</View>
// 									<Text {...elementProps(`customercareTitle`)} style={Styles.contactLabel}>
// 										{Globalstrings.CustomerCareNo}
// 									</Text>
// 								</View>
// 								<View>
// 									<Text {...elementProps(`customerNoBtn`)} style={Styles.contactValue}>
// 										9443506449
// 									</Text>
// 								</View>
// 							</TouchableOpacity>

// 							<View style={Styles.sectionContainer}>
// 								<Text {...elementProps(`warrantyDetailTxt`)} style={Styles.sectionTitle}>
// 									{Globalstrings.warrantyDetail}
// 								</Text>
// 							</View>

// 							<TouchableOpacity
// 								{...elementProps(`register_link`)}
// 								onPress={() => openWarrantyPage()}
// 								style={Styles.warrantyLink}
// 							>
// 								<View style={Styles.warrantyLinkLeft}>
// 									<Icon name="file-contract" size={20} color="#068188" style={Styles.icon} />
// 									<Text style={Styles.linkText}>{Globalstrings.warrantyInfo}</Text>
// 								</View>
// 								<Icon name="chevron-right" size={14} color={PRIMARY} style={{ opacity: 0.7 }} />
// 							</TouchableOpacity>

// 							<View style={Styles.descriptionContainer}>
// 								<Text {...elementProps(`ContactUsDescription`)} style={Styles.descriptionText}>
// 									{Globalstrings.contact_us_description}
// 								</Text>
// 							</View>

// 							<View style={Styles.buttonContainer}>
// 								<ButtonComponent
// 									buttonName={"Help with more info"}
// 									backgroundColor={PRIMARY}
// 									borderWidth={1}
// 									color={"white"}
// 									onPress={() => navigation.navigate("reportScreen")}
// 								/>
// 							</View>
// 						</ScrollView>
// 					</TouchableWithoutFeedback>
// 				</KeyboardAvoidingView>
// 			</SafeAreaView>
// 		</>
// 	);
// };

// const Styles = StyleSheet.create({
// 	container: {
// 		flex: 1,
// 		width: "100%",
// 	},
// 	scrollView: {
// 		flex: 1,
// 	},
// 	contentContainer: {
// 		flexGrow: 1,
// 		alignItems: "center",
// 		paddingBottom: 30, // Add padding at bottom to ensure content is not cut off
// 	},
// 	main_view: {
// 		flex: 1,
// 		marginHorizontal: 3,
// 	},
// 	sectionContainer: {
// 		width: "90%",
// 		marginTop: 20,
// 	},
// 	sectionTitle: {
// 		fontFamily: "OpenSans-Regular",
// 		fontSize: 18,
// 		color: "white",
// 	},
// 	faqContainer: {
// 		width: "90%",
// 		marginTop: 16,
// 	},
// 	faqItem: {
// 		marginBottom: 10,
// 	},
// 	faqQuestion: {
// 		backgroundColor: "#202020",
// 		padding: 12,
// 		borderRadius: 10,
// 	},
// 	faqQuestionText: {
// 		color: "white",
// 		fontSize: 15,
// 		fontFamily: "OpenSans-Regular",
// 	},
// 	faqAnswer: {
// 		padding: 12,
// 		backgroundColor: "#2b2b2b",
// 		borderBottomLeftRadius: 10,
// 		borderBottomRightRadius: 10,
// 	},
// 	faqAnswerText: {
// 		color: "white",
// 		fontSize: 14,
// 		fontFamily: "OpenSans-Regular",
// 		lineHeight: 20,
// 	},
// 	contactImageContainer: {
// 		marginTop: 40,
// 	},
// 	contactItem: {
// 		marginTop: 32,
// 		flexDirection: "row",
// 		alignItems: "center",
// 		justifyContent: "space-between",
// 		borderBottomWidth: 1,
// 		borderBottomColor: "#fff",
// 		width: "90%",
// 		paddingBottom: 16,
// 	},
// 	contactItemLeft: {
// 		flexDirection: "row",
// 		alignItems: "center",
// 	},
// 	contactIconContainer: {
// 		paddingBottom: 5,
// 	},
// 	contactLabel: {
// 		color: "white",
// 		fontFamily: "OpenSans-Regular",
// 		fontSize: 15,
// 		opacity: 0.7,
// 		paddingHorizontal: 10,
// 	},
// 	contactValue: {
// 		color: "white",
// 		fontFamily: "OpenSans-Regular",
// 		fontSize: 15,
// 	},
// 	warrantyLink: {
// 		marginTop: 16,
// 		flexDirection: "row",
// 		alignItems: "center",
// 		justifyContent: "space-between",
// 		borderWidth: 1,
// 		borderRadius: 18,
// 		width: "90%",
// 		backgroundColor: "#202020",
// 		paddingHorizontal: 10,
// 		paddingVertical: 12,
// 	},
// 	warrantyLinkLeft: {
// 		flexDirection: "row",
// 		alignItems: "center",
// 	},
// 	icon: {
// 		marginRight: 8,
// 	},
// 	linkText: {
// 		color: PRIMARY,
// 		fontSize: 16,
// 		fontFamily: "OpenSans-Regular",
// 	},
// 	descriptionContainer: {
// 		width: "90%",
// 		marginTop: 40,
// 		borderRadius: 17,
// 		backgroundColor: "#202020",
// 		padding: 15,
// 	},
// 	descriptionText: {
// 		textAlign: "left",
// 		fontFamily: "OpenSans-Regular",
// 		fontSize: 16,
// 		color: "white",
// 	},
// 	buttonContainer: {
// 		width: "50%",
// 		marginTop: 40,
// 		marginBottom: 20,
// 	},
// });

// export default Support;
