import { FONT_FAMILY_BOLD } from "../../config/theme";
import {
	Keyboard,
	KeyboardAvoidingView,
	Linking,
	SafeAreaView,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { APP_STYLES } from "../../utils/constant";
import TitleComponent from "../../presentation/components/title_component";
import { useNavigation } from "@react-navigation/native";
import { common_strings } from "../common_localization";
import ContactUsImage from "../assets/svg/contact_us_svg";
import EmailSVG from "../assets/svg/email_svg";
// import CallSVG from './call_svg';
import qs from "qs";
import ButtonComponent from "../component/button_comp";
import { fileShare } from "../Log_Storage_Service/console";
import ShareIconSVG from "../assets/svg/share_icon_svg";
import { APP_CONFIG, elementProps } from "@packages/shared";
// import {SUPPORT_MOBILE_NUMBER} from '../constant';

const ContactUs = () => {
	const navigation = useNavigation();

	const query = qs.stringify({
		subject: "Queries",
		body: "",
	});

	let SUPPORT_MAIL_ID = "mailto:support@iinvsys.com";
	const querySubmit = async () => {
		if (query.length) {
			SUPPORT_MAIL_ID += `?${query}`;
		}
		Linking.openURL(SUPPORT_MAIL_ID);
	};

	return (
		<>
			<StatusBar backgroundColor={"transparent"} barStyle="dark-content" />
			<SafeAreaView style={Styles.main_view}>
				{/* <View style={Styles.title_view}> */}
				<TitleComponent
					Back={() => navigation.goBack()}
					authDone={true}
					Title={common_strings.support_help}
				/>
				{/* </View> */}
				<KeyboardAvoidingView
					style={Styles.container}
					behavior={"height"}
					keyboardVerticalOffset={0}
				>
					<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
						<ScrollView
							contentContainerStyle={Styles.contentContainer}
							keyboardShouldPersistTaps="handled"
							persistentScrollbar={true}
						>
							<View
								style={{
									// marginTop: '10%',
									width: "100%",
									backgroundColor: "rgba(0, 0, 0, 0.2)",
									padding: 10,
								}}
							>
								<Text
									{...elementProps(`ContactUsTitle`)}
									style={{
										fontFamily: FONT_FAMILY_BOLD,
										fontSize: 18,
										color: "black",
										textAlign: "center",
									}}
								>
									{common_strings.title_contactus}
								</Text>
							</View>
							<View
								style={{
									width: "90%",
									marginTop: "10%",
								}}
							>
								<Text
									{...elementProps(`ContactInfoTitle`)}
									style={{
										fontFamily: FONT_FAMILY_BOLD,
										fontSize: 18,
										color: "black",
									}}
								>
									{common_strings.contact_infomation}
								</Text>
							</View>
							<View style={{ marginTop: "10%" }}>
								<ContactUsImage {...elementProps(`ContactUsImage`)} />
							</View>
							{/* <TouchableOpacity
                onPress={() => Linking.openURL(SUPPORT_MOBILE_NUMBER)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottomWidth: 1,
                  borderBottomColor: '#fff',
                  width: '90%',
                  height: '8%',
                  // marginTop: '2%',
                }}>
                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                    <View style={{paddingBottom: 5}}>
                      <CallSVG />
                    </View>

                    <Text
                      style={{
                        color: 'black',
                        fontFamily: APP_STYLES.FONTFAMILY,
                        fontSize: 15,
                        paddingHorizontal: 10,
                      }}>
                      {common_strings.call_us}
                    </Text>
                  </View>
                </View>
                <View>
                  <Text
                    style={{
                      color: 'black',
                      fontFamily: APP_STYLES.FONTFAMILY,
                      fontSize: 15,
                    }}>
                    +911234567890
                  </Text>
                </View>
              </TouchableOpacity> */}
							<TouchableOpacity
								{...elementProps(`EmailLinkButton`)}
								onPress={() => querySubmit()}
								style={{
									marginTop: "10%",
									flexDirection: "row",
									alignItems: "center",
									justifyContent: "space-between",
									borderBottomWidth: 1,
									borderBottomColor: "#fff",
									width: "90%",
									height: "8%",
									// marginTop: '2%',
								}}
							>
								<View>
									<View
										style={{
											flexDirection: "row",
											alignItems: "center",
										}}
									>
										<View style={{ paddingBottom: 5 }}>
											<EmailSVG {...elementProps(`EmailSVG`)} />
										</View>
										<Text
											{...elementProps(`EmailUsTitle`)}
											style={{
												color: "black",
												fontFamily: APP_STYLES.FONTFAMILY,
												fontSize: 15,
												paddingHorizontal: 10,
											}}
										>
											{common_strings.email_us}
										</Text>
									</View>
								</View>
								<View>
									<Text
										{...elementProps(`EmailLinkButton`)}
										style={{
											color: "black",
											fontFamily: APP_STYLES.FONTFAMILY,
											fontSize: 15,
										}}
									>
										support@iinvsys.com
									</Text>
								</View>
							</TouchableOpacity>
							<View style={{ padding: 10, width: "95%", marginTop: "10%" }}>
								<Text
									{...elementProps(`ContactUsDescription`)}
									style={{
										textAlign: "center",
										fontFamily: APP_STYLES.FONTFAMILY,
										fontSize: 16,
										color: "black",
									}}
								>
									{common_strings.contact_us_description}
								</Text>
							</View>
							<View style={{ width: "50%", marginTop: "10%", marginBottom: 10 }}>
								<ButtonComponent
									buttonName={"Help with more info"}
									backgroundColor={"rgba(0, 0, 0, 1)"}
									borderWidth={1}
									color={"white"}
									onPress={() => navigation.navigate("ContactUsForm")}
								/>
							</View>
							{APP_CONFIG.CONSOLE && (
								<TouchableOpacity
									{...elementProps(`ShareLogButton`)}
									onPress={() => fileShare()}
									style={Styles.logout_view}
								>
									<ShareIconSVG {...elementProps(`ShareIconSVG`)} />
									<Text
										{...elementProps(`ShareLogText`)}
										style={{
											fontSize: 14,
											color: "#000",
											fontFamily: FONT_FAMILY_BOLD,
											paddingLeft: "2%",
										}}
									>
										Share Log
									</Text>
								</TouchableOpacity>
							)}
						</ScrollView>
					</TouchableWithoutFeedback>
				</KeyboardAvoidingView>
			</SafeAreaView>
		</>
	);
};

const Styles = StyleSheet.create({
	container: {
		flex: 1,
		width: "100%",
	},
	contentContainer: {
		flexGrow: 1,
		alignItems: "center",
	},
	main_view: {
		flex: 1,
	},
	logout_view: {
		marginBottom: "10%",
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: 6,
		padding: 8,
		// width: '80%',
		borderRadius: 8,
		backgroundColor: "rgba(0, 0, 0, 0.2)",
	},
});

export default ContactUs;
