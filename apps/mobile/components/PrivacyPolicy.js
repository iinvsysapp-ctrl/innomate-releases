import React from "react";
import { View, StyleSheet, ScrollView, Text, Pressable, SafeAreaView } from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { elementProps } from "../helper/elementid";
import { useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR } from "../Application_Configuration_Modules/common_constants";
import { FONT_FAMILY_BOLD } from "../config/theme";

const PrivacyPolicy = (props) => {
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
  const styles = StyleSheet.create({
    paragraphStyle: {
      fontSize: rfFromPx(isTablet ? 14 : 12),
      color: "#000",
      fontFamily: FONT_FAMILY_REGULAR,
      paddingBottom: "5%",
      textAlign: "auto",
    },
    paragraphPointsStyle: {
      fontSize: rfFromPx(isTablet ? 14 : 12),
      color: "#000",
      // textAlign: "justify",
      fontFamily: FONT_FAMILY_REGULAR,
    },
    title1Style: {
      fontSize: rfFromPx(isTablet ? 22 : 20),
      color: "#000",
      // textAlign: "justify",
      fontFamily: FONT_FAMILY_BOLD,
      paddingBottom: hpFromPx(isTablet ? 18 : 16),
    },
    title2Style: {
      fontSize: rfFromPx(isTablet ? 16 : 14),
      color: "#000",
      // textAlign: "justify",
      fontFamily: FONT_FAMILY_BOLD,
      paddingBottom: hpFromPx(isTablet ? 18 : 16),
    },
    spacerStyle: {
      paddingVertical: hpFromPx(isTablet ? 18 : 16),
    },
    spacerPointsStyle: {
      // paddingVertical: hpFromPx(isTablet ? 8 : 6),
    },

    closeButton: {
      borderRadius: 50,
      alignSelf: "center",
      backgroundColor: "#fff",
      position: "absolute",
      top: -30,
      zIndex: 1,
      padding: 5,
      //   borderColor: "#39FFE7",
      // borderWidth: 1,
    },
  });
  return (
    <SafeAreaView>
      <Pressable
        style={styles.closeButton}
        onPress={() => {
          props.cancelView(false);
        }}
      >
        <View>
          <Icon
            name="x"
            size={35}
            {...elementProps("SingUp_PP_cancel_Icon")}
            style={{
              zIndex: 6,
              alignSelf: "center",
            }}
            color="#000"
          />
        </View>
      </Pressable>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{
          paddingHorizontal: "10%",
          paddingVertical: "5%",
          marginVertical: "10%",
          flex: 1,
        }}
      >
        <Text {...elementProps("SingUp_PP")} style={styles.title1Style}>
          Privacy Policy
        </Text>
        <Text {...elementProps("SingUp_PP_Des1")} style={styles.paragraphStyle}>
          IINVSYS Private Limited (here is referred as IINVSYS or Company)is committed to
          respecting the privacy of our esteemed customers and all our product users and
          protecting their information. We strive to prevent unauthorized access or disclosure
          of information provided to us. This Privacy Policy describes our policies and
          practices with respect to your personal information.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading1")} style={styles.title2Style}>
          Information Collected
        </Text>
        <Text {...elementProps("SingUp_PP_Des2")} style={styles.paragraphStyle}>
          In order to provide you with the best experience with our products and services, we
          collect various types of information, including both Personal Information and
          non-personal information. Personal Information is any information that can be used to
          identify you or link back to you.
        </Text>
        <Text {...elementProps("SingUp_PP_Des3")} style={styles.paragraphStyle}>
          Our applications are not intended for children under 13 years of age, and we do not
          knowingly collect any personally identifiable information from children under 13.
        </Text>
        <Text {...elementProps("SingUp_PP_Des4")} style={styles.paragraphStyle}>
          While we strive to use commercially acceptable means to protect your personally
          identifiable information, we cannot ensure or warrant the security of any information
          you transmit to us or receive from us. You can help protect your information by
          creating a strong password to access your online account and by accessing your
          account only through a personal computer or device, as opposed to public computers or
          public means. When you use our applications, we may collect some of the Operational
          Data and Usage Data.
        </Text>
        <Text {...elementProps("SingUp_PP_Des5")} style={styles.paragraphStyle}>
          Operational Data is information that is needed to provide you with application
          functionality, and includes such information as your IP address and your login
          information, usage information. Operational data also includes information you
          provide to us to accept, process, and provide features in the products and services
          that you use.
        </Text>
        <Text {...elementProps("SingUp_PP_Des6")} style={styles.paragraphStyle}>
          Usage Data is information about how you interact with our applications, such as click
          paths through our applications, the operating system and device types you use to
          access our Websites, or our applications, your IP address, and other device usage and
          device performance information
        </Text>
        <Text {...elementProps("SingUp_PP_Heading2")} style={styles.title2Style}>
          Information Provided
        </Text>
        <Text {...elementProps("SingUp_PP_Des7")} style={styles.paragraphStyle}>
          We collect personal information you knowingly provide to us. For instance, when you
          register for an account on any of our Websites or Applications or respond to a
          survey, you may provide to us your name, address, phone number, email address, age,
          gender or other personal or payment information. When you use our application, we may
          collect the information about the products you use,for our application to perform
          analysis and automation purpose and provide notification and indication on how to
          improvise your user experience. When you interact with our customer service or
          technical support teams, you may also provide additional information about the way
          you are using specific products or the way your network is configured.
        </Text>
        <Text {...elementProps("SingUp_PP_Des8")} style={styles.paragraphStyle}>
          If you post any comments or content on our Websites or applications which are in
          public or social media platform, you should be aware that any personally identifiable
          information you choose to provide there may be read, collected, or used by third
          parties. We are not responsible for the information you choose to submit and we
          cannot guarantee that third parties have not made copies of or will not use such
          information in any way.
        </Text>
        <Text {...elementProps("SingUp_PP_Des9")} style={styles.paragraphStyle}>
          It is not mandatory to provide any of the personal information described above, but
          if you choose not to provide it we may not be able to effectively provide you with
          our products or services, and you may not be able to use portions of our application
          features. If you provide us with your personally identifiable information, you will
          be deemed to have consented to the collection, use and disclosure of such information
          as described in this Privacy Policy.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading3")} style={styles.title2Style}>
          Information Received
        </Text>
        <Text {...elementProps("SingUp_PP_Des10")} style={styles.paragraphStyle}>
          We may receive additional information about you from other parties or from other
          applications. Any information received from third parties is handled and protected
          with at least as much care as information you provide directly to us or we collect
          automatically, and with any additional restrictions imposed by the provider of the
          information.
        </Text>
        <View style={styles.spacerPointsStyle}></View>
        <Text {...elementProps("SingUp_PP_Heading4")} style={styles.title2Style}>
          Secure Information Exchange
        </Text>
        <Text {...elementProps("SingUp_PP_Des11")} style={styles.paragraphPointsStyle}>
          • Information exchanged on our mobile applications are secure. Our mobile
          applications and our servers are equipped with industry standard data encryption
          technology that enables anyone using our mobile applications to send and receive data
          from our servers in encrypted form.
        </Text>
        <Text {...elementProps("SingUp_PP_Des12")} style={styles.paragraphPointsStyle}>
          • All of our Internet hardware is maintained in secure facilities accessible only to
          authorized, and authenticated IINVSYS employees and representatives.
        </Text>
        <View style={{ paddingVertical: "4%" }}></View>
        <Text {...elementProps("SingUp_PP_Heading5")} style={styles.title2Style}>
          Usage of Personal Information
        </Text>
        <Text {...elementProps("SingUp_PP_Des13")} style={styles.paragraphStyle}>
          We may use your Personal Information for a variety of purposes, including without
          limitation in the following ways:
        </Text>
        <Text {...elementProps("SingUp_PP_Des14")} style={styles.paragraphPointsStyle}>
          • To authenticate your continued access to our applications and devices
        </Text>
        <Text {...elementProps("SingUp_PP_Des15")} style={styles.paragraphPointsStyle}>
          • To allow us to better service you in responding to your customer service requests.
        </Text>
        <Text {...elementProps("SingUp_PP_Des16")} style={styles.paragraphPointsStyle}>
          • To personalize your application experience and to allow us to deliver the type of
          content and product offerings in which you are most interested.
        </Text>
        <Text {...elementProps("SingUp_PP_Des17")} style={styles.paragraphPointsStyle}>
          • To administer a contest, promotion, survey or other application feature.
        </Text>
        <Text {...elementProps("SingUp_PP_Des18")} style={styles.paragraphPointsStyle}>
          • To better serve you with analytical data for better use of our application and
          devices
        </Text>
        <Text {...elementProps("SingUp_PP_Des19")} style={styles.paragraphPointsStyle}>
          • To give you promotional offers and events
        </Text>
        <Text {...elementProps("SingUp_PP_Des20")} style={styles.paragraphPointsStyle}>
          • To provide notification and feedback to you for better user experience
        </Text>
        <View style={{ paddingVertical: "4%" }}></View>
        <Text {...elementProps("SingUp_PP_Heading6")} style={styles.title2Style}>
          Restrictions on Access to Personal Information
        </Text>
        <Text {...elementProps("SingUp_PP_Des21")} style={styles.paragraphStyle}>
          The Company takes the necessary steps to monitor access to personal information. This
          is done by granting, changing, and removing the access to database system where
          personal information is handled. The Company also deploys and uses an intrusion
          prevention system to control unauthorized access.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading7")} style={styles.title2Style}>
          Keeping Access Records and Preventing Tampering
        </Text>
        <Text {...elementProps("SingUp_PP_Des22")} style={styles.paragraphStyle}>
          The Company retains records of access to the personal information handling system
          (e.g. web log and summary data) for at least 6 months and uses security features to
          prevent tampering, theft and any loss of access records.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading8")} style={styles.title2Style}>
          Technical Measures against Hackers
        </Text>
        <Text {...elementProps("SingUp_PP_Des23")} style={styles.paragraphStyle}>
          To prevent the loss, destruction of, or damage to personal data caused by hackers or
          computer viruses, the Company has installed security software that has regular
          updates and monitoring. In addition, the Company has also installed a system in
          off-limits areas for technical/physical monitoring and blocking. Furthermore, the
          Company also provides network traffic monitoring and the detection of any attempts
          to, for example, make illegal changes to information.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading9")} style={styles.title2Style}>
          Unauthorized Access Monitoring
        </Text>
        <Text {...elementProps("SingUp_PP_Des24")} style={styles.paragraphStyle}>
          To prevent the loss, destruction of or damage to personal data caused by hacking or
          computer viruses, the Company has installed security software and implements regular
          updates and monitoring. In addition, the Company has also installed a system in
          off-limits areas for technical/physical monitoring and blocking. Furthermore, the
          Company also provides network traffic monitoring and the detection of any attempts
          to, for example, make illegal changes to information.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading10")} style={styles.title2Style}>
          User’s Rights and Rights of User’s Legal Representative
        </Text>
        <Text {...elementProps("SingUp_PP_Des25")} style={styles.paragraphStyle}>
          Users and their legal representatives can access or edit their personal information
          provided to the Company at any time. Once a request to access, edit or delete
          personal information is made to the company by phone or by e-mail, the company will
          immediately confirm the requester’s identity and take appropriate action.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading11")} style={styles.title2Style}>
          Anonymized Personal Information
        </Text>
        <Text {...elementProps("SingUp_PP_Des26")} style={styles.paragraphStyle}>
          We may anonymize your Personal Information so that it can no longer identify you. We
          may also aggregate data in a way that prevents it from personally identifying you. We
          do not link personally identifiable information with aggregated user data.
        </Text>
        <Text {...elementProps("SingUp_PP_Des27")} style={styles.paragraphStyle}>
          We use both personal data as well as anonymized data to monitor the performance of
          our servers and services, allowing us to proactively and reactively update our
          services to deliver a consistently high quality of service. For instance, we may use
          a combination of general traffic monitoring as well as IP addresses to determine if
          certain internet service providers or geographic regions have poorer performance and
          require specific performance enhancements. We will provide an individual opt-out
          choice, or opt-in for sensitive data, before we share your data with third parties
          other than our agents, or before we use it for a purpose other than which it was
          originally collected or subsequently authorized. To request to limit the use and
          disclosure of your personal information, please submit a written request to
          support@iinvsys.com. In certain situations, we may be required to disclose personal
          data in response to lawful requests by public authorities, including to meet national
          security or law enforcement requirements.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading12")} style={styles.title2Style}>
          Your Rights and Choices
        </Text>
        <Text {...elementProps("SingUp_PP_Des28")} style={styles.paragraphStyle}>
          We want you to be in control of how your personal information is used by us. Subject
          to local law, you can do this in the following ways:
        </Text>
        <Text {...elementProps("SingUp_PP_Des29")} style={styles.paragraphStyle}>
          You can ask us for a copy of the Personal Information we hold about you; You can
          inform us of any changes to your Personal Information, or if you want us to correct
          any of the Personal Information we hold about you;in certain situations, you can ask
          us to erase, block or restrict the Personal Information we hold about you, or object
          to particular ways in which we are using your Personal Information; andin certain
          situations, you can also ask us to send the Personal Information you have given us to
          a third party.Where we are using your Personal Information on the basis of your
          consent, you are entitled to withdraw that consent at any time. Moreover, where we
          process your Personal Information based on legitimate interest or the public
          interest, you have the right to object at any time to that use of your Personal
          Information.
        </Text>
        <Text {...elementProps("SingUp_PP_Des30")} style={styles.paragraphStyle}>
          We rely on you to ensure that your Personal Information is complete, accurate and
          current. In many cases you can update your Personal Information through our Websites.
          You can also inform us of any changes to, or inaccuracies of, your Personal
          Information by contacting us via email at support@iinvsys.com.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading13")} style={styles.title2Style}>
          Effective Date and Updates to this Policy
        </Text>
        <Text {...elementProps("SingUp_PP_Des31")} style={styles.paragraphStyle}>
          This Privacy Policy was up to date and it is effective from January 2022. We may
          update the Privacy Policy at any time in our sole discretion. When the policy is
          updated, the updated policy will be notified to you if you had given your e-mail
          communication address with us.This Privacy Policy applies only to information
          collected by us. We are not responsible for the privacy practices of any other
          websites or applications.
        </Text>
        <Text {...elementProps("SingUp_PP_Heading14")} style={styles.title2Style}>
          Notification
        </Text>
        <Text {...elementProps("SingUp_PP_Des32")} style={styles.paragraphStyle}>
          In the event of a security breach caused by hacking or computer virus, the Company
          shall immediately notify all users affected.
        </Text>

        <Text {...elementProps("SingUp_PP_Heading15")} style={styles.title2Style}>
          Contact Us
        </Text>
        <Text {...elementProps("SingUp_PP_Des33")} style={styles.paragraphStyle}>
          For questions regarding our Privacy Policy, please contact our customer care via
          email at support@iinvsys.com.
        </Text>

        <View style={styles.spacerStyle}></View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PrivacyPolicy;
