import React from "react";
import OTP from "./screens/OTP";
import Register from "./screens/Register";
import LoginNew from "./screens/LoginNew";
import SignIn from "./screens/SignIn";
import PrivacyPolicy from "./components/PrivacyPolicy";
import { Stack } from "./App";
import OnBoarding_Screen from "./screens/onboarding";
import Security_Question from "./screens/security_question";
import ForgotPassword from "./screens/forgot_password";
import Reset_Password from "./screens/reset_password";
import Verification_Screen from "./screens/Verification_screen";
import OTP_Screen from "./screens/OTP_screen";
import ForgetPass_OTP from "./screens/ForgetPass_OTP";
import CreateHierarchy from "./screens/createHierarchy";

export function OpenStack(props) {
	return (
		<Stack.Navigator
			initialRouteName={!props.onboarding ? "onBoarding" : "SignIn"}
			screenOptions={{
				headerShown: false,
			}}
			options={{
				cardShadowEnabled: false,
				cardStyle: {
					backgroundColor: "rgba(0,0,0,0.5)",
				},
			}}
		>
			<Stack.Screen name="onBoarding" component={OnBoarding_Screen} />
			<Stack.Screen name="LoginNew" component={LoginNew} />
			<Stack.Screen name="SignIn" component={SignIn} />
			<Stack.Screen name="Register" component={Register} />
			<Stack.Screen name="Security" component={Security_Question} />
			<Stack.Screen name="forgotPassword" component={ForgotPassword} />
			<Stack.Screen name="resetPassword" component={Reset_Password} />
			<Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
			<Stack.Screen name="OTP" component={OTP} />
			<Stack.Screen name="Verification" component={Verification_Screen} />
			<Stack.Screen name="ForgetPass_OTP" component={ForgetPass_OTP} />
			<Stack.Screen name="otpScreen" component={OTP_Screen} />
			<Stack.Screen name="creatHierarchy" component={CreateHierarchy} />
		</Stack.Navigator>
	);
}
